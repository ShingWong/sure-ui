<!-- SPDX-License-Identifier: MIT -->
# sure-ui — invariant spec

> Status: specified (baseline 0.6.0; 2 hardened, 4 tested, 7 specified — see §5)
> Owner: sure-ui owner agent · Version: 0.6.0 · License: MIT
> Depends on: no runtime packages; its own generated theme data (`src/generated/themes.ts`)
> Consumers: sure-mail, sure-factor, management console, plugin UI (future)
> Brain: `sure-ui` (`positronic_* --dir <project>`). On 2026-11-30
> `positronic_info` was available but `positronic_recall` and
> `positronic_query` returned 0 results; this spec is therefore repo-first.

## 1. Purpose

`sure-ui` is the compile-time CSS and small DOM-helper layer shared by
sure-factor, sure-mail, the management console and future plugin UIs. Its job
is narrow and load-bearing: turn a theme name plus an explicit set of component
families into one deterministic CSS string, keep a stable BEM-style class
contract on top of that CSS, and expose a few opt-in helpers (notifications,
theme switcher) that never become prerequisites for static component
appearance. This spec defines what that layer may emit, which names are public,
how accessibility and contrast are proven, and what must never leak into the
default bundle.

## 2. Non-goals

- Not a UI framework, component runtime, virtual DOM, or CSS-in-JS runtime.
- Not a theme generator for arbitrary palettes; the shipped themes are data,
  and consumers override tokens, not component rules.
- Not a design system for one external product. No customer, organization,
  product-domain, or data-domain class names from a consumer may enter the
  published package; library-owned brand helpers such as `pp-*` are allowed
  only as documented public classes.
- Not an HTML sanitizer and not a markdown renderer. `.sure-markdown` is a CSS
  skin; producing safe HTML remains the consumer's responsibility.
- Not a WCAG certification. A contrast or accessibility claim is valid only
  for a pair/affordance that has a test or a measurement named in this spec.
- Not a build tool, CLI, or bundler plugin. `compose()` is a plain function.
- Not a skin. Mail-client looks (Gmail, Outlook, Mac Mail, Thunderbird) are
  consumer CSS that overrides tokens only.
- Not a fallback layer for browsers that do not understand CSS cascade layers;
  no such fallback exists today (see `OPEN-SURE-UI-008`).
- Not a replacement for correct markup. CSS can style `:focus-visible` and
  `[aria-*]`, but it cannot supply roles, labels, keyboard handlers, or live
  regions; those remain consumer obligations.

## 3. Owned state / forbidden state

| State | Owner | Notes |
|---|---|---|
| `src/generated/themes.ts` (`tokens`, `runs`) | this part | Generated source of truth. Do not hand-edit; edit shared blocks or regenerate with proof. |
| `src/components/shared.ts`, `src/components/mail.ts` | this part | Family CSS. Mail families are opt-in. |
| `src/styles/mobile.ts` | this part | Shared mobile block. Byte-frozen by the seven-theme identity test; edits require a versioned migration. |
| `src/styles/mail-mobile.ts`, `src/styles/mail-tokens.ts` | this part | Appended only when a mail family is selected. |
| `src/tabs.ts` | this part | Headless tab store and `tablistKeyAction`; zero DOM, zero runtime deps. |
| `src/dom.ts` | this part | Shared safe element factory (`h`/`el`); no HTML sink props or unsafe URL schemes. |
| `src/styles/tabs-mobile.ts`, `src/styles/tabs-console.ts` | this part | Tabs touch rules and console phosphor overrides; opt-in with the family. |
| `src/compose.ts` (`LAYER_DECL`, `stripLayers`, family selection) | this part | Public layer order and stripping contract. |
| `src/__fixtures__/themes-0.1.9.json` | this part | Frozen evidence, not a source of truth. Never regenerate casually. |
| `package.json` (`version`, `exports`, `files`, `sideEffects`) | this part | Release gate. `VERSION` is derived from `version`. |
| `dist/` | build | Generated output; never edit by hand. Not shipped as source. |
| Consumer CSS (unlayered) | consumer | Must win over every layered rule; the library must not fight it. |
| Consumer markup (roles, labels, keyboard, sanitized HTML) | consumer | The library styles it; it cannot enforce it. |
| `localStorage['sure-ui-theme']` | consumer page | Only the theme name is written, and only by the optional switcher. |
| `.positronic/` | project brain | Ignored, not shipped, never deleted by this part. |

Forbidden state: secrets, PII, analytics identifiers, network calls, cookies,
consumer-specific class names, and any runtime dependency in the core CSS path.

## 4. Public contracts

