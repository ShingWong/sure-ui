// SPDX-License-Identifier: MIT
// Mobile and touch rules for the opt-in tabs family. This block rides the
// shared sure.mobile layer, after the shared mobileLayer block, and is emitted
// only when tabs is selected. The shared mobileLayer bytes are never touched,
// so the 0.1.9 lineage proof stays intact.
export const tabsMobile = `
/* ── Tabs: touch and narrow screens ─────────────────────────────── */
@media (pointer: coarse) {
  .sure-tab,
  .sure-tabs__add,
  .sure-tabs__overflow,
  .sure-tab__close {
    min-height: 44px;
  }

  .sure-tabs__add,
  .sure-tabs__overflow,
  .sure-tab__close {
    min-width: 44px;
  }
}

@media (max-width: 640px) {
  .sure-tab {
    max-width: 11rem;
  }
}
`
