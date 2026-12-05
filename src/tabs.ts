// SPDX-License-Identifier: MIT
// Headless, zero-DOM tab controller shared by every sure-ui consumer. The
// store owns ordering, activation, dedupe, close vetoes and optional
// persistence; it never touches the DOM, timers or storage directly.
//
// This module is deliberately product-neutral. Consumers supply the `kind`,
// title, meta and the persistence adapter; the controller knows nothing about
// any consumer domain.

export type TabStatus = "idle" | "busy" | "active" | "warning" | "error";

export interface TabSpec<TMeta = unknown> {
  readonly id?: string;
  /** Consumer-defined kind, e.g. "workspace". */
  readonly kind: string;
  /** Optional dedupe key: open() focuses the existing tab with the same key. */
  readonly dedupeKey?: string;
  readonly title: string;
  readonly pinned?: boolean;
  /** Defaults to !pinned. Pinned tabs are never closable. */
  readonly closable?: boolean;
  readonly dirty?: boolean;
  readonly badge?: string | number | null;
  readonly status?: TabStatus;
  readonly meta?: TMeta;
}

export interface TabRecord<TMeta = unknown> {
  readonly id: string;
  readonly kind: string;
  readonly dedupeKey?: string;
  readonly title: string;
  readonly pinned: boolean;
  readonly closable: boolean;
  readonly dirty: boolean;
  readonly badge: string | number | null;
  readonly status: TabStatus;
  readonly meta: TMeta | undefined;
}

export interface TabSnapshot<TMeta = unknown> {
  readonly tabs: readonly TabRecord<TMeta>[];
  readonly activeId: string | null;
  readonly hasDirty: boolean;
  readonly totalBadgeCount: number;
}

export interface SerializedTabEntry<TMeta = unknown> {
  readonly id: string;
  readonly kind: string;
  readonly dedupeKey?: string;
  readonly title: string;
  readonly pinned: boolean;
  readonly closable: boolean;
  /** Persisted dirty flag; consumers may rehydrate from draft state instead. */
  readonly dirty?: boolean;
  readonly meta?: TMeta;
}

export interface SerializedTabState<TMeta = unknown> {
  readonly version: 1;
  readonly activeId: string | null;
  readonly tabs: readonly SerializedTabEntry<TMeta>[];
}

export interface TabPersistence<TMeta = unknown> {
  load(): SerializedTabState<TMeta> | null;
  save(state: SerializedTabState<TMeta>): void;
}

export interface TabStoreOptions<TMeta = unknown> {
  /** Soft cap on open tabs (default 24). */
  readonly maxTabs?: number;
  /** Custom id generator for deterministic tests. */
  readonly idGenerator?: () => string;
  /** Async/sync close veto hook (for example, a dirty-draft prompt). */
  readonly canClose?: (tab: TabRecord<TMeta>) => boolean | Promise<boolean>;
  /** Optional persistence adapter (for example, a localStorage wrapper). */
  readonly persistence?: TabPersistence<TMeta>;
  /** Called if persistence.save() throws; in-memory state stays intact. */
  readonly onPersistenceError?: (error: unknown) => void;
  /** Filter/transform tabs before persisting (for example, strip secrets). */
  readonly serializeMeta?: (tab: TabRecord<TMeta>) => TMeta | undefined;
  /** Return false to omit transient tabs (for example, unsaved drafts). */
  readonly shouldPersist?: (tab: TabRecord<TMeta>) => boolean;
}

export type OpenTabResult<TMeta = unknown> =
  | { readonly ok: true; readonly tab: TabRecord<TMeta>; readonly reused: boolean }
  | { readonly ok: false; readonly reason: "limit"; readonly maxTabs: number };

export type CloseTabResult =
  | { readonly ok: true; readonly closedId: string; readonly nextActiveId: string | null }
  | { readonly ok: false; readonly reason: "not_found" | "pinned" | "vetoed" };

