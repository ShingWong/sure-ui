// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest'

import {
  createTabStore,
  tablistKeyAction,
  type SerializedTabState,
  type TabPersistence,
} from './tabs.js'

function ids(prefix = 't') {
  let next = 0
  return () => `${prefix}${++next}`
}

function state<TMeta = unknown>(
  overrides: Partial<SerializedTabState<TMeta>> = {},
): SerializedTabState<TMeta> {
  return {
    version: 1,
    activeId: null,
    tabs: [],
    ...overrides,
  }
}

describe('createTabStore: open, activate and meta', () => {
  it('opens an activated tab by default and keeps an omitted meta undefined', () => {
    const store = createTabStore<{ draft: string }>({ idGenerator: ids() })
    const result = store.open({ kind: 'document', title: 'Read me' })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.reused).toBe(false)
    expect(result.tab.meta).toBeUndefined()
    expect(result.tab.closable).toBe(true)
    expect(store.snapshot().activeId).toBe(result.tab.id)
  })

  it('can open without activating', () => {
    const store = createTabStore({ idGenerator: ids() })
    const first = store.open({ kind: 'a', title: 'A' })
    const second = store.open({ kind: 'a', title: 'B' }, { activate: false })
    if (!first.ok || !second.ok) throw new Error('open failed')
    expect(store.snapshot().activeId).toBe(first.tab.id)
  })

  it('throws on an explicit duplicate id and reuses a dedupe key', () => {
    const store = createTabStore({ idGenerator: ids() })
    const first = store.open({ id: 'fixed', kind: 'a', title: 'A' })
    if (!first.ok) throw new Error('open failed')
    expect(() => store.open({ id: 'fixed', kind: 'a', title: 'Again' })).toThrow(RangeError)
    const second = store.open({ kind: 'a', title: 'B', dedupeKey: 'thread:1' })
    const reused = store.open({ kind: 'a', title: 'B again', dedupeKey: 'thread:1' })
    if (!second.ok || !reused.ok) throw new Error('open failed')
    expect(reused.reused).toBe(true)
    expect(reused.tab.id).toBe(second.tab.id)
    expect(store.snapshot().tabs).toHaveLength(2)
  })

  it('enforces maxTabs without counting a dedupe reuse', () => {
    const store = createTabStore({ maxTabs: 1, idGenerator: ids() })
    const first = store.open({ kind: 'a', title: 'A', dedupeKey: 'same' })
    if (!first.ok) throw new Error('open failed')
    expect(store.open({ kind: 'a', title: 'B', dedupeKey: 'same' }).ok).toBe(true)
    const limited = store.open({ kind: 'a', title: 'C' })
    expect(limited).toEqual({ ok: false, reason: 'limit', maxTabs: 1 })
  })
})

describe('createTabStore: ordering and pinned tabs', () => {
  it('keeps pinned tabs first and refuses to move across the boundary', () => {
    const store = createTabStore({ idGenerator: ids() })
    store.open({ kind: 'a', title: 'A' })
    store.open({ kind: 'a', title: 'B' })
    const pinned = store.open({ kind: 'a', title: 'P', pinned: true })
    if (!pinned.ok) throw new Error('open failed')
    expect(store.snapshot().tabs.map((tab) => tab.title)).toEqual(['P', 'A', 'B'])
    expect(pinned.tab.closable).toBe(false)
    expect(store.move(pinned.tab.id, 2)).toBe(true)
    expect(store.snapshot().tabs[0]?.id).toBe(pinned.tab.id)
    const a = store.findByDedupeKey('missing')
    expect(a).toBeUndefined()
  })

  it('moves an updated tab into the right partition', () => {
    const store = createTabStore({ idGenerator: ids() })
    const a = store.open({ kind: 'a', title: 'A' })
    const b = store.open({ kind: 'a', title: 'B' })
    const c = store.open({ kind: 'a', title: 'C' })
    if (!a.ok || !b.ok || !c.ok) throw new Error('open failed')
    expect(store.update(b.tab.id, { pinned: true })).toBe(true)
    expect(store.snapshot().tabs.map((tab) => tab.title)).toEqual(['B', 'A', 'C'])
    expect(store.get(b.tab.id)?.closable).toBe(false)
    expect(store.update(b.tab.id, { pinned: false })).toBe(true)
    expect(store.snapshot().tabs.map((tab) => tab.title)).toEqual(['B', 'A', 'C'])
    expect(store.get(b.tab.id)?.closable).toBe(true)
  })
})

