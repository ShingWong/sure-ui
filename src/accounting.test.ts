// SPDX-License-Identifier: MIT
import { describe, it, expect } from 'vitest'
import { compose, COMPONENTS, SHARED_OPT_IN, themes } from './index.js'
import { shared } from './components/shared.js'

const TREE_CLASSES = [
  '.sure-tree-table {',
  '.sure-tree-table__header',
  '.sure-tree-table__row[hidden]',
  '.sure-tree-table__cell',
  '.sure-tree-table__row:hover .sure-tree-table__cell',
  '.sure-tree-table__row.is-selected .sure-tree-table__cell',
  '.sure-tree-table__row[aria-selected="true"] .sure-tree-table__cell',
  '.sure-tree-table__row--group .sure-tree-table__label',
  '.sure-tree-table__row--total .sure-tree-table__cell',
  '.sure-tree-table__node',
  '.sure-tree-table__toggle',
  '.sure-tree-table__toggle:hover',
  '.sure-tree-table__toggle:focus-visible',
  '.sure-tree-table__toggle[aria-expanded="true"] .sure-tree-table__chevron',
  '.sure-tree-table__chevron',
  '.sure-tree-table__label',
  '.sure-tree-table__meta',
  '.sure-tree-table__empty',
]

const tokenOnly = (css: string): void => {
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i)
  expect(css).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/)
  expect(css).not.toContain('!important')
}

describe('accounting utilities: opt-in families across all themes', () => {
  it('registers num and tree-table as opt-in components', () => {
    expect(COMPONENTS).toContain('num')
    expect(COMPONENTS).toContain('tree-table')
    expect(SHARED_OPT_IN).toContain('num')
    expect(SHARED_OPT_IN).toContain('tree-table')
  })

  it('never leaks into the default compose output', () => {
    for (const [name, css] of Object.entries(themes)) {
      expect(css, `${name} ships .sure-num by default`).not.toContain('.sure-num')
      expect(css, `${name} ships .sure-tree-table by default`).not.toContain('.sure-tree-table')
    }
  })

  for (const name of Object.keys(themes)) {
    it(`${name} styles every tree-table class when selected`, () => {
      const css = compose({ theme: name, components: ['tree-table'] })
      const missing = TREE_CLASSES.filter((selector) => !css.includes(selector))
      expect(missing, `${name} is missing: ${missing.join(', ')}`).toEqual([])
    })

    it(`${name} styles .sure-num with tabular figures, right aligned`, () => {
      const css = compose({ theme: name, components: ['num'] })
      expect(css).toContain('.sure-num { font-variant-numeric: tabular-nums; text-align: right; }')
    })

    it(`${name} keeps the accounting blocks token-only and resolves every variable`, () => {
      const css = compose({ theme: name, components: ['tree-table', 'num'] })
      const blocks = [shared['tree-table']?.join('') ?? '', shared['num']?.join('') ?? ''].join('\n')
      tokenOnly(blocks)
      expect(blocks).toContain('var(--border)')
      expect(blocks).toContain('var(--table-header)')
      expect(blocks).toContain('var(--focus)')
      const declared = new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]!))
      const used = [...css.matchAll(/var\((--[a-z0-9-]+)/gi)].map((m) => m[1]!)
      const unknown = [...new Set(used)].filter((v) => !declared.has(v))
      expect(unknown, `${name} uses variables it never declares: ${unknown.join(', ')}`).toEqual([])
    })
  }

  it('emits each accounting family once even when requested together', () => {
    const css = compose({ theme: 'nord', components: ['num', 'tree-table'] })
    expect(css.split('.sure-tree-table {').length - 1).toBe(1)
    expect(css.split('.sure-num {').length - 1).toBe(1)
  })
})
