<!-- SPDX-License-Identifier: MIT -->
# sure-ui

**Runtime UI library for sure-factor generated interfaces.** Seven preset themes (Nord, Forest, Dracula, Dark, Positronic, vision-system, vision-atkinson) matching sure-factor's semantic class conventions, plus a notification system with four display modes. Drop in a theme, call `showNotification`, and go.

> **npm package name:** `@shing.wong/sure-ui` (published scoped — the unscoped `sure-ui` name is owned by an unrelated publisher). The repo and directory remain `sure-ui`.

```ts
import { nord } from '@shing.wong/sure-ui'

const style = document.createElement('style')
style.textContent = nord
document.head.appendChild(style)
```

### Why sure-ui?

| Problem | How sure-ui solves it |
|---------|--------------------------|
| **Generated code has no styles** | sure-factor generates semantic HTML (`.sure-form`, `.sure-table`, `.sure-crud`). sure-ui provides production CSS for all of them — no design work needed. |
| **Hopping between UI libraries** | Seven cohesive themes — five everyday palettes plus two WCAG-AAA vision themes. Switch by changing one import. |
| **Scattered notification patterns** | Four modes from one function: `inline` (field-level), `toast` (pop-up), `statusBar` (banner), `sidePanel` (error list). Consistent API, consistent styling. |
| **Accessibility afterthought** | Themes include focus rings (`:focus-visible`), `aria-invalid` styling, semantic color contrast, and proper `font-size` units. |
| **Theme lock-in** | Themes are plain CSS strings — inject at runtime, swap without rebuilding. No CSS-in-JS, no bundler config, no framework dependency. |


## Themes

| Export | Character |
|---|---|
| `nord` | Cool professional |
| `forest` | Warm organic |
| `dracula` | Dark modern |
| `dark` | Neutral dark with generic aliases |
| `positronic` | **Positronic brand** — dark default, generic tokens plus `pp-*` helper classes (see below) |
| `vision-system` | **Vision / low vision** — WCAG-AAA light palette, Verdana-first system stack at 125% type |
| `vision-atkinson` | **Vision / low vision** — the same AAA palette on vendored Atkinson Hyperlegible (OFL; serve the two `.woff2` files from `/fonts/`, copies live in `fonts/`) |

### Typography contract

Every theme declares these variables in its `:root` and ships the rules that
apply them — a runtime swap can never drop the base typography:

| Var | Meaning |
|---|---|
| `--font-body` | Body font stack |
| `--font-mono` | Monospace stack for `code`/`pre` |
| `--font-size` | `html` font size as a percentage of the *browser default* (so user preferences still multiply through) |
| `--line-height` | Body leading |
| `--sure-font-h1`, `--sure-font-h2`, `--sure-font-body`, `--sure-font-caption`, `--sure-font-mono` | Document font stacks: each theme's own `--font-body` (or `--font-mono`) stack, for sure-document to point at |

Consumption rules (`html { font-size: var(--font-size, 100%) }`,
`body { font-family: var(--font-body); line-height: var(--line-height, 1.6) }`)
are embedded in every theme. Consumers that extract only `:root` blocks —
like the positronic landing page — still get every knob, which is why all
theme settings must live in `:root` as variables.

### Document typography (0.3.7)

`SURE_TYPOGRAPHY` is the single source of truth for paper typography — sure-document imports it for the physical metrics and points its `css` value at the `--sure-font-*` variables above. No runtime dependency:

```ts
import { SURE_TYPOGRAPHY } from '@shing.wong/sure-ui'

SURE_TYPOGRAPHY.heading1
// { css: 'var(--sure-font-h1)', ptSize: 18, linePt: 22, weight: 700 }
```

| Style | `css` | ptSize | linePt | weight |
|---|---|---:|---:|---:|
| `heading1` | `var(--sure-font-h1)` | 18 | 22 | 700 |
| `heading2` | `var(--sure-font-h2)` | 14 | 18 | 600 |
| `body` | `var(--sure-font-body)` | 10 | 14 | 400 |
| `caption` | `var(--sure-font-caption)` | 8 | 11 | 400 |
| `mono` | `var(--sure-font-mono)` | 9 | 12 | 400 |

Sizes and leading are in points; the weight is carried by the exported metric, not by a new CSS rule. `TypographyStyle` and `TypographyKind` are exported for callers that need the types.

