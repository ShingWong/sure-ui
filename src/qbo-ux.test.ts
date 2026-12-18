// SPDX-License-Identifier: MIT
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { compose, stripLayers, SHARED_OPT_IN, themes } from './index.js'

const fixture = JSON.parse(
  readFileSync(join(process.cwd(), 'src/__fixtures__/themes-0.1.9.json'), 'utf8'),
) as Record<string, string>

const QUERY_CLASSES = [
  '.sure-query-bar',
  '.sure-form--inline',
  '.sure-pills',
  '.sure-pill',
  '.sure-pill__count',
  '.sure-money-bar',
  '.sure-money-bar__tile',
  '.sure-money-bar__value',
  '.sure-money-bar__label',
]
const SHEET_CLASSES = [
  '.sure-form--grid',
  '.sure-form__field--wide',
  '.sure-sheet',
  '.sure-sheet__header',
  '.sure-sheet__meta',
  '.sure-sheet__grid',
  '.sure-sheet__totals',
  '.sure-sheet__footer',
  '.sure-drawer',
]

describe('QuickBooks-UX opt-in families (0.6.0)', () => {
  it('registers query-bar and sheet as shared opt-in families', () => {
    expect(SHARED_OPT_IN).toContain('query-bar')
    expect(SHARED_OPT_IN).toContain('sheet')
  })

  it('keeps compose({ theme }) byte-identical to the frozen 0.1.9 snapshot', () => {
    for (const name of Object.keys(themes)) {
      expect(stripLayers(compose({ theme: name })), `${name} drifted from fixture`).toBe(fixture[name])
    }
  })

  it('composes form + query-bar + sheet inside sure.components with token-only colours', () => {
    const css = compose({ theme: 'nord', components: ['form', 'query-bar', 'sheet'] })
    const start = css.indexOf('@layer sure.components {')
    const end = css.indexOf('@layer sure.mobile {')
    expect(start).toBeGreaterThan(-1)
    expect(end).toBeGreaterThan(start)
    const components = css.slice(start, end)
    for (const selector of [...QUERY_CLASSES, ...SHEET_CLASSES]) {
      expect(components, `missing ${selector}`).toContain(selector)
    }
    expect(components).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(components).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/)
  })

  it('keeps notifications free of inline style mutations under strict CSP', () => {
    const source = readFileSync(join(process.cwd(), 'src/notifications.ts'), 'utf8')
    expect(source).not.toContain('style.cssText')
    expect(source).not.toMatch(/\.style\./)
    expect(source).toContain("toastContainer.className = 'sure-toast-container'")
    expect(source).toContain("el.classList.add('toast--clickable')")
  })
})
