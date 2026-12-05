<!-- SPDX-License-Identifier: MIT -->
# Handover — `sure-ui` invariant spec

> From: sure-master hub · To: `sure-ui` owner
> Project: `sure-ui` (this repository)
> Brain: `sure-ui` (profile `long_term`, embed `lexical`)
> Wave: 2 · Status: handover complete

## Mission

Write the invariant spec for the component/theme layer: what `compose()`
emits, which class names are public, how accessibility and contrast are
guaranteed, and how the opt-in families stay out of the default bundle.

## Brain-first

Requested with the project-scoped brain only:

```js
tools.positronic_info({ dir: "." })  // run from the sure-ui project root
tools.positronic_recall({ dir: ".", text: "compose layers BEM accessibility contrast themes opt-in" })
tools.positronic_query({ dir: ".", objects: true })
```

`positronic_info` reported the `sure-ui` brain (`uuid
4f8e47f7-e4d0-42f6-8124-0aa78dd3d7b5`, `long_term`, `lexical`; Engram and
lexical tiers `ok`, BGE `down`, Llama `missing`). `recall` and `query`
returned **0 results**. The spec was therefore written repo-first; the empty
brain is recorded in the spec header, not hidden.

## Research inputs

Read or sampled:

- `README.md` (themes, typography, mobile, contrast, notifications,
  markdown, class tables, security gate, compatibility language)
- `docs/design/components-at-compile-time.md` (layers, compose, opt-in,
  byte-identity, browser QA, migration)
- `docs/design/mail-components.md` (mail families, tokens, class contracts,
  four reference skins, measured fidelity)
- `docs/findings/2026-10-10-browser-qa-catches-on-accent-regression.md`
- `src/compose.ts`, `src/index.ts`, `src/components/shared.ts`,
  `src/components/mail.ts`, `src/styles/*.ts`,
  `src/generated/themes.ts`, `src/notifications.ts`,
  `src/theme-switcher.ts`
- `src/index.test.ts`, `src/mail.test.ts`, `src/settings.test.ts`,
  `src/document.test.ts`, `src/typography.test.ts`,
  `src/theme-switcher.test.ts`, `src/security-check.test.ts`
- `package.json`, `.github/workflows/ci.yml`, `.github/workflows/publish.yml`,
  `scripts/security-check.mjs`
- `experiments/browser-qa/INDEX.md` and the `0.2.0b-unification` report
- `experiments/mail-*` / `docs/fidelity` for the measured fidelity claims

Consumers considered: sure-mail, sure-factor, management console, plugin UI
(future).

## Required invariants and where they landed

| Handover requirement | Spec ID | Status |
|---|---|---|
| `compose()` pure/deterministic, byte-stable layers, `stripLayers` | `SURE-UI-001`, `SURE-UI-002` | tested |
| Default `components:'all'` excludes mail/settings | `SURE-UI-003` | hardened |
| BEM class names are a public, versioned contract | `SURE-UI-004`, `SURE-UI-011` | specified |
| Accessibility is structural (focus, roles/labels, keyboard, motion, non-colour) | `SURE-UI-005` | specified |
| Contrast is measured with thresholds and exceptions | `SURE-UI-006` | tested |
| Component CSS uses tokens, themes override only tokens | `SURE-UI-007`, `SURE-UI-013` | specified / tested |
| No framework/runtime dependency; no JS for static appearance | `SURE-UI-008` | specified |
| Mobile rules live in the mobile layer, no source-order tricks | `SURE-UI-009` | hardened |
| No consumer/domain classes; mail is opt-in and generic | `SURE-UI-010` | specified |
| Versioning/deprecation window | `SURE-UI-011` | specified |
| HTML-producing helpers escape untrusted text | `SURE-UI-012` | specified |

## Deliverables

1. `docs/INVARIANTS.md` — the invariant spec, using
   `sure-master/spec/templates/PART-SPEC.md` (purpose, non-goals, owned state,
   public contracts, invariants, bounds, failure, security, compatibility,
   test plan, OPEN items, changelog), plus the class inventory, contrast
   register, and current nonconformances.
2. `spec/invariants.yaml` — machine-readable entries with
   `id/title/statement/type/enforcement/evidence/status/failure`, the public
   class inventory, contrast register, nonconformance list, `open_items`, and
   changelog.
3. `docs/HANDOVER.md` — this handover plus “what I did”.

## Constraints honoured

- No commit, no push, no branch switch.
- No runtime dependency added; no source, CSS, test, or build change.
- No visual redesign.
- No contrast or accessibility claim without a test/measurement: measured
  numbers are quoted; unmeasured areas are called out.
- Examples use reserved/example domains; no secrets or PII.
- No `hardened` claim without passing automated evidence; the two `hardened`
  invariants have CI tests and pass.