### Mobile & touch

Every theme appends one shared block (`src/styles/mobile.ts`, exported as
`mobileLayer`), so all seven carry it **byte-identical** — asserted in
`index.test.ts`, not maintained by hand. It is colour-free: layout and hit
targets only, so shipping it changes no contrast maths and no `:root` knob.

| Media query | Detects | Does |
|---|---|---|
| `max-width: 640px` | phones holding fixed-width chrome | forms, the side panel, dialogs and toasts stop overflowing the viewport; action rows wrap; table padding tightens |
| `hover: none` | touch has no hover | reveals the two hover-only affordances (message actions, session actions), which are otherwise unreachable |
| `pointer: coarse` | fingers are not cursors | 44px targets for buttons, inputs and nav items; larger dialog resize handles |

Following the system light/dark scheme is deliberately the consumer's call —
`prefers-color-scheme` is a *behaviour*, not a palette. The recommended
pattern (what the positronic landing page runs): store the **mode**, not the
theme, and let `auto` map it live.

```js
const scheme = matchMedia('(prefers-color-scheme: dark)')
const AUTO = 'auto', DEF = 'positronic'
let mode = localStorage.getItem('theme') || AUTO
const theme = () => mode === AUTO ? (scheme.matches ? 'dark' : DEF) : mode
const paint = () => {
  const t = theme()
  if (t === DEF) delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = t
  localStorage.setItem('theme', mode)
}
scheme.addEventListener('change', () => mode === AUTO && paint())
```

### CRT console (opt-in, 0.3.9)

A terminal-style layer for consoles, panes and transcripts. It is **opt-in**
and never part of the default theme strings, so adding it changes no existing
output and leaves the frozen 0.1.9 fixture byte-identical:

```ts
import { compose } from '@shing.wong/sure-ui/compose'

const css = compose({ theme: 'nord', console: true })
// inside sure.components; with mobile:true (default) the pane collapse
// follows inside sure.mobile, after the shared mobile block
```

| Class / attribute | Purpose |
|---|---|
| `.sure-console` | Container: phosphor background, ink, border and mono font |
| `.sure-console__toolbar` | Flex row (`space-between`) with a status slot and icon actions |
| `.sure-console__status`, `__actions`, `__action` | Status text and monochrome `currentColor` icon buttons (focus-visible ring) |
| `.sure-console__viewport` | xterm mount or `<textarea>`; glow, `resize: vertical`, min-height, accent border on `:focus-within` |
| `.sure-console__transcript` | Read-only `<pre>`: `pre-wrap`, scrollable with a max height, `tab-size`; may hold `.sure-markdown` |
| `.sure-pane-grid` | CSS Grid; `[data-layout="1x1"]`, `"2x1"` (default), `"2x2"` |
| `.sure-pane` | Grid cell; `[data-active="true"]` and `:focus-within` use the accent |
| `[data-phosphor]` | `theme` (default), `amber`, `green`, `white` |
| `[data-scanlines="true"]` | Subtle overlay via `::after`; pointer-events none, disabled for reduced motion and print |

Phosphor palettes are measured in `index.test.ts`; all clear WCAG AAA
(≥ 7:1) for normal text:

| Mode | Foreground / background | Contrast |
|---|---|---:|
| `amber` | `#ffb000` on `#120c00` | 10.63:1 |
| `green` | `#33ff66` on `#041206` | 14.29:1 |
| `white` | `#e8ecf2` on `#0d0f14` | 16.17:1 |
| `theme` | `var(--text)` on `var(--bg)` | theme contract |

Print output is light by design (white background, black ink, no glow or
scanlines, light borders). `prefers-reduced-motion: reduce` removes scanlines
without changing layout or interaction. On screens ≤ 960px the toolbar and
action strip wrap (`.sure-console__actions` becomes a full-width wrapping row
and `.sure-menu` wraps with it) so a dense icon strip cannot force the layout
viewport wider than the screen; dialogs also gain a dynamic-viewport height
cap. On screens ≤ 640px the pane grid collapses to one column. Both blocks
ship only when both `console` and `mobile` are on.

### Tabs (opt-in, 0.4.0)

A generic tab strip and headless controller for document-style workspaces. It
is opt-in and never part of the default theme strings, so the frozen 0.1.9
fixture and every existing theme string stay byte-identical.

