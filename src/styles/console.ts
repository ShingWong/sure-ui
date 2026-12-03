// CRT console layer — an OPT-IN block, never part of the default theme
// strings. compose({ theme, console: true }) appends it inside the
// components layer, so the frozen 0.1.9 fixture (and every exported `themes`
// string) stays byte-identical. It is colour-scoped through six custom
// properties on `.sure-console` / `.sure-pane`; a consumer who never sets
// `data-phosphor` gets the theme's own tokens (`--bg`, `--text`, ...), so the
// layer adds structure without pinning a palette.
//
// Phosphor palettes are fixed by contract and measured in index.test.ts:
//
//     amber   #ffb000 on #120c00   10.63:1
//     green   #33ff66 on #041206   14.29:1
//     white   #e8ecf2 on #0d0f14   16.17:1
//
// All three clear WCAG AAA (>= 7:1) for normal text. `theme` is the default
// mode and resolves through the active theme's tokens.
//
// The narrow-screen collapse for pane grids lives in `consoleMobile` below,
// not here: it is colour-free and appended to the sure.mobile layer only when
// both `console` and `mobile` are enabled, after the shared `mobileLayer`.

/** Measured phosphor palettes, shared with the contrast tests. */
export const PHOSPHOR = {
  amber: {
    bg: '#120c00',
    fg: '#ffb000',
    border: '#5c3d00',
    glow: '0 0 4px rgba(255,176,0,0.35)',
    contrast: 10.63,
  },
  green: {
    bg: '#041206',
    fg: '#33ff66',
    border: '#145224',
    glow: '0 0 4px rgba(51,255,102,0.35)',
    contrast: 14.29,
  },
  white: {
    bg: '#0d0f14',
    fg: '#e8ecf2',
    border: '#2e3440',
    glow: '0 0 3px rgba(232,236,242,0.25)',
    contrast: 16.17,
  },
} as const

export const consoleLayer = `

/* ── CRT console (opt-in) ─────────────────────────────────────────── */
.sure-console,
.sure-pane {
  --console-bg: var(--bg);
  --console-fg: var(--text);
  --console-border: var(--border);
  --console-accent: var(--accent);
  --console-glow: none;
  --console-font: var(--font-mono);
}

.sure-console[data-phosphor="theme"],
.sure-pane[data-phosphor="theme"] {
  --console-bg: var(--bg);
  --console-fg: var(--text);
  --console-border: var(--border);
  --console-accent: var(--accent);
  --console-glow: none;
  --console-font: var(--font-mono);
}

.sure-console[data-phosphor="amber"],
.sure-pane[data-phosphor="amber"] {
  --console-bg: #120c00;
  --console-fg: #ffb000;
  --console-border: #5c3d00;
  --console-glow: 0 0 4px rgba(255,176,0,0.35);
}

.sure-console[data-phosphor="green"],
.sure-pane[data-phosphor="green"] {
  --console-bg: #041206;
  --console-fg: #33ff66;
  --console-border: #145224;
  --console-glow: 0 0 4px rgba(51,255,102,0.35);
}

.sure-console[data-phosphor="white"],
.sure-pane[data-phosphor="white"] {
  --console-bg: #0d0f14;
  --console-fg: #e8ecf2;
  --console-border: #2e3440;
  --console-glow: 0 0 3px rgba(232,236,242,0.25);
}

/* A pane nested in a phosphor holder inherits the holder's palette instead
   of resetting to the theme tokens from the default rule above. The inherit
   keyword takes the parent's computed value, so it works for every mode. */
.sure-console[data-phosphor] .sure-pane:not([data-phosphor]),
.sure-pane[data-phosphor] .sure-pane:not([data-phosphor]) {
  --console-bg: inherit;
  --console-fg: inherit;
  --console-border: inherit;
  --console-accent: inherit;
  --console-glow: inherit;
  --console-font: inherit;
}

.sure-console {
  position: relative;
  background: var(--console-bg);
  color: var(--console-fg);
  border: 1px solid var(--console-border);
  border-radius: 6px;
  padding: 0.5rem;
  font-family: var(--console-font);
}

.sure-console__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.375rem 0.5rem;
  border-bottom: 1px solid var(--console-border);
  color: var(--console-fg);
  font-family: var(--console-font);
}

.sure-console__status {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8125rem;
  line-height: 1;
}

.sure-console__actions {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

/* Icon actions are monochrome by construction: currentColor, no glyph
   assumptions. A consumer supplies an inline SVG or a text glyph. */
.sure-console__action {
  appearance: none;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  color: currentColor;
  cursor: pointer;
  font: inherit;
  line-height: 1;
  padding: 0.25rem 0.375rem;
}

.sure-console__action:hover {
  border-color: var(--console-border);
}

.sure-console__action:focus-visible {
  outline: 2px solid var(--console-accent);
  outline-offset: 1px;
}

.sure-console__viewport {
  background: var(--console-bg);
  color: var(--console-fg);
  font-family: var(--console-font);
  box-shadow: var(--console-glow);
  box-sizing: border-box;
  width: 100%;
  min-height: 8rem;
  padding: 0.5rem;
  border: 1px solid transparent;
  border-radius: 4px;
  overflow: auto;
  resize: vertical;
}

.sure-console__viewport:focus-within {
  border-color: var(--console-accent);
}

.sure-console__transcript {
  display: block;
  margin: 0;
  padding: 0.5rem;
  background: var(--console-bg);
  color: var(--console-fg);
  border: 1px solid var(--console-border);
  border-radius: 4px;
  font-family: var(--console-font);
  font-size: 0.875rem;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow: auto;
  max-height: 24rem;
  tab-size: 2;
}

/* Markdown inside a transcript keeps the console ink; the global
   .sure-markdown rules stay untouched. */
.sure-console__transcript .sure-markdown {
  color: inherit;
}

.sure-pane-grid {
  display: grid;
  gap: 0.5rem;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto;
}

.sure-pane-grid[data-layout="1x1"] {
  grid-template-columns: minmax(0, 1fr);
}

.sure-pane-grid[data-layout="2x1"] {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.sure-pane-grid[data-layout="2x2"] {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(2, minmax(0, 1fr));
}

.sure-pane {
  min-width: 0;
  background: var(--console-bg);
  color: var(--console-fg);
  border: 1px solid var(--console-border);
  border-radius: 4px;
  padding: 0.5rem;
  font-family: var(--console-font);
}

.sure-pane[data-active="true"],
.sure-pane:focus-within {
  border-color: var(--console-accent);
  box-shadow: 0 0 0 1px var(--console-accent);
}

/* Scanlines are an overlay only: pointer-events none, no layout or
   interaction change, and they disappear for reduced-motion and print. */
.sure-console[data-scanlines="true"]::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  background: repeating-linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.12) 0,
    rgba(0, 0, 0, 0.12) 1px,
    transparent 1px,
    transparent 3px
  );
}

@media (prefers-reduced-motion: reduce) {
  .sure-console[data-scanlines="true"]::after {
    content: none;
  }
}

@media print {
  .sure-console,
  .sure-console__viewport,
  .sure-console__transcript,
  .sure-pane {
    background: #fff;
    color: #000;
    box-shadow: none;
    border-color: #bbb;
  }

  .sure-console__toolbar {
    border-bottom-color: #bbb;
    color: #000;
  }

  .sure-console[data-scanlines="true"]::after {
    content: none;
  }
}
`

