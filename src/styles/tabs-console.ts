// SPDX-License-Identifier: MIT
// Console phosphor inheritance for the opt-in tabs family. This block is
// emitted only when both console and tabs are selected, and is appended after
// consoleLayer so the console's --console-* variables win over the generic tab
// tokens. It never changes a console-only build.
export const tabsConsole = `
/* ── Tabs inside the opt-in console ─────────────────────────────── */
.sure-console .sure-tabs__bar {
  background: var(--console-bg);
  border-bottom-color: var(--console-border);
}

.sure-console .sure-tab {
  color: var(--console-fg);
}

.sure-console .sure-tab:hover {
  background: var(--console-border);
  color: var(--console-fg);
}

.sure-console .sure-tab[aria-selected="true"] {
  background: var(--console-bg);
  border-bottom-color: var(--console-accent);
  color: var(--console-fg);
}

.sure-console .sure-tabs__add,
.sure-console .sure-tabs__overflow,
.sure-console .sure-tab__close {
  color: var(--console-fg);
}
`