```ts
import { compose } from '@shing.wong/sure-ui/compose'

const css = compose({ theme: 'nord', tabs: true })
// or: compose({ theme: 'nord', components: ['tabs'] })
```

With `components: 'all'`, set `tabs: true`; with an explicit component list,
including `'tabs'` is enough. The console phosphor overrides are emitted only
when both `console: true` and `tabs: true`.

| Class / attribute | Purpose |
|---|---|
| `.sure-tabs` | Flex column shell |
| `.sure-tabs__bar` | Tab strip plus the fixed `+` / overflow actions |
| `.sure-tabs__strip` | Scrollable `role="tablist"` row |
| `.sure-tab` | `role="tab"` button; `[aria-selected="true"]` is active |
| `.sure-tab__title`, `__dirty`, `__badge`, `__close` | Title ellipsis, dirty dot, count pill, close button |
| `[data-pinned="true"]`, `[data-closable="false"]` | Hide the close button; pinned tabs are never closable |
| `.sure-tabs__panels`, `.sure-tabs__panel` | `role="tabpanel"` host; inactive panels use `[hidden]` |
| `.sure-tabs__sheet` | Mobile/overflow tab list (`max-height: calc(100dvh - 2rem)`) |

The headless controller is shared by every consumer and touches no DOM:

```ts
import { createTabStore, tablistKeyAction } from '@shing.wong/sure-ui/tabs'

const tabs = createTabStore<{ draftId: string }>({
  maxTabs: 16,
  persistence: {
    load: () => null,
    save: (state) => localStorage.setItem('tabs', JSON.stringify(state)),
  },
  canClose: (tab) => (tab.dirty ? confirm('Discard changes?') : true),
})

tabs.open({ kind: 'document', title: 'Read me', dedupeKey: 'doc:readme' })
tabs.snapshot() // { tabs, activeId, hasDirty, totalBadgeCount }
```

`TabPersistence`, `shouldPersist`, `serializeMeta`, and the optional `dirty`
field let a consumer omit unsaved drafts or rehydrate them. `tablistKeyAction`
maps `ArrowLeft`/`ArrowRight`/`Home`/`End`/`Delete` for an ARIA tablist; the
consumer owns focus and `beforeunload`.

On touch and narrow screens the opt-in `tabsMobile` block joins
`@layer sure.mobile` after the shared block; the shared `mobileLayer` bytes do
not change.

### Safe DOM element factory (0.5.0)

`h()` and `el()` (same factory, two names) build DOM nodes without parsing HTML
strings or assigning HTML sinks. Text and children become text nodes, events
become listeners, form values/checked are properties, and HTML-sink props or
`javascript:`/`data:`/`vbscript:` URLs are refused.

```ts
import { h, el } from '@shing.wong/sure-ui'
// or: import { h, el } from '@shing.wong/sure-ui/dom'

const row = h('tr', { class: 'sure-tree-table__row' },
  h('td', { class: 'sure-tree-table__cell' }, 'Cash'),
  h('td', { class: 'sure-tree-table__cell sure-num' }, '1,234.00'),
)
```

`applyProps`, `appendChildren`, `clear`, and `replaceChildren` are exported from
`./dom` as well. The factory never accepts `innerHTML`, `outerHTML`,
`insertAdjacentHTML`, `dangerouslySetInnerHTML` or `srcdoc`.

### Accounting utilities (0.5.0)

Two opt-in families ship in all seven themes (including both WCAG-AAA vision
themes); the default theme strings and the frozen 0.1.9 fixture stay unchanged:

```ts
compose({ theme: 'nord', components: ['num', 'tree-table'] })
```

- `num`: `.sure-num { font-variant-numeric: tabular-nums; text-align: right; }`.
- `tree-table`: `.sure-tree-table*` for hierarchical ledgers — header/cell/row,
  group/total modifiers, `.sure-tree-table__node` indentation via
  `--sure-tree-indent`, toggle/chevron, label/meta/empty, selected/hidden states
  and a focus-visible ring. All colours come from theme tokens.

### QuickBooks-UX families (opt-in, 0.6.0)

Two more shared opt-in families — `query-bar` and `sheet` — power dense
accounting forms, QBO-style document sheets and slide-over detail panels. They
never enter the default theme strings or the frozen 0.1.9 fixture:

```ts
compose({ theme: 'nord', components: ['form', 'query-bar', 'sheet'] })
```

- `query-bar`: `.sure-query-bar`, `.sure-form--inline`, segmented `.sure-pills`,
  `.sure-pill__count`, and the clickable `.sure-money-bar` KPI strip.
- `sheet`: `.sure-form--grid` + `.sure-form__field--wide`, the full-canvas
  `.sure-sheet*` document anatomy (header/total/meta/grid/totals/footer),
  `.sure-drawer` right-side slide-over panel, and `.sure-num` decimal input
  alignment via `inputmode="decimal"`.
- Notifications now use `.sure-toast-container` / `.toast--clickable` classes
  instead of inline styles, keeping strict `style-src 'self'` CSP hosts clean.

### Contrast is measured, not promised

`index.test.ts` asserts, for **every** theme: body text, muted text and
links at **≥ 4.5:1** (WCAG AA) against both the page and card surfaces, and
borders at **≥ 3:1** (WCAG 1.4.11). The two vision themes go further:
**≥ 7:1 (AAA)** on all text pairs plus **≥ 112.5%** type. The vision pair
shares one palette and differs only in `--font-body`, so a reader compares
fonts, not colours.

### `positronic` theme

Usage identical to other themes:

```ts
import { positronic } from '@shing.wong/sure-ui'
const style = document.createElement('style')
style.textContent = positronic
document.head.appendChild(style)
```

Tokens: `--bg`, `--surface`, `--text`, `--muted`, `--border`, `--accent`, `--error`, `--success`, `--warn`, `--highlight` (all aliased to `--positronic-*` internals). Helper classes available out of the box:

| Class | Purpose |
|---|---|
| `.pp-wrap` | Centered max-width page container |
| `.pp-btn` / `.pp-btn--ghost` | Primary / outline buttons |
| `.pp-card` | Elevated surface card |
| `.pp-badge` / `--ok` / `--warn` / `--beta` | Status pill |
| `pre`, `code` | Monospace code blocks on the surface token |

### How it compares

| | sure-ui | Tailwind UI | shadcn/ui | Bootstrap |
|---|---|---|---|---|
| Generated code ready | ✅ `.sure-form`, `.sure-table`, etc. | ❌ Custom classes needed | ❌ Custom components | ❌ |
| Preset themes | ✅ 7 (incl. 2 AAA vision) | ✅ Unlimited (custom) | ⚠️ Single (copy-to-project) | ✅ 5 built-in |
| Theme injection | ✅ CSS string, runtime swap | ❌ Build-time only | ⚠️ CSS variables | ⚠️ SASS vars |
| Notification modes | ✅ inline, toast, statusBar, sidePanel | ❌ | ⚠️ Sonner (toast only) | ⚠️ Toast only |
| Bundle size | ~4 KB CSS + ~2 KB JS | ~300 KB CSS | ~40 KB per component | ~150 KB CSS + JS |
| Framework | Agnostic (CSS strings) | Tailwind | React | Agnostic |
| Peer dependencies | None | Tailwind | React | None |

## Footer

A page's last caption — who published it, what the rules are, what it was built
with. One line on a desktop, wrapping on a phone, drawn entirely from theme
tokens (`--border`, `--muted`, `--text`, `--accent`), and never printed:

```html
<footer class="sure-footer">
  <div class="sure-footer__inner">
    <p class="sure-footer__legal">© 2026 Example LLC. All rights reserved.</p>
    <ul class="sure-footer__links">
      <li><a class="sure-footer__link" href="/privacy.html">Privacy</a></li>
    </ul>
    <p class="sure-footer__credit">Powered by <a href="https://positronic-ai.us/sure/">sure-stack</a></p>
  </div>
</footer>
```

`sure-factor`'s `page-footer` component emits exactly this markup; the
`@media print { .sure-footer { display: none } }` rule lives in the block
because a printed agreement already has its own head and signature blocks and
a URL line under one would be noise.

## Printable documents

`document` and `figure` are the two blocks the document layer is built on. Both
ship in every theme, and all their colour comes from theme tokens, so the same
paper prints from a light or a dark theme.