| Contract | Version | Shape | Consumers |
|---|---|---|---|
| `compose()` | 0.4.0 | `({ theme: string; components?: readonly ComponentName[] \| 'all'; mobile?: boolean; console?: boolean; tabs?: boolean; extra?: string }) => string` | All build-time consumers |
| `stripLayers()` | 0.3.8 | `(css: string) => string`; returns non-layer input unchanged, throws on malformed layer scaffolding | Tests, migration tooling |
| `LAYER_DECL` | 0.3.8 | `'@layer sure.tokens, sure.components, sure.mobile;'` | Build tooling |
| `COMPONENTS`, `MAIL_COMPONENTS`, `SHARED_OPT_IN` | 0.3.8 | Readonly name tuples | sure-factor registry, tests |
| `themes`, root named themes, `ThemeName` | 0.3.8 | Seven strings in the map; root re-exports `nord`, `forest`, `dracula`, `dark`, `positronic`; `./themes` also exports `visionSystem`/`visionAtkinson` by name | Runtime injection, switcher |
| `mobileLayer` | 0.3.8 | Shared mobile/touch CSS block | Tests, consumers composing manually |
| `VERSION` | 0.3.8 | String equal to `package.json.version` | Diagnostics |
| `SURE_TYPOGRAPHY`, `TypographyStyle`, `TypographyKind` | 0.3.8 | Five print styles with pt metrics | sure-document |
| `showNotification()`, `clearNotifications()` | 0.3.8 | Four modes; `message` is untrusted text | Generated apps |
| `mountThemeSwitcher()`, `applyTheme()` | 0.3.8 | Optional DOM control; native `<select>` | Apps that offer runtime theme choice |
| `createTabStore()`, `tablistKeyAction()`, `TabStore`, `TabPersistence` | 0.4.0 | Headless tab ordering/veto/persistence and the ARIA key helper; zero DOM and zero runtime deps | Consumers that need shared tab state |
| `h()`, `el()`, `applyProps()`, `appendChildren()`, `clear()`, `replaceChildren()` | 0.5.0 | Shared safe DOM element factory; text nodes, safe attributes, listeners, no HTML sinks | sure-mail, management console, generated controls |
| Package exports | 0.5.0 | `.`, `./compose`, `./themes`, `./tabs`, `./dom` | npm consumers |
| CSS class contract | 0.3.8 | See §4.1 | Generated markup, skins |

### 4.1 Public class contract

A class is public only if it appears in this section or in
`spec/invariants.yaml → public_classes`. Everything else in shipped CSS is
incidental and may change in any release. State is expressed with modifier
classes (`--unread`), state hooks (`.is-selected`), or ARIA attributes; the
class name and the state hook are both contract when listed.

**Core families**

- `form`: `sure-form`, `sure-form__title`, `__actions`, `__group`, `__field`,
  `__message`, `__label`, `__error`, `__help`.
- `modal`: `sure-modal__form`, `__field`, `__label`, `__error`, `__help`.
- `table`: `sure-table`, `__header`, `__cell`, `__error`, `__help`;
  state `tr.is-selected`.
- `crud`: `sure-crud`, `__field`, `__label`, `__error`, `__help`.
- `search`: `sure-search`, `__input`, `__error`, `__help`, `__label`.
- `buttons`: `btn-primary`, `btn-secondary`, `btn-icon`.
- `toast`: `toast`, `toast--error`, `toast--success`, `toast--info`.
- `status`: `status-bar`, `status-bar--error`, `--success`, `--info`.
- `sidepanel`: `side-panel`, `side-panel__title`, `side-panel__item`.
- `auth`: `sure-auth__form`, `__header`, `__field`, `__label`, `__input`,
  `__input--error`, `__error`, `__help`, `__btn`, `__btn--social`, `__divider`,
  `__footer`, `__alert`, `__alert--error`, `__alert--success`, `__alert--info`.
- `dialog`: `sure-dialog-overlay`, `sure-dialog`, `__header`, `__title`,
  `__close`, `__body`, `__resize`, `__resize--e`, `--n`, `--ne`, `--nw`, `--s`,
  `--se`, `--sw`, `--w`.
- `markdown`: `sure-markdown` plus its documented descendant element selectors
  (`h2/h3/h4`, `table`, `pre`, `code`, `ul li`, `blockquote`, `a`, `img`).
- `sessions`: `sure-session-list`, `sure-session-item`, `sure-session-title`,
  `sure-session-actions`; state `.active`.
- `menu`: `sure-menu`, `__item`, `__item--badged`, `__badge`, `__divider`;
  state `.active`.
- `regions`: `sure-toolbar`, `sure-filters`, `sure-note`, `sure-panel`,
  `sure-help`, `__title`, `__item`, `__summary`, `__details`, `__example`.
- `composites`: `sure-toggle-group`, `sure-toggle`, `sure-row-actions`,
  `sure-nav__item`, `sure-nav__item--active`, `visually-hidden`.
- `page` (positronic): `pp-wrap`, `pp-btn`, `pp-btn--ghost`, `pp-card`,
  `pp-badge`, `pp-badge--ok`, `pp-badge--warn`, `pp-badge--beta`.
- `footer`: `sure-footer`, `__inner`, `__legal`, `__links`, `__link`,
  `__credit`.