- `.positronic/` was not touched or deleted; the pre-existing `.gitignore`
  modification (adding `.positronic/`) was left alone.

## What I did

1. Ran the project brain queries above; recorded the empty result.
2. Read the current implementation, tests, design docs, browser QA register,
   CI workflows, and package metadata.
3. Ran the baseline suite: **`npm test` → 7 files, 416 tests, all passing**
   (2026-11-30). This is the evidence behind every `tested`/`hardened` row.
4. Extracted the public class inventory from the shipped component CSS and
   cross-checked it against the family tests and README tables. Classified
   incidental/legacy selectors explicitly instead of silently blessing them.
5. Wrote 13 atomic invariants covering all 11 handover requirements (layers
   and determinism split into two rows; token completeness added as a
   supporting row). Marked 2 hardened, 4 tested, 7 specified.
6. Recorded the contrast register exactly as measured: 175/189 browser pairs
   ≥ 4.5:1 with 14 listed exceptions, and distinguished unit-gated pairs (CI)
   from the manual browser register (not CI, predates 0.3.8).
7. Listed the current nonconformances rather than hiding them: no
   `prefers-reduced-motion`, no notification live regions, clickable
   notification `div`s, literal `#fff` in sessions, literal black dialog
   overlay, no escaping/selector-injection test, no dependency assertion, no
   `@layer` fallback, no class/deprecation checker, no byte budget.
8. Created 15 OPEN items with owner, due milestone, and the invariant each
   blocks. No OPEN item is marked closed by prose.

## Key findings

- **The opt-in/default split is genuinely enforced.** The frozen 0.1.9
  fixture, the seven-theme absence checks, the `COMPONENTS` drift test, and
  the settings default test independently prove that mail/settings never ride
  along with `components:'all'`. This is the strongest part of the layer.
- **The layer model is enforced but browser support is not stated.** Layer
  order and `stripLayers` byte stability are tested; there is no fallback or
  support matrix for browsers without `@layer`, where the whole theme is
  ignored.
- **Contrast is measured, but not fully green.** The unit gates pass for the
  pairs they cover. The browser register still has 14 sub-AA pairs, all
  pre-existing, and the harness is manual and stale relative to 0.3.8. Mail
  and settings rendered pairs are unmeasured.
- **Accessibility is the largest spec-to-implementation gap.** Focus and ARIA
  hooks exist for mail and inputs, but reduced motion, live regions, keyboard
  access for clickable notifications, and role/label checks do not. CSS
  cannot close the markup half; consumers must.
- **The public class contract is real but not centrally gated.** Family tests
  cover mail, settings, document, figure, footer, and regions; there is no
  single canonical inventory test or deprecation checker, and the versioning
  policy was previously implicit.
- **Escaping is correct by construction today but untested.** Notification
  and switcher text uses `textContent`; no shipped `innerHTML`. The `field`
  argument is interpolated into a CSS selector, which is a separate
  robustness/injection risk.
- **No runtime dependency exists.** `package.json` has no
  `dependencies`/`peerDependencies`; devDependencies are build/test only. The
  core compose path imports only in-repo CSS/data modules. The absence is not
  yet asserted in CI.

## Public class inventory (summary)

Exact list: `spec/invariants.yaml → public_classes`; human-readable grouping:
`docs/INVARIANTS.md §4.1`.

- **Stable core:** `sure-form*`, `sure-modal__*`, `sure-table*`, `sure-crud*`,
  `sure-search*`, `btn-primary/secondary/icon`, `toast*`, `status-bar*`,
  `side-panel*`, `sure-auth__*`, `sure-dialog*`, `sure-markdown`,
  `sure-session-*`, `sure-menu*`, `sure-toolbar/filters/note/panel/help*`,
  `sure-toggle*`, `sure-row-actions`, `sure-nav__item*`, `visually-hidden`,
  `pp-*`, `sure-footer*`, `sure-document*`, `sure-figure*`.
- **Opt-in:** `sure-settings*`; `sure-mail-{list,row,thread,tree,compose,
  action,search}*`.
- **Helpers:** `sure-theme-switcher*`; `field-error` (emitted by inline
  notifications, not styled by sure-ui).
- **State/attribute hooks:** `is-selected`, `is-collapsed`, `is-dragging`,
  `is-drop-target`, `is-active`, `active`,
  `[aria-invalid="true"]`, `[aria-selected="true"]`,
  `[aria-pressed="true"]`, `[aria-current]`, `[hidden]`.
- **Incidental, not contract:** `message`, `msg-actions`, `msg-body`, `field`,
  `field-input`.

## Consumer assumptions

