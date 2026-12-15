// SPDX-License-Identifier: MIT
// Shared safe DOM element factory (`h()` / `el()`).
//
// The stack's one element builder: plain DOM, no framework, no HTML string
// parsing. Text and children are always written with `textContent` /
// `createTextNode`, attributes are set with `setAttribute`, and HTML-sink
// props (`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `srcdoc`, …) are
// rejected outright so a caller cannot accidentally reopen an injection path.

export type Child =
  | Node
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly Child[]

export interface ElementProps {
  readonly [key: string]: unknown
}

export type ElementFactory = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props?: ElementProps | null,
  ...children: Child[]
) => HTMLElementTagNameMap[K]

const FORBIDDEN_PROPS = new Set([
  'innerHTML',
  'outerHTML',
  'insertAdjacentHTML',
  'dangerouslySetInnerHTML',
  'srcdoc',
])

const URL_PROPS = new Set([
  'href',
  'src',
  'action',
  'formaction',
  'poster',
  'background',
  'xlink:href',
])

const UNSAFE_URL_SCHEME = /^\s*(?:javascript|vbscript|data):/i

function isFormControl(el: Element): el is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement {
  return typeof HTMLInputElement !== 'undefined' && el instanceof HTMLInputElement
    || typeof HTMLTextAreaElement !== 'undefined' && el instanceof HTMLTextAreaElement
    || typeof HTMLSelectElement !== 'undefined' && el instanceof HTMLSelectElement
}

function isNode(value: unknown): value is Node {
  return typeof Node !== 'undefined' && value instanceof Node
}

function applyStyle(el: HTMLElement, value: unknown): void {
  if (typeof value === 'string') {
    el.setAttribute('style', value)
    return
  }
  if (!value || typeof value !== 'object') return
  for (const [prop, raw] of Object.entries(value as Record<string, unknown>)) {
    if (raw === null || raw === undefined || raw === false) continue
    const text = String(raw)
    if (prop.startsWith('--')) el.style.setProperty(prop, text)
    else (el.style as unknown as Record<string, string>)[prop] = text
  }
}

function setAttributeSafe(el: Element, key: string, value: unknown): void {
  if (FORBIDDEN_PROPS.has(key)) {
    throw new Error(`h(): HTML sink prop "${key}" is forbidden; pass text or child nodes`)
  }
  if (URL_PROPS.has(key.toLowerCase())) {
    const text = String(value)
    if (UNSAFE_URL_SCHEME.test(text)) {
      throw new Error(`h(): unsafe URL scheme for "${key}"`)
    }
    el.setAttribute(key, text)
    return
  }
  if (value === true) {
    el.setAttribute(key, '')
  } else {
    el.setAttribute(key, String(value))
  }
}

/** Apply a props object to an existing element without any HTML sink. */
export function applyProps(el: Element, props: ElementProps | null | undefined): void {
  if (!props) return
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue
    if (FORBIDDEN_PROPS.has(key)) {
      throw new Error(`h(): HTML sink prop "${key}" is forbidden; pass text or child nodes`)
    }
    if (key === 'class' || key === 'className') {
      el.setAttribute('class', String(value))
    } else if (key === 'text' || key === 'textContent') {
      el.textContent = String(value)
    } else if (key === 'dataset' && value && typeof value === 'object') {
      const target = el as HTMLElement
      for (const [dataKey, raw] of Object.entries(value as Record<string, unknown>)) {
        if (raw === null || raw === undefined || raw === false) continue
        target.dataset[dataKey] = String(raw)
      }
    } else if (key === 'style') {
      applyStyle(el as HTMLElement, value)
    } else if (key.startsWith('on')) {
      // Event props are listeners, never inline attribute strings.
      if (key.length > 2 && typeof value === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), value as EventListener)
      }
      continue
    } else if (key === 'value' && isFormControl(el)) {
      el.value = String(value)
    } else if (key === 'checked' && typeof HTMLInputElement !== 'undefined' && el instanceof HTMLInputElement) {
      el.checked = Boolean(value)
    } else {
      setAttributeSafe(el, key, value)
    }
  }
}

/** Append text, nodes, or nested child lists safely (text becomes a text node). */
export function appendChildren(el: Element, children: readonly Child[]): void {
  for (const child of children) {
    if (child === null || child === undefined || typeof child === 'boolean' || child === '') continue
    if (Array.isArray(child)) {
      appendChildren(el, child)
    } else if (isNode(child)) {
      el.append(child)
    } else {
      el.append(document.createTextNode(String(child)))
    }
  }
}

/** Remove every child of an element without using an HTML sink. */
export function clear(el: Element): void {
  while (el.firstChild) el.removeChild(el.firstChild)
}

/** Replace an element's children with safe nodes/text. */
export function replaceChildren(el: Element, ...children: Child[]): void {
  clear(el)
  appendChildren(el, children)
}

/**
 * Create an element with safe attributes, properties, listeners, and children.
 * `el` is an alias of `h` for consumers that read better with a shorter name.
 */
export const h: ElementFactory = (tag, props, ...children) => {
  const el = document.createElement(tag)
  applyProps(el, props)
  appendChildren(el, children)
  // A select's value can only resolve once its options exist.
  if (
    props
    && 'value' in props
    && props.value !== null
    && props.value !== undefined
    && props.value !== false
    && isFormControl(el)
  ) {
    el.value = String(props.value)
  }
  return el
}

export const el: ElementFactory = h