- `document`: `sure-document`, `__sheet`, `__header`, `__footer`, `__zone`,
  `__zone--center`, `__zone--right`, `__page`, `__date`, `__section`,
  `__section--break-before`, `__signature`, `__graphic`,
  `__graphic--monochrome`, `__watermark`, `__watermark--print`,
  `__watermark--screen`, `__header--no-rule`, `__header--no-print`,
  `__footer--no-rule`, `__footer--no-print`.
- `figure`: `sure-figure`, `sure-figure--show-data`, `__plot`, `__axis`,
  `__bar`, `__bar--alt`, `__line`, `__line--alt`, `__legend`.
- `settings` (opt-in): `sure-settings`, `__nav`, `__tab`, `__body`, `__panel`,
  `__list`, `__actions`, `__status`, `__result`; state `.active`; attribute
  `aria-selected="true"`.
- `tabs` (opt-in, 0.4.0): `sure-tabs`, `__bar`, `__strip`, `__actions`, `__add`,
  `__overflow`, `__panels`, `__panel`, `__sheet`; `sure-tab`, `__title`,
  `__dirty`, `__badge`, `__close`; state `[aria-selected="true"]`,
  `[data-pinned="true"]`, `[data-closable="false"]`, `[hidden]`. Emitted by
  `compose({ tabs: true })` or `components: ['tabs']`; the console overrides
  ship only when `console: true` and `tabs: true`.
- `num` (opt-in, 0.5.0): `sure-num` (`font-variant-numeric: tabular-nums;
  text-align: right`).
- `tree-table` (opt-in, 0.5.0): `sure-tree-table`, `__header`, `__cell`,
  `__row`, `__row--group`, `__row--total`, `__node`, `__toggle`, `__chevron`,
  `__label`, `__meta`, `__empty`; state `__row[hidden]`,
  `__row.is-selected` / `[aria-selected="true"]`, toggle
  `[aria-expanded="true"]`; indentation via `--sure-tree-indent`.
- `query-bar` (opt-in, 0.6.0): `sure-query-bar`, inline form layout, segmented `sure-pills`, and clickable `sure-money-bar` KPI tiles; notification container classes live here to keep CSP hosts free of inline styles.
- `sheet` (opt-in, 0.6.0): `sure-form--grid` + wide fields, `sure-sheet` document canvas anatomy, `sure-sheet__grid`, totals, footer and `sure-drawer` slide-over panel; all token-only across seven themes.
- `console` (opt-in mode, 0.3.9): `sure-console`, `__toolbar`, `__status`,
  `__actions`, `__action`, `__viewport`, `__transcript`; `sure-pane-grid`
  layouts `[data-layout="1x1"|"2x1"|"2x2"]`; `sure-pane` with
  `[data-active="true"]`; attributes `[data-phosphor]` (`theme`, `amber`,
  `green`, `white`) and `[data-scanlines="true"]`. Emitted only by
  `compose({ console: true })`; the default output and the frozen 0.1.9
  fixture are unchanged (`src/index.test.ts`, "crt console" suite).
- Theme switcher (emitted by `mountThemeSwitcher`): `sure-theme-switcher`,
  `sure-theme-switcher__label`, `sure-theme-switcher__select`.

**Opt-in mail families**

- `mail-list`: `sure-mail-list`, `--comfortable`, `--compact`, `--stacked`,
  `sure-mail-row`, `--unread`, `--flagged`, `--has-attachment`, `--selected`,
  `__check`, `__flag`, `__sender`, `__main`, `__subject`, `__preview`,
  `__attachments`, `__time`, `__actions`.
- `mail-thread`: `sure-mail-thread`, `__header`, `__title`, `__meta`, `__from`,
  `__date`, `__body`, `__quote-toggle`, `__quote`, `__attachments`,
  `__attachment`; state `__quote.is-collapsed`.
- `mail-folder-tree`: `sure-mail-tree`, `__item`, `__twisty`, `__icon`,
  `__label`, `__count`, `__drag`; state `__item.is-selected`,
  `.is-dragging`, `.is-drop-target`; attribute `[aria-current]`.
- `mail-compose`: `sure-mail-compose`, `__address`, `__label`, `__chips`,
  `__chip`, `__chip-remove`, `__input`, `__subject`, `__toolbar`, `__tool`,
  `__tool-divider`, `__body`, `__footer`, `__status`, `__actions`.
- `mail-action-bar`: `sure-mail-action-bar`, `sure-mail-action`,
  `--archive`, `--junk`, `--delete`, `--move`, `--flag`, `--snooze`,
  `--flagged`.
- `mail-search`: `sure-mail-search`, `__input`, `__filters`, `__chip`;
  state `__chip.is-active`; attribute `[aria-pressed]`.

**Shared state and attribute hooks**

- State classes: `is-selected`, `is-collapsed`, `is-dragging`,
  `is-drop-target`, `is-active`, `active`.