- sure-factor generates the documented BEM markup and declares the `sure_ui`
  families it uses; it may pass generator-only class names through `extra`,
  which lands inside the components layer.
- sure-mail composes the six `mail-*` families plus `settings`; its skins
  override only `--mail-*` / generic `:root` tokens, unlayered, and never
  rewrite component selectors.
- The management console pinned `^0.1.7`; after upgrading to layered CSS, its
  own unlayered `:root` copies will win over the theme, so duplicated tokens
  must be reviewed.
- Consumers supply roles, labels, keyboard handlers, and sanitized HTML.
  `.sure-markdown` styles HTML; it does not produce or sanitize it.
- Consumers linking a default `theme.css` rely on `mountThemeSwitcher`
  disabling it while a non-default theme is active.
- Consumers extracting only `:root` blocks rely on every theme knob living in
  `:root` as a variable.
- Browser baseline is modern-browser CSS: cascade layers, `color-mix()`,
  flex/grid; no fallback is shipped.

## Open questions

1. Should the 14 sub-AA pairs be fixed (especially session `#fff`) or
   formally accepted as palette-limited? Fixing is a visual change and needs
   operator sign-off.
2. Should notifications gain `role`/`aria-live`, keyboard-operable click
   targets, and reduced-motion behavior in 0.4.0?
3. Are `.message`, `.msg-actions`, `.msg-body` public legacy, to be
   namespaced, or removable?
4. What is the supported browser matrix, and is an unlayered fallback
   required before 1.0?
5. Should `field` remain a selector target, or should inline notifications
   accept an element reference to remove selector injection?
6. Should `field-error` be styled by sure-ui, and should the side-panel title
   be configurable/localized?
7. What byte budget should `compose()` output carry, and should mail/settings
   have their own budgets?
8. Is the 0.x versioning rule “breaking = minor bump” acceptable, or should
   the project jump to 1.0 before promising semver?
9. Should the root export re-export `visionSystem`/`visionAtkinson` by name
   for symmetry with `nord`/`forest`/`dracula`/`dark`/`positronic`, or is the
   `themes` map / `./themes` subpath the documented path?

## Exact files changed

Created:

- `docs/INVARIANTS.md`
- `docs/HANDOVER.md`
- `spec/invariants.yaml`

Untouched:

- all `src/`, `scripts/`, `.github/`, `package.json`, tests, fixtures, dist,
  fonts, experiments, docs/design, docs/fidelity, docs/findings
- `.positronic/` (ignored brain state)
- the pre-existing `.gitignore` modification (`.positronic/` entry)

No commit, no push, no dependency install, no build output change.

## Top 3 risks / gaps

1. **Accessibility is specified, not enforced.** No reduced-motion rule,
   no live regions/roles for notifications, clickable `div`s without keyboard
   access, and no automated role/label/keyboard checks. `SURE-UI-005` remains
   `specified`.
2. **Contrast is not fully green and the full-surface measurement is
   manual.** 14 sub-AA pairs remain; browser QA is stale relative to 0.3.8 and
   not in CI; mail/settings rendered pairs are unmeasured. `SURE-UI-006` is
   `tested` only for the unit-gated pairs.
3. **The public contract and deprecation policy are not centrally gated.**
   Family tests cover subsets; there is no canonical class-inventory test, no
   deprecation checker, and no browser-support/fallback statement for
   `@layer`. A rename or a non-layer browser can break consumers silently.

## Acceptance check

- Every `hardened` claim has passing evidence: `SURE-UI-003` and
  `SURE-UI-009` are backed by passing tests in the 416-test run and CI.
- The opt-in/default bundle rule has multiple tests (fixture byte identity,
  seven-theme absence, `COMPONENTS` drift, settings default).
- Public class names and deprecation rules are explicit (§4.1, §9,
  `SURE-UI-004`, `SURE-UI-011`), with the gating gaps recorded as OPEN items.

## 0.4.0 tabs addition (2026-12-05)

Added the generic opt-in `tabs` family and the zero-DOM `./tabs` controller:

- `compose({ theme, tabs: true })` (or `components: ['tabs']`) emits the
  `.sure-tabs*` contract once, after the base/shared runs. The frozen 0.1.9
  fixture and every default theme string are unchanged.
- `tabsMobile` joins `@layer sure.mobile` after the shared block; `tabsConsole`
  is emitted only for `console: true` + `tabs: true`.
- `createTabStore()` owns pinned ordering, dedupe, MRU activation, close
  vetoes, batch close, restore/serialize and optional persistence;
  `tablistKeyAction()` covers the ARIA key map.
- New gates: `src/tabs.test.ts` (19 tests) and
  `src/tabs-compose.test.ts` (32 tests); full `npm run verify` and
  `npm pack --dry-run` pass.
