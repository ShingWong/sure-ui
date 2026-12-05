// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import {
  COMPONENTS,
  MAIL_COMPONENTS,
  SHARED_OPT_IN,
  compose,
  consoleMobile,
  mobileLayer,
  stripLayers,
  themes,
} from './index.js'
import { shared } from './components/shared.js'
import { mailMobile } from './styles/mail-mobile.js'
import { tabsMobile } from './styles/tabs-mobile.js'
import { tabsConsole } from './styles/tabs-console.js'

const fixture = JSON.parse(
  readFileSync(join(process.cwd(), 'src/__fixtures__/themes-0.1.9.json'), 'utf8'),
) as Record<string, string>

const TAB_CLASSES = [
  '.sure-tabs {',
  '.sure-tabs__bar',
  '.sure-tabs__strip',
  '.sure-tab {',
  '.sure-tab:hover',
  '.sure-tab[aria-selected="true"]',
  '.sure-tab:focus-visible',
  '.sure-tab__title',
  '.sure-tab__dirty',
  '.sure-tab__badge',
  '.sure-tab__close',
  '.sure-tabs__actions',
  '.sure-tabs__add',
  '.sure-tabs__overflow',
  '.sure-tabs__panels',
  '.sure-tabs__panel',
  '.sure-tabs__sheet',
]

function count(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1
}

describe('tabs compose: opt-in family', () => {
  it('is registered as an opt-in component', () => {
    expect(COMPONENTS).toContain('tabs')
    expect(SHARED_OPT_IN).toContain('tabs')
  })

  it('keeps the frozen 0.1.9 output byte-identical with tabs absent', () => {
    for (const [name] of Object.entries(themes)) {
      expect(stripLayers(compose({ theme: name })), `${name} drifted from fixture`).toBe(fixture[name])
      expect(
        stripLayers(compose({ theme: name, components: 'all', tabs: false })),
        `${name} drifted with explicit tabs:false`,
      ).toBe(fixture[name])
    }
  })

  for (const [name] of Object.entries(themes)) {
    it(`${name} emits the tabs contract once`, () => {
      const css = compose({ theme: name, tabs: true })
      expect(css).toContain(tabsMobile.trim())
      const missing = TAB_CLASSES.filter((selector) => !css.includes(selector))
      expect(missing, `${name} is missing: ${missing.join(', ')}`).toEqual([])
      expect(count(css, '.sure-tabs {')).toBe(1)
    })

    it(`${name} handles components:['tabs'] without double emission`, () => {
      const css = compose({ theme: name, components: ['tabs'] })
      expect(css).toContain('.sure-tabs {')
      expect(count(css, '.sure-tabs {')).toBe(1)
    })

    it(`${name} adds console inheritance only when both are on`, () => {
      const both = compose({ theme: name, console: true, tabs: true })
      expect(both).toContain(tabsConsole.trim())
      expect(both).toContain('.sure-console .sure-tabs__bar')
      const consoleOnly = compose({ theme: name, console: true })
      expect(consoleOnly).not.toContain('.sure-tabs')
      expect(consoleOnly).not.toContain('.sure-tab {')
    })

    it(`${name} omits tabsMobile when mobile is false`, () => {
      const css = compose({ theme: name, tabs: true, mobile: false })
      expect(css).not.toContain(tabsMobile.trim())
    })
  }

  it('orders the mobile blocks deterministically', () => {
    const css = compose({
      theme: 'nord',
      tabs: true,
      console: true,
      components: ['tabs', ...MAIL_COMPONENTS],
    })
    const indices = [
      css.indexOf(mobileLayer),
      css.indexOf(mailMobile),
      css.indexOf(tabsMobile),
      css.indexOf(consoleMobile),
    ]
    expect(indices.every((index) => index >= 0)).toBe(true)
    expect(indices).toEqual([...indices].sort((left, right) => left - right))
  })

  it('keeps the tabs blocks token-only', () => {
    const blocks = [shared['tabs']?.join('') ?? '', tabsMobile, tabsConsole]
    for (const block of blocks) {
      expect(block).not.toMatch(/#[0-9a-f]{3,8}\b/i)
      expect(block).not.toContain('rgb(')
      expect(block).not.toContain('hsl(')
      expect(block).not.toContain('!important')
    }
  })
})
