// SPDX-License-Identifier: MIT
import { describe, it, expect } from 'vitest'
import { h, el, applyProps, appendChildren, clear, replaceChildren } from './index.js'

describe('dom factory: safe element construction', () => {
  it('builds attributes, classes, datasets, styles, listeners and children', () => {
    let clicked = 0
    const child = document.createElement('span')
    const node = h('div', {
      id: 'box',
      class: 'a b',
      dataset: { role: 'total' },
      style: { color: 'red', '--sure-tree-indent': '2rem' },
      title: 'Total',
      hidden: true,
      onclick: () => { clicked++ },
    }, 'Amount: ', 12, child, [null, false, ['nested', undefined]])

    expect(node.tagName).toBe('DIV')
    expect(node.id).toBe('box')
    expect(node.className).toBe('a b')
    expect(node.dataset.role).toBe('total')
    expect(node.style.color).toBe('red')
    expect(node.style.getPropertyValue('--sure-tree-indent')).toBe('2rem')
    expect(node.getAttribute('title')).toBe('Total')
    expect(node.hasAttribute('hidden')).toBe(true)
    expect(node.contains(child)).toBe(true)
    expect(node.textContent).toBe('Amount: 12nested')
    node.click()
    expect(clicked).toBe(1)
  })

  it('sets form control values and checked as properties', () => {
    const input = h('input', { type: 'checkbox', value: 'yes', checked: true, disabled: false })
    expect(input.value).toBe('yes')
    expect(input.checked).toBe(true)
    expect(input.hasAttribute('disabled')).toBe(false)

    const textarea = h('textarea', { value: 'hello' })
    expect(textarea.value).toBe('hello')

    const select = h('select', { value: 'b' }, h('option', { value: 'a' }, 'A'), h('option', { value: 'b' }, 'B'))
    expect(select.value).toBe('b')
  })

  it('accepts a string style and safe URL attributes', () => {
    const link = h('a', { href: 'https://example.com/path?q=1', style: 'opacity: 0.5' }, 'Example')
    expect(link.getAttribute('href')).toBe('https://example.com/path?q=1')
    expect(link.getAttribute('style')).toBe('opacity: 0.5')
    expect(h('a', { href: '/relative/path' }).getAttribute('href')).toBe('/relative/path')
  })

  it('el is the same factory as h', () => {
    expect(el).toBe(h)
    expect(el('p', null, 'text').tagName).toBe('P')
  })

  it('writes untrusted text as text nodes, never parsed markup', () => {
    const payload = '<img src=x onerror="alert(1)">'
    const node = h('div', { text: payload })
    expect(node.querySelector('img')).toBeNull()
    expect(node.childElementCount).toBe(0)
    expect(node.textContent).toBe(payload)

    const withChild = h('div', null, payload)
    expect(withChild.querySelector('img')).toBeNull()
    expect(withChild.textContent).toBe(payload)
  })

  it('refuses HTML sink props', () => {
    for (const prop of ['innerHTML', 'outerHTML', 'dangerouslySetInnerHTML', 'srcdoc', 'insertAdjacentHTML']) {
      expect(() => h('div', { [prop]: '<b>x</b>' })).toThrow(/HTML sink prop/)
      const target = document.createElement('div')
      expect(() => applyProps(target, { [prop]: '<b>x</b>' })).toThrow(/HTML sink prop/)
    }
  })

  it('ignores inline event attributes passed as strings', () => {
    const img = h('img', { src: '/x.png', onerror: 'alert(1)' })
    expect(img.hasAttribute('onerror')).toBe(false)
    expect(img.getAttribute('src')).toBe('/x.png')
  })

  it('refuses javascript, data and vbscript URLs', () => {
    for (const key of ['href', 'src', 'action', 'formaction']) {
      for (const value of ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'data:text/html,<script>', 'vbscript:msgbox(1)']) {
        expect(() => h('a', { [key]: value })).toThrow(/unsafe URL scheme/)
      }
    }
  })

  it('supports helper mutations without HTML sinks', () => {
    const node = h('div', null, 'old')
    appendChildren(node, [' ', h('span', null, 'new')])
    expect(node.textContent).toBe('old new')
    replaceChildren(node, 'fresh', [1, 2])
    expect(node.textContent).toBe('fresh12')
    clear(node)
    expect(node.childNodes.length).toBe(0)
  })
})