On screen a sheet is drawn as the declared paper — size, margins as padding, a
gap and a shadow at each break. A sheet is a column flex container so header
furniture sits at the top and footer furniture pins to the bottom margin; each
furniture band is clipped to the layout's reserved height. In print the sheet
keeps the printable-box geometry so furniture still anchors at each page
bottom, while `@page` owns size and margins: a sheet breaks after itself,
sections keep together, and the head and foot stay with each sheet (the
renderer emits one of each — Chromium has no running elements). Absolutely
positioned body boxes emitted by `sure-document` carry `data-sure-positioned`
and are translated from the paper frame into the printable origin for print.
The watermark rotates by `--sure-watermark-angle`, sits behind the body, and
prints.

```html
<div class="sure-document">
  <section class="sure-document__sheet" style="--sure-sheet-w: 612pt; --sure-sheet-h: 792pt">
    <header class="sure-document__header">
      <span class="sure-document__zone">Ref</span>
      <span class="sure-document__zone sure-document__zone--center">Statement</span>
      <span class="sure-document__zone sure-document__zone--right">
        Page <span class="sure-document__page">1</span> of 4
      </span>
    </header>
    <div class="sure-document__watermark" aria-hidden="true"><span>Example Only</span></div>
    <div class="sure-document__section">…</div>
    <div class="sure-document__signature">…</div>
    <footer class="sure-document__footer">
      <span class="sure-document__zone">Issued <span class="sure-document__date">2031-04-15</span></span>
    </footer>
  </section>
</div>
```

The renderer sets `--sure-sheet-w/-h`, `--sure-sheet-scale` (preview only),
`--sure-sheet-margin` and the per-side
`--sure-sheet-margin-top/-right/-bottom/-left`, reserved furniture heights
`--sure-sheet-header-height/-footer-height`,
`--sure-watermark-angle/-opacity/-size` and `--sure-graphic-max-height` on the
sheet; defaults describe portrait letter. `--sure-sheet-scale` never reaches
the paper.

Figures are inline SVG built from data → scale → path: no canvas, no charting
dependency and no animation. Bars and lines carry a dash/pattern fallback so
they remain legible in grayscale. The data-table fallback stays for screen
readers, but print hides it so chart and table do not print back-to-back; a
layout opts back in with `sure-figure--show-data`.

## Menu badges

A count on a menu item says "there is a queue here" without shouting. Markup:

```html
<button class="sure-menu__item sure-menu__item--badged" aria-label="Review inbox (3 new)">
  <svg …></svg><span class="sure-menu__badge" aria-hidden="true">3</span>
</button>
```

The badge is `--accent` on `--on-accent`, sized in `rem` with tabular figures so
two- and three-digit counts do not shift the bar. The item steps up from
`--muted` to `--text` while badged. Nothing animates on purpose: a blinking
control reads as an alarm, and WCAG 2.2.2 requires anything that blinks for more
than five seconds to be pausable. The count belongs in the accessible name (the
badge itself is `aria-hidden`), so a screen reader hears "Review inbox, 3 new".

## Grouped forms and layout knobs

The `form` block lays a field out as label / control / message. A form whose
fields declare a group renders each group as a section, and the section can be
a grid — the theme owns the mechanism, the product sets the numbers:

| Custom property | Set on | Default | Meaning |
|---|---|---|---|
| `--sure-form-columns` | a section (or the form) | `1` | columns in the section |
| `--sure-form-field-span` | a field | `1` | columns one field occupies |
| `--sure-form-max-width` | the form | `480px` | width cap; `none` for a wide form |

```css
[data-group="coverage"] { --sure-form-columns: 3; }
[data-field="notes"]    { --sure-form-field-span: 3; }
.sure-form { --sure-form-max-width: none; }
```

Fields line up **vertically** because each one spans three subgrid rows —
label, control, message — so labels of different heights share a baseline and
controls share a line; and **horizontally** because they sit on the section's
column tracks. The message row is always rendered and height-reserved, and an
error replaces the help text rather than adding to it, so validation never
reflows the rows below. Browsers without subgrid fall back to bottom-aligned
rows; below `48rem` the section collapses to one column.

The pushed class vocabulary is unchanged: `sure-form__group` is declared in the
catalog's `form` component and no colour is set here, so themes keep owning the
palette.

## Native controls in dark themes

