'use client'

import React, { useLayoutEffect, useRef } from 'react'

interface EditableTaskBodyProps {
  scopeKey: string
  overrides?: Record<string, string>
  onOverrideChange?: (key: string, value: string) => void
  disabled?: boolean
  children: React.ReactNode
}

const SKIP_TAGS = new Set([
  'SVG',
  'PATH',
  'RECT',
  'CIRCLE',
  'LINE',
  'POLYGON',
  'POLYLINE',
  'G',
  'TEXT',
  'TSPAN',
  'IMG',
  'CANVAS',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION',
  'BUTTON',
  'STYLE',
  'SCRIPT',
])

const INLINE_FORMAT_TAGS = new Set(['STRONG', 'B', 'EM', 'I', 'U', 'SUB', 'SUP', 'BR', 'SMALL'])

const WORD_RE = /[A-Za-zÄÖÜäöüß]{2,}/

function hasDirectWordText(el: HTMLElement): boolean {
  for (let i = 0; i < el.childNodes.length; i++) {
    const node = el.childNodes[i]
    if (node.nodeType === Node.TEXT_NODE && WORD_RE.test(node.textContent || '')) {
      return true
    }
  }
  return false
}

function hasOnlyInlineFormatChildren(el: HTMLElement): boolean {
  for (let i = 0; i < el.children.length; i++) {
    const child = el.children[i] as HTMLElement
    if (!INLINE_FORMAT_TAGS.has(child.tagName)) return false
    if (!hasOnlyInlineFormatChildren(child)) return false
  }
  return true
}

function isProtectedElement(el: HTMLElement): boolean {
  if (SKIP_TAGS.has(el.tagName)) return true
  if (el.getAttribute('contenteditable') === 'false') return true
  if (el.dataset.reasoningBlank === 'true') return true
  if (el.dataset.mossIllustration !== undefined) return true
  if (el.classList.contains('no-inline-edit')) return true
  return false
}

function collectEditableTextNodes(root: HTMLElement): HTMLElement[] {
  const result: HTMLElement[] = []

  const walk = (el: HTMLElement) => {
    if (isProtectedElement(el)) return

    // Do not turn container wrappers into editable blocks if they hold SVGs, inputs, tables, or child divs.
    const text = (el.textContent || '').trim()
    if (!WORD_RE.test(text)) return

    const isLeaf = el.children.length === 0
    const isSimpleInlineContainer =
      !isLeaf &&
      hasOnlyInlineFormatChildren(el) &&
      (hasDirectWordText(el) || WORD_RE.test(text))

    if (isLeaf || isSimpleInlineContainer) {
      // Skip tiny 1-2 char unit/header tokens inside tables (e.g. "cm", "kg", "ml", "ZT", "HT")
      // while keeping full labels, prompts, sentences, table titles, questions, etc.
      if (el.tagName === 'TH' || el.tagName === 'TD') {
        if (text.length < 3) return
      }
      result.push(el)
      return
    }

    for (let i = 0; i < el.children.length; i++) {
      walk(el.children[i] as HTMLElement)
    }
  }

  for (let i = 0; i < root.children.length; i++) {
    walk(root.children[i] as HTMLElement)
  }

  return result
}

/**
 * Makes every prose/prompt/label text inside any rendered task body inline-editable
 * without touching SVGs, drawings, calculation grids, or form inputs.
 */
export function EditableTaskBody({
  scopeKey,
  overrides,
  onOverrideChange,
  disabled = false,
  children,
}: EditableTaskBodyProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const composingRef = useRef(false)

  useLayoutEffect(() => {
    const root = containerRef.current
    if (!root || disabled) return

    const targets = collectEditableTextNodes(root)
    targets.forEach((el, idx) => {
      const key = `${scopeKey}::${idx}`
      el.dataset.inlineEditKey = key
      if (el.contentEditable !== 'true') {
        el.contentEditable = 'true'
      }
      el.spellcheck = false
      if (!el.title) {
        el.title = 'Klicken zum Text bearbeiten'
      }
      el.classList.add('worksheet-inline-editable')

      if (overrides && Object.prototype.hasOwnProperty.call(overrides, key)) {
        const wanted = overrides[key]
        if (document.activeElement !== el && !composingRef.current && el.textContent !== wanted) {
          el.textContent = wanted
        }
      }
    })
  })

  const emitChange = (eventTarget: EventTarget | null) => {
    if (!onOverrideChange || !(eventTarget instanceof HTMLElement)) return
    const editableEl = eventTarget.closest('[data-inline-edit-key]') as HTMLElement | null
    if (!editableEl) return
    const key = editableEl.dataset.inlineEditKey
    if (!key) return
    onOverrideChange(key, editableEl.textContent || '')
  }

  return (
    <div
      ref={containerRef}
      data-editable-task-body="true"
      className="contents"
      onClick={event => {
        if (event.target instanceof HTMLElement && event.target.closest('[data-inline-edit-key]')) {
          event.stopPropagation()
        }
      }}
      onCompositionStart={() => {
        composingRef.current = true
      }}
      onCompositionEnd={event => {
        composingRef.current = false
        emitChange(event.target)
      }}
      onInput={event => {
        if (!composingRef.current) {
          emitChange(event.target)
        }
      }}
    >
      {children}
    </div>
  )
}