describe('createTabStore: close, MRU and vetoes', () => {
  it('activates the most recently visited tab after closing the active one', async () => {
    const store = createTabStore({ idGenerator: ids() })
    const a = store.open({ kind: 'a', title: 'A' })
    const b = store.open({ kind: 'a', title: 'B' })
    const c = store.open({ kind: 'a', title: 'C' })
    if (!a.ok || !b.ok || !c.ok) throw new Error('open failed')
    store.activate(a.tab.id)
    store.activate(c.tab.id)
    const result = await store.close(c.tab.id)
    expect(result).toEqual({ ok: true, closedId: c.tab.id, nextActiveId: a.tab.id })
    expect(store.snapshot().activeId).toBe(a.tab.id)
  })

  it('refuses pinned/non-closable tabs, vetoes, and force bypasses the veto', async () => {
    const store = createTabStore({
      idGenerator: ids(),
      canClose: (tab) => tab.title !== 'dirty',
    })
    const pinned = store.open({ kind: 'a', title: 'P', pinned: true })
    const dirty = store.open({ kind: 'a', title: 'dirty' })
    const clean = store.open({ kind: 'a', title: 'clean' })
    if (!pinned.ok || !dirty.ok || !clean.ok) throw new Error('open failed')
    expect(await store.close(pinned.tab.id)).toEqual({ ok: false, reason: 'pinned' })
    expect(await store.close(dirty.tab.id)).toEqual({ ok: false, reason: 'vetoed' })
    expect(store.get(dirty.tab.id)).toBeDefined()
    expect(await store.close(dirty.tab.id, { force: true })).toMatchObject({ ok: true })
    expect(store.get(dirty.tab.id)).toBeUndefined()
    expect(await store.close('missing')).toEqual({ ok: false, reason: 'not_found' })
  })

  it('closeOthers stops at the first veto and skips pinned tabs', async () => {
    const store = createTabStore({
      idGenerator: ids(),
      canClose: (tab) => tab.title !== 'veto',
    })
    const keep = store.open({ kind: 'a', title: 'keep' })
    const pinned = store.open({ kind: 'a', title: 'pinned', pinned: true })
    const first = store.open({ kind: 'a', title: 'first' })
    const veto = store.open({ kind: 'a', title: 'veto' })
    const last = store.open({ kind: 'a', title: 'last' })
    if (!keep.ok || !pinned.ok || !first.ok || !veto.ok || !last.ok) {
      throw new Error('open failed')
    }
    const result = await store.closeOthers(keep.tab.id)
    expect(result.closedIds).toEqual([first.tab.id])
    expect(result.vetoedId).toBe(veto.tab.id)
    expect(store.get(pinned.tab.id)).toBeDefined()
    expect(store.get(last.tab.id)).toBeDefined()
  })

  it('closeToRight stops at the first veto', async () => {
    const store = createTabStore({
      idGenerator: ids(),
      canClose: (tab) => tab.title !== 'veto',
    })
    const left = store.open({ kind: 'a', title: 'left' })
    const first = store.open({ kind: 'a', title: 'first' })
    const veto = store.open({ kind: 'a', title: 'veto' })
    const last = store.open({ kind: 'a', title: 'last' })
    if (!left.ok || !first.ok || !veto.ok || !last.ok) throw new Error('open failed')
    const result = await store.closeToRight(left.tab.id)
    expect(result.closedIds).toEqual([first.tab.id])
    expect(result.vetoedId).toBe(veto.tab.id)
    expect(store.get(last.tab.id)).toBeDefined()
  })
})

describe('createTabStore: aggregates and navigation', () => {
  it('aggregates dirty and numeric badges', () => {
    const store = createTabStore({ idGenerator: ids() })
    const a = store.open({ kind: 'a', title: 'A', dirty: true, badge: 2 })
    const b = store.open({ kind: 'a', title: 'B', badge: 'new' })
    if (!a.ok || !b.ok) throw new Error('open failed')
    expect(store.snapshot().hasDirty).toBe(true)
    expect(store.snapshot().totalBadgeCount).toBe(2)
    store.update(a.tab.id, { dirty: false })
    expect(store.snapshot().hasDirty).toBe(false)
  })

  it('wraps activateNext/activatePrev and returns null when empty', () => {
    const store = createTabStore({ idGenerator: ids() })
    expect(store.activateNext()).toBeNull()
    expect(store.activatePrev()).toBeNull()
    const a = store.open({ kind: 'a', title: 'A' })
    const b = store.open({ kind: 'a', title: 'B' })
    if (!a.ok || !b.ok) throw new Error('open failed')
    store.activate(a.tab.id)
    expect(store.activateNext()).toBe(b.tab.id)
    expect(store.activateNext()).toBe(a.tab.id)
    expect(store.activatePrev()).toBe(b.tab.id)
    expect(store.activateByIndex(1)).toBe(true)
    expect(store.activateByIndex(0)).toBe(false)
    expect(store.activateByIndex(3)).toBe(false)
  })
})