Every theme declares `color-scheme` (`light` for nord, forest and the vision
themes; `dark` for dracula, dark and positronic). Without it the browser draws
its own widgets — the date picker's calendar button, scrollbars, checkboxes —
from the *OS* palette, which is how a white-on-white calendar icon disappears in
a dark theme. A test asserts each theme's `color-scheme` matches its `--bg`
luminance, so a new dark theme cannot forget it.

## Theme switcher

`mountThemeSwitcher` renders a `<select>` that swaps a theme in at runtime and
remembers the choice — the control that goes with the theme strings.

```ts
import { mountThemeSwitcher } from '@shing.wong/sure-ui'

const switcher = mountThemeSwitcher({
  target: document.querySelector('#appbar'),  // omit for a fixed corner slot
  label: 'Theme',                            // '' renders the select alone
  defaultTheme: 'nord',
  storageKey: 'sure-ui-theme',               // localStorage key; persist: false to skip
  onChange: (theme) => console.log('now', theme),
})
```

It injects the theme as `<style id="sure-ui-theme">` and **disables the bundled
`theme.css` link while a non-default theme is active**, so two themes are never
layered over each other. Pass `persist: false` for a session-only choice, or
call `applyTheme('forest', 'nord')` to set one without a control. The switcher
styles itself from `--text`, `--border` and `--field`, so it changes with the
theme it is switching.

## Installation

```bash
npm install @shing.wong/sure-ui
```

Zero peer dependencies. Works with any framework (React, Vue, Svelte, vanilla JS).

## Themes

Seven preset themes matching sure-factor's BEM-style generated classes.

```ts
import { nord, forest, dracula, themes, applyTheme } from '@shing.wong/sure-ui'
import type { ThemeName } from '@shing.wong/sure-ui'

// Inject a theme at runtime:
const style = document.createElement('style')
style.textContent = nord
document.head.appendChild(style)

// Or swap themes dynamically (also what mountThemeSwitcher uses):
applyTheme('forest', 'nord')  // (theme, defaultTheme) — disables the default stylesheet

// Each theme is available individually or via the themes map:
console.log(themes.nord === nord)   // true
console.log(Object.keys(themes))    // ['nord', 'forest', 'dracula', 'dark', 'positronic', 'vision-system', 'vision-atkinson']
```

### Theme Palettes