- Attributes: `[aria-invalid="true"]`, `[aria-selected="true"]`,
  `[aria-pressed="true"]`, `[aria-current]`, `[hidden]`.
- DOM ids owned by helpers: `#sure-ui-theme` (injected stylesheet) and
  `#sure-theme-switcher` (select + label target).
- Helper-emitted, consumer-styled: `field-error` (inline notification). It is
  not defined in shipped CSS; consumers must style it if they use inline mode.
- Incidental, **not** public: `message`, `msg-actions`, `msg-body` (legacy
  non-namespaced selectors styled for compatibility), `field`, `field-input`
  (queried or documented only, not defined).

### 4.2 Error taxonomy and versioning

Stable error codes are specified but not yet implemented; current failures are
prose `Error` messages whose prefixes are the de-facto contract.

| Code | Trigger | Current behaviour |
|---|---|---|
| `E_THEME` | `compose()` gets an unknown theme | Throws `unknown theme "<name>" — valid themes: …`; no CSS returned |
| `E_COMPONENT` | `compose()` gets an unknown component name | Throws `unknown component "<name>" — valid components: …`; no CSS returned |
| `E_LAYER` | `stripLayers()` sees unbalanced braces or trailing content | Throws `stripLayers: …`; no partial string returned |
| `E_NOTIFICATION_MODE` | `showNotification()` gets an unknown mode | Throws `Unknown notification mode: <mode>` |
| `W_CONTRAST` | A measured pair falls below its threshold | Unit test fails; browser QA records a flag (manual) |
| `W_A11Y` | A required structural affordance is missing | Review/spec violation; no runtime error |
| `W_DEPRECATION` | A public name is removed without the window | Release-process violation; no runtime error |

Versioning rules are invariant `SURE-UI-011`.

## 5. Invariants

| ID | Statement | Type | Enforcement | Evidence | Status |
|---|---|---|---|---|---|
| `SURE-UI-001` | `compose()` is a pure function of its arguments and returns the same CSS for the same inputs; it throws before emitting any CSS on an unknown theme or component. | compatibility | vitest + CI | `src/index.test.ts` (compose suite), `src/compose.ts`, `.github/workflows/ci.yml` | tested |
| `SURE-UI-002` | Every non-empty output starts with `@layer sure.tokens, sure.components, sure.mobile;` and emits those three blocks in that order; `stripLayers` removes the declaration, wrapper braces/newlines, and inter-block separator newlines, preserves inner bytes, returns non-layer input unchanged, and throws on malformed layer input; `mobile:false` omits only the mobile block. | compatibility | vitest + CI | `src/index.test.ts` (layers, mobile, extra), `src/compose.ts`, `src/mail.test.ts` | tested |
| `SURE-UI-003` | The default `components: 'all'` path never emits any `mail-*` rule, `--mail-*` token, mail touch rule, `.sure-settings*` class, or `.sure-tabs*` class; opt-in families appear only when explicitly named. Selecting one mail family emits that family's component rules plus the whole shared `--mail-*` vocabulary and `mailMobile` touch block, but not the other five families' component rules. | compatibility | vitest + CI | `src/mail.test.ts`, `src/settings.test.ts`, `src/tabs-compose.test.ts`, `src/index.test.ts` (COMPONENTS drift), frozen fixture | hardened |
| `SURE-UI-004` | Public class names are a versioned contract: a listed class may not be renamed or removed except as a breaking change; unlisted selectors are incidental and may change at any time. | compatibility | partial vitest + review | class-contract tests in `src/mail.test.ts`, `src/settings.test.ts`, `src/document.test.ts`, `src/index.test.ts`; inventory §4.1 | specified |
| `SURE-UI-005` | Accessibility is structural: every interactive element has a visible focus treatment; state is exposed through native/ARIA hooks plus a non-colour cue; motion honours `prefers-reduced-motion: reduce`; controls are keyboard operable; dynamic notifications are announced. | safety | partial vitest + browser QA + review | `src/mail.test.ts` (focus/aria), `src/index.test.ts` (aria-invalid), `experiments/browser-qa` interactions; gaps in §5.2 | specified |
| `SURE-UI-006` | Contrast is measured, not promised: gated text pairs are ≥ 4.5:1, gated non-text/borders ≥ 3:1, vision-theme text gates ≥ 7:1, translucent tints are composited before measurement, and any exception is listed in the register with its measured ratio. | safety | vitest (CI) + manual browser QA | `src/index.test.ts` (contrast suites), `experiments/browser-qa/runs/0.2.0b-unification/report.md`, register §5.1 | tested |
| `SURE-UI-007` | Shipped component CSS uses tokens/aliases for semantic colour, not literal palette values; themes may override only tokens. | compatibility | partial vitest + review | token-only tests for regions/footer/document/figure/mail; violations in §5.2 | specified |
| `SURE-UI-008` | The core CSS path has zero runtime/peer dependencies and no framework, DOM, network, or Node-builtin import; static component appearance requires no JavaScript. Optional helpers may use the DOM but must not be imported by the CSS path. | safety | review + package.json | `package.json` (no `dependencies`/`peerDependencies`), `src/compose.ts` imports, `dist/` | specified |
| `SURE-UI-009` | All narrow-screen and touch rules live in `@layer sure.mobile` (shared `mobileLayer` plus opt-in `mailMobile`/`tabsMobile`/`consoleMobile`); the shared block is byte-identical in all seven themes, contains no `!important` and no colour declarations, and `mobile:false` removes it. | compatibility | vitest + CI | `src/index.test.ts` (mobile identity, console opt-in), `src/mail.test.ts` (mail mobile), `src/tabs-compose.test.ts` (tabs mobile), `src/styles/mobile.ts`, `src/styles/mail-mobile.ts`, `src/styles/tabs-mobile.ts`, `src/styles/console.ts` | hardened |
| `SURE-UI-010` | Published output contains no class names specific to an external consumer, organization, product domain, or data domain; library-owned brand helpers (`pp-*`) are allowed only as documented public classes. Opt-in mail families are generic and must not name a mail client or a consumer DOM. | compatibility | review + release checklist | `package.json` `files` (dist/fonts only), source scan; no automated denylist | specified |
| `SURE-UI-011` | Removing or renaming a public class, family, export, or theme is breaking: it needs the version rule for the current major line, a deprecation notice for at least one minor release (≥ 30 days), a migration note, and a test that the old name still works until removal. | compatibility | release process + review | `package.json` 0.4.0, `VERSION` test; no deprecation checker | specified |
| `SURE-UI-012` | Every helper that writes untrusted text into the DOM uses `textContent`, safe attributes, or an escaping function; it never assigns untrusted text to HTML sinks (`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`) or a `javascript:`/`data:` URL. | security | review + (missing) test | `src/notifications.ts`, `src/theme-switcher.ts`; no test; gaps in §5.2 | specified |
| `SURE-UI-013` | Every `var(--token)` used by library-emitted output (excluding consumer `extra`) is declared in the same output and inside a selector; a theme may add tokens but may not reference an undeclared one. | compatibility | vitest + CI | `src/index.test.ts` (no undefined variable), `src/mail.test.ts` (mail tokens), `src/typography.test.ts` | tested |