describe('createTabStore: restore and serialization', () => {
  it('restores pinned first, first duplicate wins, truncates unpinned and fixes activeId', () => {
    const store = createTabStore({ maxTabs: 3, idGenerator: ids() })
    store.restore(
      state({
        activeId: 'missing',
        tabs: [
          { id: 'a', kind: 'a', title: 'A', pinned: false, closable: true },
          { id: 'a', kind: 'a', title: 'A duplicate', pinned: false, closable: true },
          { id: 'p', kind: 'a', title: 'P', pinned: true, closable: false },
          { id: 'b', kind: 'a', title: 'B', pinned: false, closable: true },
          { id: 'c', kind: 'a', title: 'C', pinned: false, closable: true },
        ],
      }),
    )
    expect(store.snapshot().tabs.map((tab) => tab.title)).toEqual(['P', 'A', 'B'])
    expect(store.snapshot().activeId).toBeNull()
  })

  it('ignores malformed and wrong-version state', () => {
    const store = createTabStore({ idGenerator: ids() })
    store.open({ kind: 'a', title: 'A' })
    store.restore({ version: 2, activeId: null, tabs: [] } as never)
    store.restore({ version: 1, activeId: null, tabs: 'nope' } as never)
    expect(store.snapshot().tabs).toHaveLength(1)
  })

  it('round-trips dirty/meta and honours shouldPersist/serializeMeta', () => {
    const store = createTabStore<{ hidden?: string }>({ idGenerator: ids() })
    const keep = store.open({ kind: 'a', title: 'keep', dirty: true, meta: { hidden: 'x' } })
    const drop = store.open({ kind: 'a', title: 'drop', dirty: true, meta: { hidden: 'y' } })
    if (!keep.ok || !drop.ok) throw new Error('open failed')
    store.restore(
      state({
        activeId: keep.tab.id,
        tabs: [
          {
            id: keep.tab.id,
            kind: 'a',
            title: 'keep',
            pinned: false,
            closable: true,
            dirty: true,
            meta: { hidden: 'x' },
          },
          {
            id: drop.tab.id,
            kind: 'a',
            title: 'drop',
            pinned: false,
            closable: true,
            dirty: true,
          },
        ],
      }),
    )
    expect(store.snapshot().tabs[0]?.dirty).toBe(true)
    expect(store.serialize().tabs[0]?.dirty).toBe(true)
    const filtered = createTabStore<{ hidden?: string }>({
      idGenerator: ids(),
      shouldPersist: (tab) => tab.title !== 'drop',
      serializeMeta: (tab) => ({ hidden: undefined }),
    })
    filtered.restore(store.serialize())
    expect(filtered.serialize().tabs).toHaveLength(1)
    expect(filtered.serialize().tabs[0]?.meta).toEqual({ hidden: undefined })
  })

  it('persists mutations and reports persistence failures without breaking state', () => {
    const saved: SerializedTabState[] = []
    const persistence: TabPersistence = {
      load: () => null,
      save: (value) => saved.push(value),
    }
    const store = createTabStore({ idGenerator: ids(), persistence })
    const a = store.open({ kind: 'a', title: 'A' })
    if (!a.ok) throw new Error('open failed')
    store.update(a.tab.id, { title: 'Renamed' })
    expect(saved.at(-1)?.tabs[0]?.title).toBe('Renamed')

    const errors: unknown[] = []
    const broken = createTabStore({
      idGenerator: ids(),
      persistence: {
        load: () => null,
        save: () => {
          throw new Error('quota')
        },
      },
      onPersistenceError: (error) => errors.push(error),
    })
    const b = broken.open({ kind: 'a', title: 'B' })
    expect(b.ok).toBe(true)
    expect(broken.snapshot().tabs).toHaveLength(1)
    expect(errors).toHaveLength(1)
  })

  it('loads persisted state on construction', () => {
    const loaded = state({
      activeId: 'x',
      tabs: [{ id: 'x', kind: 'a', title: 'X', pinned: false, closable: true }],
    })
    const store = createTabStore({
      persistence: { load: () => loaded, save: () => {} },
    })
    expect(store.snapshot().tabs[0]?.title).toBe('X')
    expect(store.snapshot().activeId).toBe('x')
  })

  it('subscribes to snapshots and unsubscribes', () => {
    const store = createTabStore({ idGenerator: ids() })
    const seen: string[] = []
    const unsubscribe = store.subscribe((value) => seen.push(value.tabs.length.toString()))
    store.open({ kind: 'a', title: 'A' })
    unsubscribe()
    store.open({ kind: 'a', title: 'B' })
    expect(seen).toEqual(['1'])
  })
})

describe('tablistKeyAction', () => {
  it('maps the documented keys and wraps', () => {
    expect(tablistKeyAction('ArrowLeft', 0, 3)).toEqual({ type: 'focus', index: 2 })
    expect(tablistKeyAction('ArrowRight', 2, 3)).toEqual({ type: 'focus', index: 0 })
    expect(tablistKeyAction('Home', 2, 3)).toEqual({ type: 'focus', index: 0 })
    expect(tablistKeyAction('End', 0, 3)).toEqual({ type: 'focus', index: 2 })
    expect(tablistKeyAction('Delete', 1, 3)).toEqual({ type: 'close' })
    expect(tablistKeyAction('Enter', 1, 3)).toBeNull()
    expect(tablistKeyAction('ArrowRight', 0, 0)).toBeNull()
  })
})