| Theme | Background | Accent | Vibe | Best for |
|-------|-----------|--------|------|----------|
| **Nord** | Light cool (#eceff4) | Blue (#5e81ac) | Clean, professional | Dashboards, admin panels |
| **Forest** | Warm cream (#f4f1ea) | Green (#3d6b3c) | Earthy, organic | Content sites, SaaS |
| **Dracula** | Dark (#282a36) | Purple (#bd93f9) | Modern, dark mode | Developer tools, terminals |
| **Dark** | Neutral dark (`--dark-bg`) | `--dark-primary` (aliased to `--accent`) | Neutral dark with generic tokens | Apps that ship one dark palette |
| **Positronic** | Dark-first brand (#0d0f14) | Periwinkle (#7c9cff) | Brand palette + `pp-*` helpers | Positronic-branded surfaces |
| **Vision-system** | WCAG-AAA white | `--vsys9` | 125% Verdana-first type | Low-vision readers |
| **Vision-atkinson** | WCAG-AAA white | `--vatk9` | Atkinson Hyperlegible at 125% | Low-vision readers |

### Styled Components

Each theme provides CSS for these semantic class conventions (matching sure-factor output):

| Component | Class prefix | Elements |
|-----------|-------------|----------|
| Form | `.sure-form` | `__field`, `__label`, `input/select/textarea`, `__error`, `__help` |
| Modal | `.sure-modal__form` | `__field`, `__label`, `input/select/textarea`, `__error`, `__help` |
| Table | `.sure-table` | `__header`, `__cell`, `__error`, `__help` |
| CRUD | `.sure-crud` | `__field`, `__label`, `__error`, `__help` |
| Document | `.sure-document` | `__sheet`, `__header`, `__footer`, `__zone`, `__page`, `__date`, `__section`, `__signature`, `__graphic`, `__watermark` |
| Figure | `.sure-figure` | `__plot`, `__axis`, `__bar`, `__line`, `__legend` |
| Search | `.sure-search` | `__input`, `__label`, `__error`, `__help` |
| Buttons | `.btn-primary` | Accent background, hover, focus ring |
| Buttons | `.btn-secondary` | Ghost style with border |

Plus form states: `input:focus`, `[aria-invalid="true"]`, `input:disabled`. Document sheets and figures additionally consume the `--sure-font-*` stacks described under **Document typography** above; the matching print metrics are exported as `SURE_TYPOGRAPHY`.

## Notifications

Four notification modes in one consistent API. Levels: `error`, `success`, `info`.

```ts
import { showNotification, clearNotifications } from '@shing.wong/sure-ui'

// Inline — field-level error, appended to the field container
showNotification({ id: '1', message: 'Required', level: 'error', mode: 'inline', field: 'email' })

// Toast — top-right popup, auto-dismiss
showNotification({ id: '2', message: 'Saved!', level: 'success', mode: 'toast' })

// Status bar — top banner, auto-dismiss
showNotification({ id: '3', message: 'Server error', level: 'error', mode: 'statusBar' })

// Side panel — right-side error list, click to scroll to field
showNotification({ id: '4', message: 'Email is invalid', level: 'error', mode: 'sidePanel', field: 'email' })
```

### Notification API

```ts
showNotification({
  id: string                      // unique identifier
  message: string                 // display text
  level: 'error' | 'success' | 'info'
  mode: 'inline' | 'toast' | 'statusBar' | 'sidePanel'
  field?: string                  // scroll target (inline/toast/sidePanel)
  duration?: number               // auto-dismiss ms (default: 4000)
})

clearNotifications(mode?)         // remove all, or filter by mode
```

### Notification behavior

| Mode | Position | Auto-dismiss | Click action |
|------|----------|-------------|--------------|
| `inline` | Inside field container | No | — |
| `toast` | Top-right fixed | Yes (4s) | Scrolls to field |
| `statusBar` | Top of page (banner) | Yes (4s) | — |
| `sidePanel` | Right-side panel | No | Scrolls to field |

## Architecture

```
┌──────────────────────────────────────────────┐
│  sure-ui                                      │
│  ┌──────────────┐  ┌──────────────────────┐  │
│  │   Themes      │  │   Notifications      │  │
│  │  ┌──────────┐ │  │  ┌────────────────┐ │  │
│  │  │ Nord     │ │  │  │ inline         │ │  │
│  │  │ Forest   │ │  │  │ toast          │ │  │
│  │  │ Dracula  │ │  │  │ statusBar      │ │  │
│  │  └──────────┘ │  │  │ sidePanel      │ │  │
│  │  ~4 KB CSS    │  │  └────────────────┘ │  │
│  └──────────────┘  │  │ ~2 KB JS (runtime)│  │
│                   │  └────────────────────┘  │
│                   │                          │
│  Output: CSS       │  Output: DOM elements    │
│  strings           │  with BEM classes        │
└─────────┬──────────┴────────────┬─────────────┘
          │                       │
          │   sure-factor generated HTML
          ▼                       ▼
    <style>.sure-form…</style>   <div class="toast">
```

## Usage with sure-factor

sure-ui is designed to pair with [sure-factor](https://github.com/ShingWong/sure-factor). The generated code uses class conventions that sure-ui themes style out of the box.

```ts
import { introspectSchemaFromDdl, generateClientComponent } from '@shing.wong/sure-factor'
import { nord } from '@shing.wong/sure-ui'
import { showNotification } from '@shing.wong/sure-ui'

// Inject theme
const style = document.createElement('style')
style.textContent = nord
document.head.appendChild(style)

// Generate a framework-free form module (from sure-factor). It renders plain
// DOM with the .sure-form__* classes styled by the theme above.
const schema = introspectSchemaFromDdl(`CREATE TABLE patients (
  email VARCHAR(255) NOT NULL, full_name VARCHAR(100)
);`)
const { module, fields, cssClasses } = generateClientComponent(schema, {
  tier: 'production',
  component: 'form',
  exportName: 'PatientForm',
})

// Wire up notifications
document.querySelector('form')?.addEventListener('submit', async (e) => {
  e.preventDefault()
  try {
    await api.submit(formData)
    showNotification({ id: 'save', message: 'Saved!', level: 'success', mode: 'toast' })
  } catch (err) {
    showNotification({ id: 'err', message: err.message, level: 'error', mode: 'inline', field: 'email' })
  }
})
```

## Agent usage

AI coding assistants can use sure-ui to theme generated interfaces:

```ts
// Prompt: "Theme this sure-factor form with the Dracula theme"
import { dracula } from '@shing.wong/sure-ui'
const style = document.createElement('style')
style.textContent = dracula
document.head.appendChild(style)

// Prompt: "Add toast notifications on form submit"
import { showNotification } from '@shing.wong/sure-ui'

form.addEventListener('submit', async () => {
  showNotification({ id: 'ok', message: 'Success', level: 'success', mode: 'toast' })
})
```

### Markdown Rendering

Render LLM responses with `.sure-markdown` class. Supports tables, code blocks, lists, headings, blockquotes, and links — all themed via CSS variables.

```html
<div class="sure-markdown">
  <h2>Electron</h2>
  <p>An <strong>electron</strong> carries a <strong>negative charge</strong>.</p>
  <table>
    <tr><th>Feature</th><th>Value</th></tr>
    <tr><td>Charge</td><td>Negative (−)</td></tr>
  </table>
  <pre><code>const e = new Electron()</code></pre>
</div>
```

| Class | Purpose |
|-------|---------|
| `.sure-markdown` | Root container |
| `.sure-markdown h2, h3, h4` | Headings |
| `.sure-markdown table` | Tables with bordered cells |
| `.sure-markdown pre code` | Code blocks |
| `.sure-markdown ul li` | Lists |
| `.sure-markdown blockquote` | Blockquotes |
| `.sure-markdown a` | Links |

### Auth Forms

Login, register, and password-reset forms using `.sure-auth__*` CSS classes. Styled consistently across all seven themes:

```html
<form class="sure-auth__form">
  <div class="sure-auth__header">
    <h1>Sign In</h1>
  </div>
  <div class="sure-auth__field">
    <label class="sure-auth__label">Email</label>
    <input class="sure-auth__input" type="email">
  </div>
  <div class="sure-auth__field">
    <label class="sure-auth__label">Password</label>
    <input class="sure-auth__input" type="password">
  </div>
  <button class="sure-auth__btn">Sign In</button>
  <div class="sure-auth__divider">or continue with</div>
  <button class="sure-auth__btn--social">Sign in with Google</button>
  <div class="sure-auth__footer">
    <a href="#">Create an account</a>
  </div>
</form>
```

| Class | Purpose |
|-------|---------|
| `.sure-auth__form` | Form container |
| `.sure-auth__input` | Text/password/email input |
| `.sure-auth__input--error` | Input with validation error |
| `.sure-auth__btn` | Primary submit button |
| `.sure-auth__btn--social` | OAuth provider button |
| `.sure-auth__divider` | "or" separator with line |
| `.sure-auth__error` | Error message text |
| `.sure-auth__alert` | Info/success/error banner |

## Development

```bash
git clone git@github.com:ShingWong/sure-ui.git
cd sure-ui
npm install
npm run build
npm test                       # 13 tests
npm run lint                   # tsc --noEmit
npm run security:check         # keys / credentials / PII / internal paths
```

### Security gate

The shared [`sure-ci-gate`](https://github.com/ShingWong/sure-ci-gate) runs in
CI (`.github/workflows/ci-gate.yml`) with public structural rules plus a private
term list fetched at runtime; see its README for setup. Locally,
`scripts/security-check.mjs` scans **every tracked file** (src, docs,
experiments, workflows — not just what npm packs) in `prepublishOnly` and on
demand. It looks for private keys, cloud/provider tokens (AWS, GitHub, Slack,
Google, OpenAI/Anthropic, Stripe), JWTs, credentials in URLs, hardcoded
passwords, SSNs, Luhn-valid card numbers, non-example email addresses, private
IPs, internal filesystem paths, and committed `.env`/key files.

False positives are handled by an **allow-list**, never by loosening a pattern:

```js
// scripts/security-check.mjs
const ALLOW = [
  {
    file: 'README.md',
    label: 'Hardcoded password',
    match: 'password: <placeholder>',
    reason: 'Documented placeholder in a usage snippet',
  },
]
```

Entries are keyed by file + label + exact matched text and must carry a reason;
test/spec files are exempt from content patterns (they hold synthetic fixtures —
`src/security-check.test.ts` proves each pattern fires).