export interface BatchCloseResult {
  readonly closedIds: readonly string[];
  /** First tab id where canClose returned false, or null. */
  readonly vetoedId: string | null;
}

export interface TabStore<TMeta = unknown> {
  snapshot(): TabSnapshot<TMeta>;
  get(id: string): TabRecord<TMeta> | undefined;
  findByDedupeKey(key: string): TabRecord<TMeta> | undefined;
  open(spec: TabSpec<TMeta>, options?: { activate?: boolean }): OpenTabResult<TMeta>;
  activate(id: string): boolean;
  activateByIndex(oneBasedIndex: number): boolean;
  activateNext(): string | null;
  activatePrev(): string | null;
  close(id: string, options?: { force?: boolean }): Promise<CloseTabResult>;
  closeOthers(keepId: string): Promise<BatchCloseResult>;
  closeToRight(id: string): Promise<BatchCloseResult>;
  update(
    id: string,
    patch: Partial<
      Pick<
        TabRecord<TMeta>,
        "title" | "dirty" | "badge" | "status" | "pinned" | "closable" | "meta"
      >
    >,
  ): boolean;
  move(id: string, toIndex: number): boolean;
  restore(state: SerializedTabState<TMeta>): void;
  serialize(): SerializedTabState<TMeta>;
  subscribe(listener: (snapshot: TabSnapshot<TMeta>) => void): () => void;
}

const DEFAULT_MAX_TABS = 24;