Invariant rules: one atomic claim per row; bounds are quantified where a bound
exists; negative cases are explicit; `hardened` requires passing automated
evidence in CI; a manual browser run is evidence of method, not a CI gate.
Several rows are deliberately composed from the handover's multi-part
requirements (notably 005, 006, 009, 011, and 012); each clause is separately
testable, and the row takes the status of its weakest clause. A composed row is
`hardened` only when every clause has evidence.

### 5.1 Contrast register

Thresholds: WCAG AA normal text **4.5:1**, non-text/borders **3:1**; the two
vision themes additionally gate body/muted/link text at **7:1 (AAA)**. Gates
are inclusive: 4.49:1 fails the text gate. A new unlisted sub-threshold pair
fails the browser verdict and blocks release; it is never silently accepted. The
vision gate is not a claim that every vision-theme pair reaches 7:1: the
browser register records `vision-system/form-error` and
`vision-atkinson/form-error` at **6.54:1**, which passes AA but not AAA.

Gated by `npm test` in CI:

- body, muted, links on page/card (≥ 4.5), border on page/card (≥ 3) — all seven
  themes;
- `.btn-primary` ink on background (≥ 4.5) — all seven;
- `--on-accent` on `--accent` (≥ 4.5) — all seven;
- status inks and `sure-auth__alert--*` text on their 10 % tint, composited
  over `--bg` (≥ 4.5) — all seven;
- vision body/muted/link (≥ 7), vision border (≥ 3), vision `--font-size`
  (≥ 112.5 %) and `--line-height` (≥ 1.6).

Measured by the browser QA harness (2026-10-10, `0.2.0b-unification`, sha
`ae02230`-dirty): **175/189 pairs ≥ 4.5:1**, 21/21 interaction checks,
7/7 mobile checks, 0 failures. This run predates 0.3.8 (settings landed later);
it is the current *register*, not a fresh full-surface measurement.

Known sub-AA pairs (honest exceptions; do not present these as passing):

| Theme / pair | Ratio | Note |
|---|---:|---|
| `nord/form-error` | 3.55 | pre-existing |
| `nord/toast-error` | 4.09 | known |
| `nord/status-error` | 4.09 | pre-existing 3.55 |
| `nord/sidepanel-item` | 4.09 | known |
| `forest/toast-success` | 3.93 | known |
| `forest/status-success` | 3.93 | pre-existing 3.48 |
| `dracula/session-active` | 2.41 | pre-existing |
| `dracula/session-title` | 2.41 | pre-existing |
| `dracula/link` | 1.52 | pre-existing |
| `dark/session-active` | 1.25 | pre-existing |
| `dark/session-title` | 1.25 | pre-existing |
| `dark/link` | 1.82 | pre-existing |
| `positronic/session-active` | 2.61 | pre-existing |
| `positronic/session-title` | 2.61 | pre-existing |