// Responsive console chrome only — no colour, no tokens. Appended to the
// sure.mobile layer after the shared mobileLayer when console and mobile are
// both enabled; the shared block's bytes never change.
//
// Two separate breakpoints, deliberately not merged:
//   960px  dense toolbars and action strips wrap instead of forcing the
//          layout viewport wider than the screen. A console toolbar with a
//          brand, status and icon strip has an intrinsic width near 920px,
//          so 640px alone leaves 641–920px overflowing.
//   640px  the pane grid collapses to one column (phone layout).
export const consoleMobile = `

/* ── CRT console toolbar: wrap on compact viewports ────────────────── */
@media (max-width: 960px) {
  .sure-console {
    min-width: 0;
    max-width: 100%;
  }

  .sure-console__toolbar {
    flex-wrap: wrap;
    max-width: 100%;
  }

  .sure-console__actions {
    flex: 1 1 100%;
    min-width: 0;
    max-width: 100%;
    flex-wrap: wrap;
  }

  .sure-console__actions .sure-menu {
    flex-wrap: wrap;
    min-width: 0;
    max-width: 100%;
  }
}

/* ── CRT console panes: one column on phones ────────────────────────── */
@media (max-width: 640px) {
  .sure-pane-grid,
  .sure-pane-grid[data-layout] {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto;
  }

  .sure-pane-grid > .sure-pane {
    width: 100%;
  }

  /* Dialog bounds for console consumers. This stays in the opt-in console
     block, not the shared mobileLayer: the shared block is byte-frozen
     across themes (the 0.1.9 lineage proof), while console output is
     opt-in and may evolve. A consumer's unlayered dialog rule still wins
     (sure-agent-term relies on that for .sure-settings). */
  .sure-dialog-overlay { overflow: auto; }
  .sure-dialog { max-height: calc(100dvh - 1rem); }
  .sure-dialog__body { min-height: 0; }
}
`
