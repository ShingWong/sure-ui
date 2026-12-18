// SPDX-License-Identifier: MIT
// Shared component blocks (0.2.0b): byte-identical run structure and bytes
// across every theme that carried them (assert-proven by
// scripts/split-themes.mjs; the global collapse assert additionally proves
// the sharing changes no meaning). A family can occur in several
// non-contiguous runs, so slices — one per run, position-matched by
// compose() — are the correct shape, not a single string.
// Edit these directly from 0.2.0b on; regenerate only to re-prove.
export const shared: Record<string, string[]> = {
  'status': [`

.status-bar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 999;
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.5rem 1rem;
  background: var(--status-bg); color: var(--status-ink);
  font-size: 0.85rem;
}
.status-bar--error { background: var(--error); color: var(--on-error); }
.status-bar--success { background: var(--success); color: var(--on-success); }
.status-bar--info { background: var(--accent); color: var(--on-accent); }`],
  'sidepanel': [`

.side-panel {
  position: fixed; top: 0; right: 0; bottom: 0; z-index: 1000;
  width: 360px; padding: 1.5rem;
  background: var(--sidepanel-bg); box-shadow: -4px 0 12px rgba(0,0,0,0.1);
  overflow-y: auto;
}
.side-panel__title { font-weight: 600; margin-bottom: 1rem; color: var(--sidepanel-ink); }
.side-panel__item {
  padding: 0.5rem 0; border-bottom: 1px solid var(--highlight);
  font-size: 0.85rem; color: var(--error);
  cursor: pointer;
}
.side-panel__item:hover { color: var(--sidepanel-ink); }`],
  'crud': [`

/* ── CRUD ── */
.sure-crud { max-width: 720px; }
.sure-crud__field { margin-bottom: 1rem; }
.sure-crud__label { display: block; margin-bottom: 0.25rem; font-weight: 600; color: var(--text); font-size: 0.875rem; }
.sure-crud input, .sure-crud select, .sure-crud textarea {
  width: 100%; padding: 0.5rem 0.75rem;
  border: 1px solid var(--border); border-radius: 6px;
  font-size: 1rem; color: var(--text); background: var(--field);
}
.sure-crud input:focus, .sure-crud select:focus, .sure-crud textarea:focus {
  outline: none; border-color: var(--focus); box-shadow: 0 0 0 3px color-mix(in srgb, var(--focus) 20%, transparent);
}
.sure-crud__error { display: block; margin-top: 0.25rem; font-size: 0.8rem; color: var(--error); }
.sure-crud__help { display: block; margin-top: 0.25rem; font-size: 0.8rem; color: var(--muted); }`],
  'search': [`

/* ── Search ── */
.sure-search { max-width: 360px; }
.sure-search__input { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid var(--border); border-radius: 20px; font-size: 0.9rem; color: var(--text); background: var(--field); }
.sure-search__input:focus { outline: none; border-color: var(--focus); box-shadow: 0 0 0 3px color-mix(in srgb, var(--focus) 20%, transparent); }
.sure-search__error { font-size: 0.8rem; color: var(--error); }
.sure-search__help { font-size: 0.8rem; color: var(--muted); }
.sure-search__label { display: none; }`],
  'modal': [`

/* ── Modal ── */
.sure-modal__form { max-width: 560px; }
.sure-modal__field { margin-bottom: 1rem; }
.sure-modal__label {
  display: block; margin-bottom: 0.25rem;
  font-weight: 600; color: var(--text); font-size: 0.875rem;
}
.sure-modal__form input, .sure-modal__form select, .sure-modal__form textarea {
  width: 100%; padding: 0.5rem 0.75rem;
  border: 1px solid var(--border); border-radius: 6px;
  font-size: 1rem; color: var(--text); background: var(--field);}
.sure-modal__form input:focus, .sure-modal__form select:focus, .sure-modal__form textarea:focus {
  outline: none; border-color: var(--focus); box-shadow: 0 0 0 3px color-mix(in srgb, var(--focus) 20%, transparent);
}
.sure-modal__error { display: block; margin-top: 0.25rem; font-size: 0.8rem; color: var(--error); }
.sure-modal__help { display: block; margin-top: 0.25rem; font-size: 0.8rem; color: var(--muted); }`],
  'form': [`

/* ── Form ── */
/* Layout knobs, declared here so a theme is self-contained and a product only
   ever overrides a value (never a class):
     --sure-form-max-width   width cap; set to none for a wide grouped form
     --sure-form-columns     columns per section (set on a section or the form)
     --sure-form-field-span  columns one field occupies (set on a field) */
.sure-form {
  --sure-form-max-width: 480px;
  --sure-form-columns: 1;
  --sure-form-field-span: 1;
  max-width: var(--sure-form-max-width);
}
  .sure-form__title { margin: 0 0 1rem; font-size: 1.125rem; font-weight: 700; color: var(--text); }
  .sure-form__actions { display: flex; gap: 0.5rem; margin-top: 1rem; align-items: center; }

.sure-form__field { margin-bottom: 1rem; }

/* ── Grouped forms ──
   A section lays its fields out in columns; the column count comes from
   --sure-form-columns (set per section, or once on the form). Fields line up
   both ways:
     vertical   label / control / message are the section's shared row tracks
                (subgrid), so every label sits on one baseline and every control
                on the next, whatever the label length;
     horizontal each field spans --sure-form-field-span columns (default 1), so
                one control can be widened without breaking the grid.
   The message row is reserved even when empty, so an error appearing does not
   push the next row down. */
.sure-form__group {
  display: grid;
  grid-template-columns: repeat(var(--sure-form-columns), minmax(0, 1fr));
  gap: 0.5rem 1rem;
  margin-bottom: 1.5rem;
}
.sure-form__group > .sure-form__title { grid-column: 1 / -1; margin: 0 0 0.25rem; font-size: 0.95rem; }
.sure-form__group > .sure-form__field {
  margin-bottom: 0;
  grid-column: span var(--sure-form-field-span);
}
@supports (grid-template-rows: subgrid) {
  .sure-form__group > .sure-form__field {
    display: grid;
    grid-template-rows: subgrid;
    grid-row: span 3;
    align-content: start;
  }
  .sure-form__group > .sure-form__field > .sure-form__message { margin-top: 0.25rem; }
}
/* Narrow screens: one column, whatever --sure-form-columns says. The rule is
   on the grid rather than the variable so it wins without !important. */
@media (max-width: 48rem) {
  .sure-form__group { grid-template-columns: minmax(0, 1fr); }
  .sure-form__group > .sure-form__field { grid-column: 1 / -1; }
}
@supports not (grid-template-rows: subgrid) {
  /* Fallback: bottom-align each grid row so controls still line up, even
     though labels of different heights start at different points. */
  .sure-form__group { align-items: end; }
  .sure-form__group > .sure-form__field { margin-bottom: 0.75rem; }
}
.sure-form__message { display: block; min-height: 1.25rem; }
.sure-form__label {
  display: block; margin-bottom: 0.25rem;
  font-weight: 600; color: var(--text);
  font-size: 0.875rem;
}
.sure-form input, .sure-form select, .sure-form textarea {
  width: 100%; padding: 0.5rem 0.75rem;
  border: 1px solid var(--border); border-radius: 6px;
  font-size: 1rem; color: var(--text);
  background: var(--field); transition: border-color 0.15s;
}
.sure-form input:focus, .sure-form select:focus, .sure-form textarea:focus {
  outline: none; border-color: var(--focus); box-shadow: 0 0 0 3px color-mix(in srgb, var(--focus) 20%, transparent);
}
.sure-form__error {
  display: block; margin-top: 0.25rem;
  font-size: 0.8rem; color: var(--error);
}
.sure-form__help {
  display: block; margin-top: 0.25rem;
  font-size: 0.8rem; color: var(--muted);
}
.sure-form input[aria-invalid="true"] { border-color: var(--error); }`],
  'table': [`

/* ── Table ── */
.sure-table { width: 100%; border-collapse: collapse; }
.sure-table__header {
  text-align: left; padding: 0.75rem 1rem;
  background: var(--table-header); color: var(--table-header-ink);
  font-weight: 600; font-size: 0.8rem; text-transform: uppercase;
  border-bottom: 2px solid var(--border);
}
.sure-table__cell { padding: 0.75rem 1rem; border-bottom: 1px solid var(--highlight); }
.sure-table tr:hover .sure-table__cell { background: var(--table-hover); }
.sure-table__error { color: var(--error); font-size: 0.8rem; }
.sure-table__help { color: var(--muted); font-size: 0.8rem; }`, `

  /* ── State hooks & utilities ── */

  .sure-table tr.is-selected { background: var(--border); }`],
  'toast': [`

/* ── Notifications ── */
.toast {
  position: fixed; top: 1rem; right: 1rem; z-index: 1000;
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.75rem 1rem; border-radius: 8px;
  background: var(--toast-bg); color: var(--toast-ink);
  box-shadow: 0 4px 12px rgba(0,0,0,0.25);
  font-size: 0.9rem; max-width: 360px;
  animation: slideIn 0.2s ease-out;
}
.toast--error { background: var(--error); color: var(--on-error); }
.toast--success { background: var(--success); color: var(--on-success); }
.toast--info { background: var(--accent); color: var(--on-accent); }

@keyframes slideIn {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}`],
  'buttons': [`
  .btn-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    height: 1.75rem;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    font-size: 1rem;
    line-height: 1;
    cursor: pointer;
  }
  .btn-icon:hover { background: var(--highlight); }
  .btn-icon:disabled { opacity: 0.5; cursor: not-allowed; }

/* ── Buttons ── */
.btn-primary {
  display: inline-flex; align-items: center; gap: 0.5rem;
  padding: 0.5rem 1.25rem; border: none; border-radius: 6px;
  font-size: 0.9rem; font-weight: 600; cursor: pointer;
  color: var(--primary-ink); background: var(--primary);
  transition: background 0.15s;
}
.btn-primary:hover { background: var(--primary-hover); }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-secondary {
  display: inline-flex; align-items: center; gap: 0.5rem;
  padding: 0.5rem 1.25rem; border: 1px solid var(--border); border-radius: 6px;
  font-size: 0.9rem; font-weight: 500; cursor: pointer;
  color: var(--text); background: transparent;
  transition: background 0.15s;
}
.btn-secondary:hover { background: var(--highlight); }`],
  'auth': [`

/* ── Auth ── */
.sure-auth__form { max-width: 400px; margin: 2rem auto; padding: 2rem; background: var(--surface); border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
.sure-auth__header { text-align: center; margin-bottom: 1.5rem; }
.sure-auth__header h1 { font-size: 1.5rem; font-weight: 700; color: var(--text); }
.sure-auth__header p { font-size: 0.875rem; color: var(--muted); margin-top: 0.25rem; }
.sure-auth__field { margin-bottom: 1rem; }
.sure-auth__label { display: block; font-size: 0.8125rem; font-weight: 600; margin-bottom: 0.375rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.03em; }
.sure-auth__input { width: 100%; padding: 0.625rem 0.75rem; border: 1px solid var(--border); border-radius: 6px; font-size: 0.9375rem; background: var(--bg); color: var(--text); outline: none; transition: border-color 0.15s; }
.sure-auth__input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 20%, transparent); }
.sure-auth__input--error { border-color: var(--error); }
.sure-auth__input--error:focus { box-shadow: 0 0 0 3px color-mix(in srgb, var(--error) 20%, transparent); }
.sure-auth__error { display: block; margin-top: 0.25rem; font-size: 0.8rem; color: var(--error); }
.sure-auth__help { display: block; margin-top: 0.25rem; font-size: 0.8rem; color: var(--muted); }
.sure-auth__btn { width: 100%; padding: 0.75rem; border: none; border-radius: 8px; font-size: 1rem; font-weight: 600; background: var(--accent); color: var(--on-accent); cursor: pointer; transition: opacity 0.15s; }
.sure-auth__btn:hover { opacity: 0.85; }
.sure-auth__btn:disabled { opacity: 0.5; cursor: not-allowed; }
.sure-auth__btn--social { display: flex; align-items: center; justify-content: center; gap: 0.5rem; width: 100%; padding: 0.625rem; border: 1px solid var(--border); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 0.875rem; cursor: pointer; }
.sure-auth__btn--social:hover { background: var(--highlight); }
.sure-auth__divider { display: flex; align-items: center; gap: 1rem; margin: 1.25rem 0; color: var(--muted); font-size: 0.8125rem; }
.sure-auth__divider::before, .sure-auth__divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
.sure-auth__footer { text-align: center; margin-top: 1.25rem; font-size: 0.875rem; color: var(--muted); }
.sure-auth__footer a { color: var(--accent); text-decoration: none; font-weight: 600; }
.sure-auth__footer a:hover { text-decoration: underline; }
.sure-auth__alert { padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.875rem; margin-bottom: 1rem; }
.sure-auth__alert--error { background: color-mix(in srgb, var(--error) 10%, transparent); color: var(--error-ink); border: 1px solid color-mix(in srgb, var(--error) 30%, transparent); }

.sure-auth__alert--success { background: color-mix(in srgb, var(--success) 10%, transparent); color: var(--success-ink); border: 1px solid color-mix(in srgb, var(--success) 30%, transparent); }
.sure-auth__alert--info { background: color-mix(in srgb, var(--accent) 10%, transparent); color: var(--accent-ink); border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent); }`],
  'composites': [`

  /* ── Small composites ── */

  .sure-toggle-group { display: flex; gap: 1rem; flex-wrap: wrap; }
  .sure-toggle {
    display: flex; align-items: center; gap: 0.35rem;
    text-transform: capitalize;
  }
  .sure-row-actions { display: flex; gap: 0.4rem; flex-wrap: wrap; }

  .sure-nav__item {
    background: transparent;
    border: 1px solid transparent;
    color: inherit;
    padding: 0.35rem 0.75rem;
    border-radius: 4px;
    cursor: pointer;
    font: inherit;
  }
  /* Derived from the theme's own text colour so it reads on a light or a dark
     background. A hardcoded white tint is invisible on a light theme. */
  .sure-nav__item:hover { background: color-mix(in srgb, var(--text) 8%, transparent); }
  .sure-nav__item--active { background: var(--accent); border-color: var(--bg); }`, `

  .visually-hidden {
    position: absolute; width: 1px; height: 1px;
    overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
  }`],
  'dialog': [`

/* ── Dialog ── */
.sure-dialog-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.5); z-index:200; display:flex; align-items:center; justify-content:center; }
.sure-dialog { background:var(--surface); border-radius:12px; display:flex; flex-direction:column; box-shadow:0 8px 32px rgba(0,0,0,0.2); position:relative; }
.sure-dialog__header { padding:1rem 1.25rem; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; cursor:grab; user-select:none; }
.sure-dialog__header:active { cursor:grabbing; }
.sure-dialog__title { font-size:1rem; font-weight:700; }
.sure-dialog__close { background:none; border:none; cursor:pointer; color:var(--muted); font-size:1.25rem; }
.sure-dialog__body { padding:1.25rem; overflow-y:auto; flex:1; }
.sure-dialog__resize { position:absolute; background:transparent; z-index:5; }
.sure-dialog__resize--e { top:0; right:0; bottom:16px; width:6px; cursor:ew-resize; }
.sure-dialog__resize--s { bottom:0; left:0; right:16px; height:6px; cursor:ns-resize; }
.sure-dialog__resize--se { bottom:0; right:0; width:16px; height:16px; cursor:nwse-resize; background:linear-gradient(135deg,transparent 50%,var(--muted) 50%); border-radius:0 0 12px 0; }
.sure-dialog__resize--w { top:0; left:0; bottom:16px; width:6px; cursor:ew-resize; }
.sure-dialog__resize--n { top:0; left:0; right:16px; height:6px; cursor:ns-resize; }
.sure-dialog__resize--nw { top:0; left:0; width:16px; height:16px; cursor:nwse-resize; }
.sure-dialog__resize--ne { top:0; right:0; width:16px; height:16px; cursor:nesw-resize; }
.sure-dialog__resize--sw { bottom:0; left:0; width:16px; height:16px; cursor:nesw-resize; }`],
  'page': [`

a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }`, `
pre { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 1rem 1.25rem; overflow-x: auto; color: var(--text); }

.pp-wrap { max-width: 72rem; margin: 0 auto; padding: 0 1.25rem; }
.pp-btn { display: inline-block; padding: 0.625rem 1.25rem; border-radius: 8px; background: var(--accent); color: var(--positronic-bg); font-weight: 600; }
.pp-btn:hover { text-decoration: none; filter: brightness(1.1); }
.pp-btn--ghost { background: transparent; color: var(--accent); border: 1px solid var(--border); }
.pp-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem 1.5rem; }
.pp-badge { display: inline-block; padding: 0.125rem 0.625rem; border-radius: 999px; font-size: 0.75rem; font-weight: 600; border: 1px solid var(--border); color: var(--muted); }
.pp-badge--ok { color: var(--success); border-color: var(--success); }
.pp-badge--warn { color: var(--warn); border-color: var(--warn); }
.pp-badge--beta { color: var(--accent); border-color: var(--accent); }
  `],
  'footer': [`

  /* ── Footer ──
     The end of a page: who published it, what the rules are, what it was
     built with. Small, muted and structural — a caption, never a second
     navigation bar. Print-hidden: a printed agreement carries its own head
     and signature blocks, and a URL line under one would be noise. */
  .sure-footer {
    margin-top: 3rem; padding: 1.25rem 0 0;
    border-top: 1px solid var(--border);
    font-size: 0.8125rem; color: var(--muted);
  }
  .sure-footer__inner {
    display: flex; flex-wrap: wrap; align-items: baseline;
    justify-content: space-between; gap: 0.5rem 1.5rem;
  }
  .sure-footer__legal { margin: 0; }
  .sure-footer__links {
    display: flex; flex-wrap: wrap; gap: 0.25rem 0.9rem;
    margin: 0; padding: 0; list-style: none;
  }
  .sure-footer__link { color: inherit; text-decoration: none; border-bottom: 1px solid transparent; }
  .sure-footer__link:hover,
  .sure-footer__link:focus-visible { color: var(--text); border-bottom-color: var(--accent); }
  .sure-footer__credit { margin: 0; }
  .sure-footer__credit a { color: inherit; text-decoration: none; border-bottom: 1px solid var(--border); }
  .sure-footer__credit a:hover,
  .sure-footer__credit a:focus-visible { color: var(--text); border-bottom-color: var(--accent); }
  @media print { .sure-footer { display: none; } }`],
  'document': [`

/* ── Document ──
   Printable sheets for sure-document. The same markup is the screen preview
   and the artefact: on screen a sheet is drawn as the declared paper (size,
   margins as padding, a gap and a shadow at each break); in print those
   pretences drop away and @page owns size and margins (design §11). Furniture
   is sheet-level, so a fixed form and a flowing statement carry the same head,
   foot, page number, date, signature, graphic and watermark.

   Every colour comes from the generic aliases, so one block serves all seven
   themes. Geometry is declared through these knobs (points unless noted), set
   by the renderer on the sheet; the defaults describe portrait letter:
     --sure-sheet-w / --sure-sheet-h  declared paper
     --sure-sheet-scale               preview scale; never reaches the paper
     --sure-sheet-margin              page margins, as screen padding
     --sure-sheet-gap                 space between sheets on screen
     --sure-watermark-angle/-opacity/-size
     --sure-graphic-max-height */
.sure-document {
  color: var(--text);
  font-family: var(--font-body);
  line-height: var(--line-height, 1.6);
}
.sure-document__sheet {
  --sure-sheet-w: 612pt;
  --sure-sheet-h: 792pt;
  --sure-sheet-scale: 1;
  --sure-sheet-margin: 36pt;
  --sure-sheet-margin-top: var(--sure-sheet-margin);
  --sure-sheet-margin-right: var(--sure-sheet-margin);
  --sure-sheet-margin-bottom: var(--sure-sheet-margin);
  --sure-sheet-margin-left: var(--sure-sheet-margin);
  --sure-sheet-header-height: none;
  --sure-sheet-footer-height: none;
  --sure-sheet-gap: 2rem;
  --sure-watermark-angle: -45deg;
  --sure-watermark-opacity: 0.1;
  --sure-watermark-size: 3rem;
  --sure-graphic-max-height: 4rem;

  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: calc(var(--sure-sheet-w) * var(--sure-sheet-scale));
  min-height: calc(var(--sure-sheet-h) * var(--sure-sheet-scale));
  margin: 0 auto var(--sure-sheet-gap);
  padding: var(--sure-sheet-margin-top) var(--sure-sheet-margin-right) var(--sure-sheet-margin-bottom) var(--sure-sheet-margin-left);
  overflow: hidden;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  box-shadow: 0 2px 12px color-mix(in srgb, var(--text) 16%, var(--bg));
  /* page-break helper: one sheet per printed page, except the last */
  break-after: page;
  page-break-after: always;
}
.sure-document__sheet:last-child {
  margin-bottom: 0;
  break-after: auto;
  page-break-after: auto;
}
/* Three zones per running head/foot. Repetition is a renderer fact — one of
   each per sheet — so CSS only keeps the furniture with its sheet. */
.sure-document__header,
.sure-document__footer {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: baseline;
  gap: 0.5rem 1rem;
  box-sizing: border-box;
  flex: 0 0 auto;
  max-width: 100%;
  overflow: hidden;
  color: var(--muted);
  font-size: 0.8125rem;
  break-inside: avoid;
  page-break-inside: avoid;
}
.sure-document__sheet > .sure-document__header {
  max-height: var(--sure-sheet-header-height, none);
  padding-bottom: 0.5rem; border-bottom: 1px solid var(--border);
}
.sure-document__sheet > .sure-document__footer {
  max-height: var(--sure-sheet-footer-height, none);
  margin-top: auto;
  padding-top: 0.5rem; border-top: 1px solid var(--border);
}
.sure-document__header--no-rule,
.sure-document__footer--no-rule { border: 0; }
.sure-document__zone {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sure-document__zone--center { text-align: center; }
.sure-document__zone--right { text-align: right; }
.sure-document__page,
.sure-document__date {
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
/* keep-together: a section that would cross a sheet is moved, never split */
.sure-document__section {
  margin: 0 0 1rem;
  break-inside: avoid;
  page-break-inside: avoid;
}
.sure-document__section--break-before {
  break-before: page;
  page-break-before: always;
}
.sure-document__signature {
  margin-top: 1.5rem; padding-top: 0.5rem;
  border-top: 1px solid var(--border);
  break-inside: avoid;
  page-break-inside: avoid;
}
.sure-document__graphic {
  max-height: var(--sure-graphic-max-height);
  break-inside: avoid;
  page-break-inside: avoid;
}
.sure-document__graphic svg,
.sure-document__graphic img {
  display: block; max-width: 100%; max-height: 100%; height: auto;
}
/* monochrome logo: currentColor, not a baked palette */
.sure-document__graphic--monochrome svg { color: var(--text); }
.sure-document__graphic--monochrome svg * { fill: currentColor; stroke: currentColor; }
/* watermark: behind the body, arbitrary angle, capped by the renderer's
   opacity input — never above the text it might obscure */
.sure-document__watermark {
  position: absolute; inset: 0; z-index: 0;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
  pointer-events: none;
  user-select: none;
  color: var(--muted);
  opacity: var(--sure-watermark-opacity);
  font-size: var(--sure-watermark-size);
  font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
}
.sure-document__watermark > * {
  transform: rotate(var(--sure-watermark-angle));
  white-space: nowrap;
}
.sure-document__sheet > .sure-document__header,
.sure-document__sheet > .sure-document__footer,
.sure-document__sheet > .sure-document__zone,
.sure-document__sheet > .sure-document__section,
.sure-document__sheet > .sure-document__signature,
.sure-document__sheet > .sure-document__graphic { position: relative; z-index: 1; }
.sure-document__watermark--print { display: none; }
@media print {
  /* @page owns paper size and margins; the printed sheet box is the
     printable area (paper minus margins). Keep the declared geometry as a
     flex column so footer furniture stays anchored at the page bottom and
     translate positioned body boxes from the paper frame to the printable
     origin. */
  .sure-document__sheet {
    width: calc(var(--sure-sheet-w) - var(--sure-sheet-margin-left) - var(--sure-sheet-margin-right));
    height: calc(var(--sure-sheet-h) - var(--sure-sheet-margin-top) - var(--sure-sheet-margin-bottom));
    min-height: 0;
    margin: 0; padding: 0;
    border: 0; box-shadow: none;
    overflow: hidden;
  }
  .sure-document__sheet > [data-sure-positioned] {
    translate: calc(-1 * var(--sure-sheet-margin-left)) calc(-1 * var(--sure-sheet-margin-top));
  }
  .sure-document__watermark,
  .sure-document__graphic {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
  .sure-document__watermark--print { display: flex; }
  .sure-document__watermark--screen { display: none; }
  /* Unlike the site footer, sheet furniture is part of the paper. */
  .sure-document__header,
  .sure-document__footer { display: grid; }
  .sure-document__header--no-print,
  .sure-document__footer--no-print { display: none; }
}`],
  'figure': [`

/* ── Figure ──
   Inline SVG built by sure-document from data → scale → path. No canvas, no
   charting dependency, no animation. Series are token-coloured and carry a
   dash/pattern fallback so the figure survives grayscale and a photocopier
   (catalog §4 rule 2). The data-table fallback stays for screen readers; print
   hides it so chart and table do not print back-to-back, and a layout may opt
   back in with .sure-figure--show-data (catalog §4 rule 3). */
.sure-figure {
  margin: 1rem 0;
  color: var(--text);
  font-family: var(--font-body);
  break-inside: avoid;
  page-break-inside: avoid;
}
.sure-figure__plot {
  display: block; width: 100%; height: auto; max-width: 100%;
  overflow: visible;
}
.sure-figure__axis {
  stroke: var(--border); stroke-width: 1;
  color: var(--muted); font-size: 0.75rem;
}
.sure-figure__axis text { fill: var(--muted); stroke: none; }
.sure-figure__bar {
  fill: var(--accent); stroke: var(--text); stroke-width: 1;
}
.sure-figure__bar:nth-of-type(even),
.sure-figure__bar--alt {
  fill: var(--muted); stroke-dasharray: 3 2;
}
.sure-figure__line {
  fill: none; stroke: var(--text); stroke-width: 2;
}
.sure-figure__line--alt { stroke: var(--muted); stroke-dasharray: 6 3; }
.sure-figure__legend {
  display: flex; flex-wrap: wrap; gap: 0.25rem 1rem;
  margin: 0.5rem 0 0; padding: 0; list-style: none;
  color: var(--muted); font-size: 0.8rem;
}
.sure-figure__legend li { display: inline-flex; align-items: center; gap: 0.35rem; }
.sure-figure__legend li::before {
  content: '';
  width: 0.75rem; height: 0.75rem; flex-shrink: 0;
  background: var(--accent); border: 1px solid var(--border);
}
.sure-figure__legend li:nth-child(even)::before {
  background: var(--muted); border-style: dashed;
}
.sure-figure table {
  width: 100%; margin-top: 0.5rem;
  border-collapse: collapse; font-size: 0.8rem; color: var(--text);
}
.sure-figure table caption { color: var(--muted); text-align: left; }
.sure-figure table th,
.sure-figure table td {
  padding: 0.25rem 0.5rem;
  border-bottom: 1px solid var(--border); text-align: left;
}
@media print {
  /* chart and data table must not print back-to-back */
  .sure-figure table { display: none; }
  .sure-figure--show-data table { display: table; }
  .sure-figure__plot {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
}`],
  'regions': [`

  /* ── Page regions ──
     Layout for the parts of a page that are not the page itself: a region
     wrapper, a toolbar above it, a filter row, a quiet note, a help panel.
     Promoted from the management console, which carried all of this privately
     — these patterns are not console-specific and a second consumer would
     otherwise copy them again. */

  .sure-toolbar {
    display: flex; align-items: center; justify-content: space-between;
    gap: 1rem; flex-wrap: wrap; margin-bottom: 0.75rem;
  }
  .sure-toolbar h2 { margin: 0; }

  .sure-filters { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
  .sure-filters input,
  .sure-filters select {
    width: 100%; box-sizing: border-box;
    padding: 0.45rem 0.55rem;
    border: 1px solid var(--border); border-radius: 4px;
    font: inherit; background: var(--surface); color: var(--text);
  }

  .sure-note { font-size: 0.82rem; opacity: 0.75; margin: 0.5rem 0; }

  .sure-panel {
    margin-top: 1rem; padding: 0.75rem 1rem;
    border: 1px solid var(--border); border-radius: 6px;
    background: var(--surface);
  }

  .sure-help {
    margin: 0.5rem 0 1rem;
    border: 1px solid var(--border); border-radius: 6px;
    background: var(--highlight);
  }
  .sure-help__title {
    margin: 0; padding: 0.5rem 0.75rem; font-size: 0.95rem;
    border-bottom: 1px solid var(--border);
    background: var(--surface); border-radius: 6px 6px 0 0;
  }
  .sure-help__item { padding: 0.4rem 0.75rem; border-bottom: 1px solid var(--highlight); }
  .sure-help__item:last-child { border-bottom: none; }
  .sure-help__summary { cursor: pointer; font-size: 0.85rem; }
  .sure-help__summary code,
  .sure-help__example code {
    background: var(--highlight); padding: 0.05rem 0.3rem; border-radius: 3px;
  }
  .sure-help__details { margin: 0.35rem 0 0; font-size: 0.82rem; opacity: 0.85; }
  .sure-help__example { margin: 0.3rem 0 0; font-size: 0.8rem; }`],
  'markdown': [`


/* ── Markdown ── */
.sure-markdown code { background:var(--highlight); padding:0.125rem 0.375rem; border-radius:3px; font-size:0.8125rem; }
.sure-markdown pre { background:var(--bg); padding:0.75rem; border-radius:6px; overflow-x:auto; margin:0.5rem 0; }
.sure-markdown pre code { background:transparent; padding:0; }
.sure-markdown table { border-collapse:collapse; width:100%; margin:0.5rem 0; font-size:0.8125rem; }
.sure-markdown table td, .sure-markdown table th { border:1px solid var(--border); padding:0.375rem 0.5rem; text-align:left; }
.sure-markdown table th { background:var(--highlight); font-weight:600; }
.sure-markdown blockquote { border-left:3px solid var(--accent); margin:0.5rem 0; padding:0.25rem 0.75rem; color:var(--muted); font-style:italic; }
.sure-markdown ul { margin:0.25rem 0; padding-left:1.25rem; }
.sure-markdown ul li { list-style:disc; margin-bottom:0.125rem; }
.sure-markdown h2, .sure-markdown h3, .sure-markdown h4 { margin:0.75rem 0 0.25rem; }
.sure-markdown hr { border:none; border-top:1px solid var(--border); margin:0.75rem 0; }
.sure-markdown p { margin:0 0 0.5rem; }
.sure-markdown a { color:var(--accent); }
.sure-markdown a:hover { text-decoration:underline; }
.sure-markdown img { max-width:100%; border-radius:6px; }`],
  'menu': [`


/* ── Horizontal Menu ── */
.sure-menu { display:flex; align-items:center; gap:0.25rem; }
.sure-menu__item { position:relative; padding:0.375rem; background:transparent; border:none; cursor:pointer; color:var(--muted); font-size:1.125rem; line-height:1; border-radius:4px; transition:background 0.15s, color 0.15s; }
.sure-menu__item:hover { background:var(--highlight); color:var(--text); }
.sure-menu__item.active { color:var(--accent); }
/* A count on an item — the queue behind an inbox, a number waiting for a
   decision. The badge carries the number; the item itself steps up from muted
   to text so the state is visible without a blink (a flashing control is an
   alarm, and WCAG 2.2.2 asks that anything blinking for more than five seconds
   can be paused). */
.sure-menu__item--badged { color:var(--text); }
.sure-menu__badge {
  position:absolute; top:-0.15rem; inset-inline-end:-0.15rem;
  display:inline-flex; align-items:center; justify-content:center;
  min-width:1.1rem; height:1.1rem; padding:0 0.25rem;
  border-radius:999px; background:var(--accent); color:var(--on-accent);
  font-size:0.6875rem; font-weight:600; line-height:1;
  font-variant-numeric:tabular-nums;
  /* A ring in the page colour lifts the badge off the icon underneath it. */
  box-shadow:0 0 0 2px var(--bg);
}
.sure-menu__divider { width:1px; height:1.25rem; background:var(--border); margin:0 0.25rem; flex-shrink:0; }`],
  'sessions': [`


/* ── Sessions ── */
.sure-session-list { flex:1; overflow-y:auto; padding:0.375rem; }
.sure-session-item { display:flex; align-items:center; gap:0.25rem; padding:0.375rem 0.5rem; border-radius:6px; cursor:pointer; margin-bottom:1px; font-size:0.8125rem; overflow:hidden; transition:background 0.15s; }
.sure-session-item:hover { background:var(--highlight); }
.sure-session-item.active { background:var(--accent); color:#fff; }
.sure-session-item.active .sure-session-actions button { color:#fff; }
.sure-session-title { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sure-session-actions { display:none; flex-shrink:0; gap:0.125rem; }
.sure-session-item:hover .sure-session-actions { display:flex; }
.sure-session-actions button { background:none; border:none; cursor:pointer; font-size:0.625rem; padding:0.125rem; opacity:0.6; }
.sure-session-actions button:hover { opacity:1; }


/* ── Message Actions ── */
.msg-actions { display:none; gap:0.25rem; margin-top:0.375rem; }
.message:hover .msg-actions { display:flex; }
.msg-actions button { background:none; border:none; cursor:pointer; font-size:0.75rem; padding:0.125rem 0.25rem; border-radius:3px; color:var(--muted); line-height:1; }
.msg-actions button:hover { background:var(--highlight); color:var(--text); }
.msg-body { line-height:1.5; }`],
  'settings': [`
  /* ── Settings ── */
  .sure-settings { display:flex; flex-direction:column; gap:1rem; }
  .sure-settings__nav { display:flex; flex-wrap:wrap; gap:0.35rem; }
  .sure-settings__tab {
    font:inherit; cursor:pointer; padding:0.4rem 0.75rem;
    border:1px solid var(--border); border-radius:var(--radius, 6px);
    background:var(--field); color:var(--muted);
  }
  .sure-settings__tab:hover { background:var(--highlight); color:var(--text); }
  .sure-settings__tab[aria-selected="true"],
  .sure-settings__tab.active { background:var(--accent); color:var(--on-accent); border-color:var(--accent); }
  .sure-settings__body { display:flex; flex-direction:column; gap:1rem; min-height:12rem; }
  .sure-settings__panel { display:flex; flex-direction:column; gap:0.75rem; }
  .sure-settings__panel[hidden] { display:none; }
  .sure-settings__list { display:flex; flex-direction:column; gap:0.35rem; }
  .sure-settings__actions { display:flex; flex-wrap:wrap; gap:0.5rem; }
  .sure-settings__status { font-size:0.85rem; color:var(--muted); }
  .sure-settings__result { white-space:pre-wrap; word-break:break-word; margin:0; font-size:0.85rem; }`],
  'tabs': [`
  /* ── Tabs ── */
  .sure-tabs { display:flex; flex-direction:column; min-height:0; flex:1; }
  .sure-tabs__bar { display:flex; align-items:stretch; gap:0.25rem; border-bottom:1px solid var(--border); background:var(--surface); min-width:0; }
  .sure-tabs__strip { display:flex; align-items:stretch; flex:1 1 auto; min-width:0; overflow-x:auto; scrollbar-width:thin; scroll-snap-type:x proximity; }
  .sure-tab {
    display:inline-flex; align-items:center; gap:0.35rem; flex:0 0 auto;
    max-width:14rem; min-width:5.5rem; padding:0.4rem 0.6rem;
    border:0; border-bottom:2px solid transparent; background:transparent;
    color:var(--muted); cursor:pointer; scroll-snap-align:start;
  }
  .sure-tab:hover { background:var(--highlight); color:var(--text); }
  .sure-tab[aria-selected="true"] { color:var(--text); border-bottom-color:var(--accent); background:var(--bg); }
  .sure-tab:focus-visible { outline:2px solid var(--accent); outline-offset:-2px; }
  .sure-tab__title { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-align:start; }
  .sure-tab__dirty { display:inline-block; width:0.45rem; height:0.45rem; border-radius:999px; background:var(--accent); flex-shrink:0; }
  .sure-tab__dirty[hidden] { display:none; }
  .sure-tab__badge {
    display:inline-flex; align-items:center; justify-content:center;
    min-width:1.1rem; height:1.1rem; padding:0 0.35rem;
    border-radius:999px; background:var(--accent); color:var(--on-accent);
    font-size:0.6875rem; font-weight:600; line-height:1;
    font-variant-numeric:tabular-nums; flex-shrink:0;
  }
  .sure-tab__close { border:0; background:transparent; color:inherit; border-radius:3px; padding:0.1rem 0.25rem; opacity:0.7; cursor:pointer; flex-shrink:0; }
  .sure-tab__close:hover { opacity:1; }
  .sure-tab[data-pinned="true"] .sure-tab__close,
  .sure-tab[data-closable="false"] .sure-tab__close { display:none; }
  .sure-tabs__actions { flex:0 0 auto; display:inline-flex; align-items:center; gap:0.25rem; padding-inline-end:0.25rem; }
  .sure-tabs__add,
  .sure-tabs__overflow { border:0; background:transparent; color:var(--muted); cursor:pointer; padding:0.25rem 0.4rem; border-radius:3px; }
  .sure-tabs__add:hover,
  .sure-tabs__overflow:hover { background:var(--highlight); color:var(--text); }
  .sure-tabs__panels { flex:1 1 auto; min-height:0; display:flex; flex-direction:column; position:relative; }
  .sure-tabs__panel { flex:1 1 auto; min-height:0; display:flex; flex-direction:column; }
  .sure-tabs__panel[hidden] { display:none; }
  .sure-tabs__sheet { max-height:calc(100dvh - 2rem); overflow:auto; }`],
  'num': [`
  /* ── Numeric alignment (accounting) ── */
  .sure-num { font-variant-numeric: tabular-nums; text-align: right; }`],
  'tree-table': [`
  /* ── Tree table ──
     Hierarchical ledger tables (chart of accounts, rollups). Tokens only;
     a consumer sets --sure-tree-indent on a node for its depth. */
  .sure-tree-table { --sure-tree-indent: 1rem; width: 100%; border-collapse: collapse; }
  .sure-tree-table__header {
    text-align: left; padding: 0.75rem 1rem;
    background: var(--table-header); color: var(--table-header-ink);
    font-weight: 600; font-size: 0.8rem; text-transform: uppercase;
    border-bottom: 2px solid var(--border);
  }
  .sure-tree-table__row[hidden] { display: none; }
  .sure-tree-table__cell { padding: 0.75rem 1rem; border-bottom: 1px solid var(--highlight); }
  .sure-tree-table__row:hover .sure-tree-table__cell { background: var(--table-hover); }
  .sure-tree-table__row.is-selected .sure-tree-table__cell,
  .sure-tree-table__row[aria-selected="true"] .sure-tree-table__cell { background: var(--border); }
  .sure-tree-table__row--group .sure-tree-table__label { font-weight: 600; }
  .sure-tree-table__row--total .sure-tree-table__cell {
    font-weight: 600; border-top: 1px solid var(--border);
  }
  .sure-tree-table__node {
    display: flex; align-items: center; gap: 0.375rem;
    padding-inline-start: var(--sure-tree-indent);
  }
  .sure-tree-table__toggle {
    display: inline-flex; align-items: center; justify-content: center;
    width: 1.5rem; height: 1.5rem; padding: 0; flex-shrink: 0;
    border: 0; border-radius: 4px; background: transparent;
    color: var(--muted); cursor: pointer; font: inherit; line-height: 1;
  }
  .sure-tree-table__toggle:hover { background: var(--highlight); color: var(--text); }
  .sure-tree-table__toggle:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
  .sure-tree-table__toggle[aria-expanded="true"] .sure-tree-table__chevron { transform: rotate(90deg); }
  .sure-tree-table__chevron { display: inline-block; font-size: 0.75rem; line-height: 1; }
  .sure-tree-table__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .sure-tree-table__meta { color: var(--muted); font-size: 0.8rem; }
  .sure-tree-table__empty { color: var(--muted); font-size: 0.8rem; }`],
  'query-bar': [`
  /* ── query-bar: horizontal single-row query forms, segmented pills, QBO Money Bar ── */
  .sure-query-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 0.55rem 0.75rem;
    padding: 0.55rem 0.75rem;
    background: color-mix(in srgb, var(--field, var(--surface)) 45%, var(--surface));
    border: 1px solid var(--border);
    border-radius: var(--radius, 8px);
  }
  .sure-query-bar > .sure-form,
  .sure-form.sure-form--inline {
    --sure-form-max-width: none;
    max-width: none;
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 0.5rem 0.65rem;
  }
  .sure-form.sure-form--inline > .sure-form__title { display: none; }
  .sure-form.sure-form--inline .sure-form__field {
    margin-bottom: 0;
    flex: 1 1 9.5rem;
    min-width: 8rem;
    max-width: 18rem;
  }
  .sure-form.sure-form--inline .sure-form__label {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--muted);
    margin-bottom: 0.2rem;
  }
  .sure-form.sure-form--inline input,
  .sure-form.sure-form--inline select {
    min-height: 2.05rem;
    padding: 0.3rem 0.55rem;
    font-size: 0.84rem;
  }
  .sure-form.sure-form--inline .sure-form__message { min-height: 0; }
  .sure-form.sure-form--inline .sure-form__message:empty { display: none; }
  .sure-form.sure-form--inline .sure-form__actions {
    margin-top: 0;
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 2.05rem;
  }

  /* Segmented status filter pills */
  .sure-pills {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    padding: 0.2rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--field, var(--surface)) 70%, var(--bg));
    border: 1px solid var(--border);
  }
  .sure-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 1.8rem;
    padding: 0.2rem 0.7rem;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .sure-pill:hover { color: var(--text); background: color-mix(in srgb, var(--text) 6%, transparent); }
  .sure-pill[aria-pressed="true"],
  .sure-pill.is-active {
    background: var(--surface);
    color: var(--text);
    box-shadow: 0 1px 2px color-mix(in srgb, var(--text) 14%, transparent);
  }
  .sure-pill__count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.2rem;
    height: 1.1rem;
    padding: 0 0.3rem;
    border-radius: 999px;
    font-size: 0.68rem;
    font-variant-numeric: tabular-nums;
    background: color-mix(in srgb, var(--text) 10%, transparent);
    color: var(--text);
  }

  /* QuickBooks-style clickable Money Bar KPI strip */
  .sure-money-bar {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(10.5rem, 1fr));
    gap: 0.6rem;
  }
  .sure-money-bar__tile {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.15rem;
    padding: 0.65rem 0.85rem;
    border: 1px solid var(--border);
    border-top: 3px solid var(--border);
    border-radius: var(--radius, 8px);
    background: var(--surface);
    color: var(--text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .sure-money-bar__tile:hover { background: var(--table-hover, var(--highlight)); }
  .sure-money-bar__tile[aria-pressed="true"],
  .sure-money-bar__tile.is-active {
    border-color: var(--accent);
    box-shadow: 0 0 0 1px var(--accent);
  }
  .sure-money-bar__tile--draft { border-top-color: var(--muted); }
  .sure-money-bar__tile--open { border-top-color: var(--accent); }
  .sure-money-bar__tile--overdue { border-top-color: var(--error); }
  .sure-money-bar__tile--paid { border-top-color: var(--success, var(--accent)); }
  .sure-money-bar__value {
    font-size: 1.2rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
  }
  .sure-money-bar__label {
    font-size: 0.72rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--muted);
  }
  .sure-money-bar__meta { font-size: 0.72rem; color: var(--muted); }

  /* Notification container formerly set inline (CSP style-src 'self') */
  .sure-toast-container { position: fixed; top: 1rem; right: 1rem; z-index: 1000; display: flex; flex-direction: column; gap: 0.5rem; }
  .toast--clickable { cursor: pointer; }`],
  'sheet': [`
  /* ── sheet: 2-column form grids, QBO full-canvas document sheets, slide-over drawer ── */
  .sure-form.sure-form--grid {
    --sure-form-max-width: none;
    max-width: none;
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem 0.9rem;
    align-items: start;
  }
  .sure-form.sure-form--grid > .sure-form__title,
  .sure-form.sure-form--grid > .sure-form__group,
  .sure-form.sure-form--grid > .sure-form__actions,
  .sure-form.sure-form--grid .sure-form__field--wide {
    grid-column: 1 / -1;
  }
  .sure-form.sure-form--grid .sure-form__field { margin-bottom: 0; }
  .sure-form.sure-form--grid .sure-form__message { min-height: 0; }
  .sure-form.sure-form--grid .sure-form__message:empty { display: none; }
  .sure-form.sure-form--grid .sure-form__actions {
    margin-top: 0.4rem;
    padding-top: 0.65rem;
    border-top: 1px solid var(--border);
    justify-content: flex-end;
  }
  .sure-form input.sure-num,
  .sure-form input[inputmode="decimal"] {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  /* Full-canvas accounting document sheet (Invoice / Bill / Journal / Batch) */
  .sure-sheet {
    display: flex;
    flex-direction: column;
    min-height: 0;
    flex: 1 1 auto;
  }
  .sure-sheet__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.8rem 1.1rem;
    border-bottom: 1px solid var(--border);
    background: var(--surface);
    flex: 0 0 auto;
  }
  .sure-sheet__heading { display: flex; align-items: center; gap: 0.55rem; min-width: 0; }
  .sure-sheet__title { margin: 0; font-size: 1.05rem; font-weight: 700; }
  .sure-sheet__total {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.05rem;
    margin-left: auto;
    text-align: right;
  }
  .sure-sheet__total-label {
    font-size: 0.66rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
  }
  .sure-sheet__total-value {
    font-size: 1.45rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
  }
  .sure-sheet__body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    padding: 0.95rem 1.1rem;
  }
  .sure-sheet__meta {
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius, 8px);
    background: color-mix(in srgb, var(--field, var(--surface)) 55%, var(--surface));
    border: 1px solid var(--border);
  }
  .sure-sheet__meta .sure-form.sure-form--grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.55rem 0.8rem;
  }
  .sure-sheet__meta .sure-form__actions { display: none; }
  .sure-sheet__grid {
    width: 100%;
    border-collapse: collapse;
    border: 1px solid var(--border);
    border-radius: var(--radius, 8px);
  }
  .sure-sheet__grid th {
    padding: 0.45rem 0.55rem;
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--muted);
    background: color-mix(in srgb, var(--field, var(--surface)) 60%, var(--surface));
    border-bottom: 1px solid var(--border);
    text-align: left;
    position: sticky;
    top: 0;
    z-index: 1;
  }
  .sure-sheet__grid th.sure-num { text-align: right; }
  .sure-sheet__grid td {
    padding: 0.25rem 0.35rem;
    border-bottom: 1px solid var(--highlight, var(--border));
    vertical-align: middle;
  }
  .sure-sheet__grid tbody tr:hover td { background: var(--table-hover, var(--highlight)); }
  .sure-sheet__grid input,
  .sure-sheet__grid select {
    width: 100%;
    min-height: 2rem;
    padding: 0.25rem 0.45rem;
    border: 1px solid transparent;
    border-radius: 4px;
    background: transparent;
    color: var(--text);
    font: inherit;
    font-size: 0.85rem;
  }
  .sure-sheet__grid input:hover,
  .sure-sheet__grid select:hover { border-color: var(--border); background: var(--surface); }
  .sure-sheet__grid input:focus,
  .sure-sheet__grid select:focus {
    border-color: var(--focus, var(--accent));
    background: var(--surface);
    outline: none;
  }
  .sure-sheet__totals {
    margin-left: auto;
    min-width: 16rem;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius, 8px);
    background: color-mix(in srgb, var(--field, var(--surface)) 45%, var(--surface));
    border: 1px solid var(--border);
  }
  .sure-sheet__totals-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1.5rem;
    font-size: 0.85rem;
  }
  .sure-sheet__totals-row--grand {
    padding-top: 0.35rem;
    border-top: 1px solid var(--border);
    font-size: 1rem;
    font-weight: 700;
  }
  .sure-sheet__footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.7rem 1.1rem;
    border-top: 1px solid var(--border);
    background: var(--surface);
    flex: 0 0 auto;
  }
  .sure-sheet__footer-end { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-left: auto; }

  /* Right-side slide-over detail drawer */
  .sure-drawer {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    margin: 0 0 0 auto;
    width: min(94vw, 34rem);
    max-width: 94vw;
    height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
    border-left: 1px solid var(--border);
  }
  @media (max-width: 760px) {
    .sure-form.sure-form--grid,
    .sure-sheet__meta .sure-form.sure-form--grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .sure-sheet__totals { width: 100%; min-width: 0; }
  }`],
}