The `session-*` failures trace directly to the literal `#fff` in
`.sure-session-item.active` (`SURE-UI-007` violation). `link` failures trace to
theme `--accent` values used as link colour. Mail and settings families were
not in this browser register; their colour is token-derived but their rendered
pairs are unmeasured.

### 5.2 Current nonconformances and evidence gaps

| ID | Gap | Blocks |
|---|---|---|
| `A11Y-1` | No `prefers-reduced-motion` rule; `.toast` runs `slideIn 0.2s` and several transitions. | `SURE-UI-005` hardened |
| `A11Y-2` | Notifications have no `role`/`aria-live`; `.side-panel__item` and toast click targets are `div`s without `tabindex`/keyboard handling. | `SURE-UI-005` hardened |
| `A11Y-3` | No automated keyboard, role, label, or non-colour-cue test; CSS cannot enforce markup. | `SURE-UI-005` hardened |
| `TOKEN-1` | `.sure-session-item.active` and its action buttons use literal `#fff` for ink. | `SURE-UI-007` hardened |
| `TOKEN-2` | `.sure-dialog-overlay` uses `rgba(0,0,0,0.5)` as a surface. | `SURE-UI-007` hardened |
| `TOKEN-3` | Black-alpha `box-shadow` values in sidepanel, toast, auth, dialog. Shadow-only exception; no shadow token exists. | `SURE-UI-007` hardened |
| `CONTRAST-1` | The 14 pairs in §5.1 remain below AA. | `SURE-UI-006` hardened |
| `CONTRAST-2` | Browser QA is manual, not in CI; mail/settings are unmeasured. | `SURE-UI-006` hardened |
| `CLASS-1` | No single canonical class-contract test or deprecation checker; family tests cover subsets. | `SURE-UI-004`, `SURE-UI-011` |
| `EXPORT-1` | Root export re-exports only five named themes; `visionSystem`/`visionAtkinson` are available via the `themes` map and the `./themes` subpath, but not as root named exports. | `SURE-UI-004`, `SURE-UI-011` |
| `ESCAPE-1` | No escaping test; `showNotification` interpolates `field` into a CSS selector (`[name="…"], #…`) without escaping. | `SURE-UI-012` |
| `DEPS-1` | No automated assertion that `dependencies`/`peerDependencies` stay empty. | `SURE-UI-008` |
| `BROWSER-1` | No support matrix or fallback for browsers without `@layer`; the whole theme is ignored there. | `SURE-UI-002`, `SURE-UI-009` |
| `BOUND-1` | No byte budget gate; measured reference only. | `SURE-UI-001` hardened |

## 6. Bounds and concurrency

- **Time/size:** `compose()` is synchronous and linear in the emitted bytes.
  Measured references: a full theme ~20.6 KB raw / ~4.6 KB gzip; a form-only
  nord compose 4,430 B (0.2.0a design measurement); layer scaffolding adds
  ~129 B. No hard byte budget is enforced today (`OPEN-SURE-UI-009`).
- **Recursion/depth:** `stripLayers()` walks braces once, O(n), and throws on
  unbalanced layer-shaped input (non-layer input passes through). There is no
  nesting-depth cap; hostile `extra` CSS can produce arbitrary nesting.
- **Reentrancy:** `compose()`, `stripLayers()`, theme strings and
  `SURE_TYPOGRAPHY` are pure/reentrant. Parallel build-time calls are safe.
- **Global state:** `src/notifications.ts` keeps module-level singletons
  (`toastContainer`, `statusBarEl`, `sidePanelEl`, `toastTimer`) and one timer;
  it assumes a single document and main-thread calls. `src/theme-switcher.ts`
  writes `document` and `localStorage`; it is not SSR-safe and assumes one
  mounted switcher per storage key.
- **Ordering:** layer order is fixed (`tokens` < `components` < `mobile`);
  family order follows the generated runs, with shared slices position-matched
  and mail families appended at the end of the components layer. Same-
  specificity ties therefore resolve deterministically. Consumer CSS is
  unlayered and always wins.
- **Extra CSS:** `extra` is trusted build input appended inside the components
  layer. It is not parsed or brace-validated; a consumer can corrupt the layer
  block with unbalanced braces (`OPEN-SURE-UI-011`).

## 7. Failure and degradation