function cloneTab<TMeta>(tab: TabRecord<TMeta>): TabRecord<TMeta> {
  return { ...tab };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

export function createTabStore<TMeta = unknown>(
  options: TabStoreOptions<TMeta> = {},
): TabStore<TMeta> {
  const maxTabs = options.maxTabs ?? DEFAULT_MAX_TABS;
  if (!Number.isInteger(maxTabs) || maxTabs < 1) {
    throw new RangeError("maxTabs must be a positive integer");
  }

  let generated = 0;
  const idGenerator =
    options.idGenerator ?? (() => `tab_${(++generated).toString(36)}`);
  const tabs: TabRecord<TMeta>[] = [];
  const byId = new Map<string, TabRecord<TMeta>>();
  const mru: string[] = [];
  const listeners = new Set<(snapshot: TabSnapshot<TMeta>) => void>();
  let activeId: string | null = null;

  function snapshot(): TabSnapshot<TMeta> {
    return {
      tabs: tabs.map(cloneTab),
      activeId,
      hasDirty: tabs.some((tab) => tab.dirty),
      totalBadgeCount: tabs.reduce(
        (sum, tab) => sum + (typeof tab.badge === "number" ? tab.badge : 0),
        0,
      ),
    };
  }

  function notify(): void {
    const value = snapshot();
    for (const listener of listeners) listener(value);
  }

  function serializeState(): SerializedTabState<TMeta> {
    const entries: SerializedTabEntry<TMeta>[] = [];
    for (const tab of tabs) {
      if (options.shouldPersist !== undefined && !options.shouldPersist(cloneTab(tab))) {
        continue;
      }
      let meta: TMeta | undefined = tab.meta;
      if (options.serializeMeta !== undefined) {
        meta = options.serializeMeta(cloneTab(tab));
      }
      const entry: SerializedTabEntry<TMeta> = {
        id: tab.id,
        kind: tab.kind,
        title: tab.title,
        pinned: tab.pinned,
        closable: tab.closable,
        dirty: tab.dirty,
        ...(tab.dedupeKey === undefined ? {} : { dedupeKey: tab.dedupeKey }),
        ...(meta === undefined ? {} : { meta }),
      };
      entries.push(entry);
    }
    const included = new Set(entries.map((entry) => entry.id));
    return {
      version: 1,
      activeId: activeId !== null && included.has(activeId) ? activeId : null,
      tabs: entries,
    };
  }

  function persist(): void {
    const persistence = options.persistence;
    if (persistence === undefined) return;
    try {
      persistence.save(serializeState());
    } catch (error) {
      options.onPersistenceError?.(error);
    }
  }

  function commit(): void {
    notify();
    persist();
  }

  function touch(id: string): void {
    const index = mru.indexOf(id);
    if (index >= 0) mru.splice(index, 1);
    mru.unshift(id);
  }

  function removeRecord(id: string): number {
    const index = tabs.findIndex((tab) => tab.id === id);
    if (index < 0) return -1;
    tabs.splice(index, 1);
    byId.delete(id);
    const mruIndex = mru.indexOf(id);
    if (mruIndex >= 0) mru.splice(mruIndex, 1);
    return index;
  }

  function insertRecord(tab: TabRecord<TMeta>): void {
    if (tab.pinned) {
      let index = 0;
      while (index < tabs.length && tabs[index]?.pinned === true) index += 1;
      tabs.splice(index, 0, tab);
    } else {
      tabs.push(tab);
    }
    byId.set(tab.id, tab);
  }

  function nextActiveAfterRemoval(removedIndex: number): string | null {
    for (const candidate of mru) {
      if (byId.has(candidate)) return candidate;
    }
    if (tabs.length === 0) return null;
    const right = tabs[Math.min(removedIndex, tabs.length - 1)];
    if (right !== undefined) return right.id;
    const left = tabs[Math.max(0, removedIndex - 1)];
    return left === undefined ? null : left.id;
  }

  function restoreInternal(state: unknown): void {
    if (!isRecord(state) || state["version"] !== 1 || !Array.isArray(state["tabs"])) {
      return;
    }
    const restored: TabRecord<TMeta>[] = [];
    const seen = new Set<string>();
    for (const raw of state["tabs"]) {
      if (!isRecord(raw)) continue;
      const id = raw["id"];
      const kind = raw["kind"];
      const title = raw["title"];
      if (!nonEmptyString(id) || !nonEmptyString(kind) || typeof title !== "string") {
        continue;
      }
      if (seen.has(id)) continue;
      seen.add(id);
      const pinned = raw["pinned"] === true;
      const record: TabRecord<TMeta> = {
        id,
        kind,
        title,
        pinned,
        closable: pinned ? false : raw["closable"] !== false,
        dirty: raw["dirty"] === true,
        badge: null,
        status: "idle",
        meta: raw["meta"] as TMeta | undefined,
        ...(typeof raw["dedupeKey"] === "string" ? { dedupeKey: raw["dedupeKey"] } : {}),
      };
      restored.push(record);
    }

    // Pinned first, stable within each partition.
    restored.sort((left, right) => Number(right.pinned) - Number(left.pinned));
    const pinned = restored.filter((tab) => tab.pinned);
    const unpinned = restored.filter((tab) => !tab.pinned);
    const keptPinned = pinned.slice(0, maxTabs);
    const room = Math.max(0, maxTabs - keptPinned.length);
    const kept = [...keptPinned, ...unpinned.slice(0, room)];

    tabs.length = 0;
    byId.clear();
    mru.length = 0;
    for (const tab of kept) {
      tabs.push(tab);
      byId.set(tab.id, tab);
    }
    const requested = state["activeId"];
    activeId =
      typeof requested === "string" && byId.has(requested) ? requested : null;
    if (activeId !== null) mru.push(activeId);
    notify();
  }

  const store: TabStore<TMeta> = {
    snapshot,
    get(id) {
      const tab = byId.get(id);
      return tab === undefined ? undefined : cloneTab(tab);
    },
    findByDedupeKey(key) {
      const tab = tabs.find((candidate) => candidate.dedupeKey === key);
      return tab === undefined ? undefined : cloneTab(tab);
    },
    open(spec, openOptions = {}) {
      if (spec.dedupeKey !== undefined) {
        const existing = tabs.find((tab) => tab.dedupeKey === spec.dedupeKey);
        if (existing !== undefined) {
          if (openOptions.activate !== false) store.activate(existing.id);
          return { ok: true, tab: cloneTab(existing), reused: true };
        }
      }
      if (spec.id !== undefined && byId.has(spec.id)) {
        throw new RangeError(`tab id '${spec.id}' already exists`);
      }
      if (tabs.length >= maxTabs) {
        return { ok: false, reason: "limit", maxTabs };
      }

      let id = spec.id;
      if (id === undefined) {
        let attempts = 0;
        do {
          id = idGenerator();
          attempts += 1;
          if (attempts > 10000) {
            throw new Error("idGenerator did not produce a unique tab id");
          }
        } while (byId.has(id));
      }

      const pinned = spec.pinned === true;
      const record: TabRecord<TMeta> = {
        id,
        kind: spec.kind,
        title: spec.title,
        pinned,
        closable: pinned ? false : spec.closable ?? true,
        dirty: spec.dirty === true,
        badge: spec.badge ?? null,
        status: spec.status ?? "idle",
        meta: spec.meta,
        ...(spec.dedupeKey === undefined ? {} : { dedupeKey: spec.dedupeKey }),
      };
      insertRecord(record);
      if (openOptions.activate !== false) {
        activeId = id;
        touch(id);
      }
      commit();
      return { ok: true, tab: cloneTab(record), reused: false };
    },
    activate(id) {
      if (!byId.has(id)) return false;
      activeId = id;
      touch(id);
      commit();
      return true;
    },
    activateByIndex(oneBasedIndex) {
      if (
        !Number.isInteger(oneBasedIndex) ||
        oneBasedIndex < 1 ||
        oneBasedIndex > tabs.length
      ) {
        return false;
      }
      return store.activate(tabs[oneBasedIndex - 1]!.id);
    },
    activateNext() {
      if (tabs.length === 0) return null;
      const current =
        activeId === null ? -1 : tabs.findIndex((tab) => tab.id === activeId);
      const index = (current + 1 + tabs.length) % tabs.length;
      const next = tabs[index];
      if (next === undefined) return null;
      store.activate(next.id);
      return next.id;
    },
    activatePrev() {
      if (tabs.length === 0) return null;
      const current =
        activeId === null ? 0 : tabs.findIndex((tab) => tab.id === activeId);
      const index = (current - 1 + tabs.length) % tabs.length;
      const previous = tabs[index];
      if (previous === undefined) return null;
      store.activate(previous.id);
      return previous.id;
    },
    async close(id, closeOptions = {}) {
      const tab = byId.get(id);
      if (tab === undefined) return { ok: false, reason: "not_found" };
      if (tab.pinned || !tab.closable) return { ok: false, reason: "pinned" };
      if (
        closeOptions.force !== true &&
        options.canClose !== undefined &&
        !(await options.canClose(cloneTab(tab)))
      ) {
        return { ok: false, reason: "vetoed" };
      }
      const index = removeRecord(id);
      if (activeId === id) {
        activeId = nextActiveAfterRemoval(Math.max(0, index));
        if (activeId !== null) touch(activeId);
      }
      commit();
      return { ok: true, closedId: id, nextActiveId: activeId };
    },
    async closeOthers(keepId) {
      if (!byId.has(keepId)) return { closedIds: [], vetoedId: null };
      const ids = tabs.map((tab) => tab.id);
      const closedIds: string[] = [];
      for (const id of ids) {
        if (id === keepId) continue;
        const tab = byId.get(id);
        if (tab === undefined || tab.pinned || !tab.closable) continue;
        if (
          options.canClose !== undefined &&
          !(await options.canClose(cloneTab(tab)))
        ) {
          commit();
          return { closedIds, vetoedId: id };
        }
        const index = removeRecord(id);
        if (activeId === id) {
          activeId = nextActiveAfterRemoval(Math.max(0, index));
          if (activeId !== null) touch(activeId);
        }
        closedIds.push(id);
      }
      commit();
      return { closedIds, vetoedId: null };
    },
    async closeToRight(id) {
      const index = tabs.findIndex((tab) => tab.id === id);
      if (index < 0) return { closedIds: [], vetoedId: null };
      const ids = tabs.slice(index + 1).map((tab) => tab.id);
      const closedIds: string[] = [];
      for (const candidate of ids) {
        const tab = byId.get(candidate);
        if (tab === undefined || tab.pinned || !tab.closable) continue;
        if (
          options.canClose !== undefined &&
          !(await options.canClose(cloneTab(tab)))
        ) {
          commit();
          return { closedIds, vetoedId: candidate };
        }
        const removedIndex = removeRecord(candidate);
        if (activeId === candidate) {
          activeId = nextActiveAfterRemoval(Math.max(0, removedIndex));
          if (activeId !== null) touch(activeId);
        }
        closedIds.push(candidate);
      }
      commit();
      return { closedIds, vetoedId: null };
    },
    update(id, patch) {
      const tab = byId.get(id);
      if (tab === undefined) return false;
      const index = tabs.findIndex((candidate) => candidate.id === id);
      const wasPinned = tab.pinned;
      const pinned =
        patch.pinned === undefined ? tab.pinned : patch.pinned === true;
      const closable = pinned
        ? false
        : patch.closable !== undefined
          ? patch.closable
          : patch.pinned === false
            ? true
            : tab.closable;
      const updated: TabRecord<TMeta> = {
        ...tab,
        title: patch.title ?? tab.title,
        dirty: patch.dirty ?? tab.dirty,
        badge: patch.badge === undefined ? tab.badge : patch.badge,
        status: patch.status ?? tab.status,
        pinned,
        closable,
        meta: Object.prototype.hasOwnProperty.call(patch, "meta")
          ? patch.meta
          : tab.meta,
      };
      if (pinned !== wasPinned) {
        tabs.splice(index, 1);
        byId.delete(id);
        if (pinned) {
          insertRecord(updated);
        } else {
          const pinnedCount = tabs.filter((candidate) => candidate.pinned).length;
          tabs.splice(pinnedCount, 0, updated);
          byId.set(id, updated);
        }
      } else {
        tabs[index] = updated;
        byId.set(id, updated);
      }
      commit();
      return true;
    },
    move(id, toIndex) {
      const from = tabs.findIndex((tab) => tab.id === id);
      if (from < 0 || !Number.isInteger(toIndex)) return false;
      const pinnedCount = tabs.filter((tab) => tab.pinned).length;
      const tab = tabs[from]!;
      const min = tab.pinned ? 0 : pinnedCount;
      const max = tab.pinned ? Math.max(0, pinnedCount - 1) : tabs.length - 1;
      if (min > max) return false;
      const target = Math.max(min, Math.min(max, toIndex));
      if (target === from) return true;
      tabs.splice(from, 1);
      tabs.splice(target, 0, tab);
      commit();
      return true;
    },
    restore(state) {
      restoreInternal(state);
    },
    serialize() {
      return serializeState();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };

  if (options.persistence !== undefined) {
    try {
      const loaded = options.persistence.load();
      if (loaded !== null) restoreInternal(loaded);
    } catch (error) {
      options.onPersistenceError?.(error);
    }
  }

  return store;
}

export function tablistKeyAction(
  key: string,
  currentIndex: number,
  count: number,
): { readonly type: "focus"; readonly index: number } | { readonly type: "close" } | null {
  if (!Number.isInteger(count) || count <= 0) return null;
  const current = Number.isInteger(currentIndex)
    ? Math.max(0, Math.min(count - 1, currentIndex))
    : 0;
  switch (key) {
    case "ArrowLeft":
      return { type: "focus", index: (current - 1 + count) % count };
    case "ArrowRight":
      return { type: "focus", index: (current + 1) % count };
    case "Home":
      return { type: "focus", index: 0 };
    case "End":
      return { type: "focus", index: count - 1 };
    case "Delete":
      return { type: "close" };
    default:
      return null;
  }
}