| Condition | Behaviour | Invariant impact |
|---|---|---|
| Unknown theme | Throw `E_THEME`; no CSS returned. | none |
| Unknown component | Throw `E_COMPONENT`; no CSS returned. | none |
| Non-layer input to `stripLayers` | Returned unchanged (legacy/non-layer pass-through). | none |
| Malformed layered input to `stripLayers` | Throw `E_LAYER`; no partial string. | none |
| Undeclared `var()` | CSS declaration is ignored by the browser; the build test fails first. | `SURE-UI-013` |
| Browser without `@layer` | The entire layered theme is ignored; page is unstyled. No fallback. | `SURE-UI-002`/`009` compatibility risk |
| Browser without `color-mix()` | The ring shadow is dropped; border/focus colour remains. Buttons still get the UA focus ring because they do not set `outline:none`. | partial |
| Browser without subgrid | Forms fall back to bottom-aligned rows (`@supports not`). | graceful |
| `showNotification` field not found | Silent no-op for inline; no notification, no error. | caller must handle |
| `showNotification` called without `document` | Throws a `ReferenceError` at call time. | helper, not CSS path |
| `localStorage` unavailable/throwing | `mountThemeSwitcher` throws on read/write; no catch. | helper robustness gap |
| New sub-AA pair | CI fails only for a gated pair; browser QA records a flag. Known exceptions stay listed. | `SURE-UI-006` |
| Missing a11y affordance | No runtime error; spec violation caught by review/browser QA only. | `SURE-UI-005` |
| Deprecated name removed | No runtime warning; release-process violation. | `SURE-UI-011` |

No silent fallback may violate an invariant. A missing token, a missing class,
or a missing accessibility affordance is a defect, not a degraded mode.

## 8. Security, privacy, data classes, licensing

- **Network/telemetry:** none. No analytics, cookies, beacons, remote fonts, or
  runtime fetch. `@font-face` for vision-atkinson points at the consumer-served
  `/fonts/` path; the files are vendored, not fetched by the library.
- **Data classes:** theme preference (non-sensitive) in `localStorage`; transient
  notification text in the DOM; no persistence of notification content. Callers
  must not put secrets/PII in notification text or theme names.
- **DOM writing:** notification messages, labels, and option text use
  `textContent`; theme CSS is assigned to `style.textContent`. No `innerHTML` in
  shipped source. The `field` argument is interpolated into a CSS selector and
  is a selector-injection/robustness risk, not an HTML-injection path
  (`OPEN-SURE-UI-007`).
- **CSP:** the switcher injects a `<style>` element; strict CSP without
  `style-src` allowance may block it. Consumers can instead ship `compose()`
  output as a static file. Documented as a consumer assumption.
- **Secrets/PII:** the repository security gate (`scripts/security-check.mjs`)
  scans every tracked file for keys, credentials, PII, internal paths, and
  committed env/key files; it runs in CI and `prepublishOnly`.
- **Licensing:** MIT for the package. Atkinson Hyperlegible is OFL; the license
  text is vendored under `fonts/OFL-Atkinson-Hyperlegible.txt`. No runtime
  third-party dependency; devDependencies are build/test only.

## 9. Compatibility and migration

- **Current line:** `0.4.0`. Package exports `.`, `./compose`, `./themes`, `./tabs`.
  `sideEffects: false`; `files` ships `dist` and `fonts` only (tests excluded).
- **Semver policy (proposed, `SURE-UI-011`):** while `0.x`, a breaking removal
  bumps the minor (`0.y`) and requires the deprecation window; from `1.0`,
  breaking removals bump the major. Additions are minor; token-value changes
  are patch only if all contrast gates still pass.
- **From 0.1.9:** 0.2.0 added the three cascade layers (~129 B) but
  `stripLayers(compose({ theme }))` is byte-identical to the frozen 0.1.9
  fixture. Consumers that pinned 0.1.x and copied `:root` blocks should expect
  their unlayered copies to win over the layered theme after upgrade; review
  duplicated tokens (management console note).
- **Mail/settings/tabs:** opt-in and additive; default output is unchanged.
  Consumers must declare the families in `compose()` and may override only
  `--mail-*` tokens (unlayered) for a skin. Tabs also expose the zero-DOM
  `createTabStore` controller from `./tabs`.
- **Browser baseline:** the shipped CSS assumes cascade layers, `color-mix()`,
  flex/grid, and `@supports`; exact support matrix is not tested or published
  (`OPEN-SURE-UI-008`). There is no unlayered fallback.
- **Module format:** ESM only (`"type": "module"`), Node >= 20 for build/test.
  `VERSION` uses a top-level JSON import with import attributes; bundlers that
  do not support import attributes may need a shim (`OPEN-SURE-UI-015`).
- **Rollback:** pin the previous version and re-run the class/contrast tests;
  no data migration is involved (localStorage holds only a theme name).

## 10. Test plan

| Layer | What it proves | Where | Required for `hardened`? |
|---|---|---|---|
| Unit (vitest) | Compose assembly, layer order/stripping, opt-in exclusion, token completeness, contrast gates, mobile identity, class presence, typography, helpers | `src/*.test.ts`; `npm test` | yes |
| Negative/unit | Unknown theme/component, malformed layer input, missing tokens | `src/index.test.ts`, `src/mail.test.ts` | yes |
| Property/fuzz | Repeated-call determinism, option permutations, `stripLayers` brace fuzz, `extra` braces | **missing** | yes, before claiming determinism hardened |
| Browser (Playwright) | Computed contrast, hover/focus, 375 px mobile, subset leakage | `experiments/browser-qa/` (manual) | yes for full-surface contrast/a11y; not in CI today |
| Adversarial/security | Untrusted notification text, selector injection, `localStorage`/`document` absence, dependency-free package | **partial/missing** | yes for `SURE-UI-012`/`008` hardened |
| Performance/size | Byte budget per theme/family | measured only; no gate | yes before a size invariant is claimed |

Baseline run: `npm test` on 2026-11-30 — **7 files, 416 tests, all passing**.
CI `.github/workflows/ci.yml` runs security scan, lint, build, test on Node 20.
The browser harness is not wired into CI; its last register is 2026-10-10.


## 11. OPEN items

| ID | Question | Owner | Due |
|---|---|---|---|
| `OPEN-SURE-UI-001` | Add a determinism/property test (repeated calls, option permutations, `stripLayers` brace fuzz). | sure-ui owner | 0.4.0 |
| `OPEN-SURE-UI-002` | Re-run browser QA at 0.3.8 and wire it (or a release gate) into CI; add mail/settings pairs. | sure-ui owner | before next release |
| `OPEN-SURE-UI-003` | Decide and fix the 14 sub-AA pairs: `session-*` (literal `#fff`), dark/dracula links, nord/forest status/toast. | operator + sure-ui owner | 0.4.0 |
| `OPEN-SURE-UI-004` | Add `prefers-reduced-motion`, notification live regions/roles, and keyboard access for clickable notification items. | sure-ui owner | 0.4.0 |
| `OPEN-SURE-UI-005` | Publish the canonical class inventory as a test and add a deprecation checker. | sure-ui owner | 0.4.0 |
| `OPEN-SURE-UI-006` | Decide whether `.message`/`.msg-actions`/`.msg-body` are public legacy, namespaced, or removed. | operator | 0.4.0 |
| `OPEN-SURE-UI-007` | Add escaping tests and stop interpolating `field` into a CSS selector; handle missing `document`/`localStorage`. | sure-ui owner | 0.4.0 |
| `OPEN-SURE-UI-008` | Declare a browser support matrix and either a no-`@layer` fallback or an explicit non-support statement. | operator | before 1.0 |
| `OPEN-SURE-UI-009` | Adopt a byte budget and a CI assertion that `dependencies`/`peerDependencies` stay empty. | sure-ui owner | 0.4.0 |
| `OPEN-SURE-UI-010` | Remove literal `#fff`/black surface values or add tokens; keep shadow-alpha exception explicit. | sure-ui owner | 0.4.0 |
| `OPEN-SURE-UI-011` | Validate `extra` braces or document it as trusted-only with a guard. | sure-ui owner | 0.4.0 |
| `OPEN-SURE-UI-012` | Add contrast/fidelity checks for mail and settings families (beyond token-level neutrality). | sure-ui owner | 0.4.0 |
| `OPEN-SURE-UI-013` | Write the management-console upgrade note for layered CSS and duplicated `:root` tokens. | sure-ui owner | before upgrade |
| `OPEN-SURE-UI-014` | Decide whether `field-error` should be styled in the library and whether the side-panel title should be configurable/localized. | operator | 0.5.0 |
| `OPEN-SURE-UI-015` | Verify the top-level JSON import (`VERSION`) across supported bundlers; document or replace it. | sure-ui owner | 0.4.0 |
| `OPEN-SURE-UI-016` | Decide whether to re-export `visionSystem`/`visionAtkinson` from the package root for symmetry, or document the `themes` map / `./themes` subpath as the only path. | operator | 0.4.0 |

## 12. Change log

| Date | Change | Version |
|---|---|---|
| 2026-11-30 | Initial watertight invariant spec: compose/layers, opt-in families, public classes, a11y/contrast registers, tokens, dependency/mobile/versioning/escaping rules, gaps and OPEN items. | 0.3.8 |
| 2026-12-01 | Add the opt-in CRT console mode: `compose({ console: true })`, `consoleLayer`/`consoleMobile`/`PHOSPHOR`, AAA phosphor contrast gates, pane grids, scanlines and light print. Default output stays fixture-identical. | 0.3.9 |
| 2026-12-15 | Add the shared safe DOM element factory (`h`/`el`, `./dom`) with HTML-sink refusals and tests; add opt-in `num` and `tree-table` token-only families across all seven themes. Default output stays fixture-identical. | 0.5.0 |
| 2026-12-18 | Add opt-in `query-bar` and `sheet` families (inline/grid forms, pills, money bar, QBO sheet, drawer) across all seven themes; replace notification inline styles with static classes. Default compose output stays fixture-identical. | 0.6.0 |
