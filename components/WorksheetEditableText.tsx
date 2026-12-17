'use client'

import { useLayoutEffect, useRef } from 'react'

type Props = {
  as: 'h1' | 'h2' | 'p'
  value: string
  onChange: (value: string) => void
  className?: string
  title?: string
}

/** Keep React from replacing the browser's live text node/caret on input. */
export function WorksheetEditableText({ as: Tag, value, onChange, ...props }: Props) {
  const element = useRef<HTMLElement | null>(null)
  const initialText = useRef(value)
  const composing = useRef(false)
  useLayoutEffect(() => {
    const node = element.current
    if (node && !composing.current && node.textContent !== value) node.textContent = value
  }, [value])

  return <Tag
    {...props}
    ref={node => { element.current = node }}
    contentEditable
    suppressContentEditableWarning
    onClick={event => event.stopPropagation()}
    onCompositionStart={() => { composing.current = true }}
    onCompositionEnd={event => {
      composing.current = false
      onChange(event.currentTarget.textContent || '')
    }}
    onInput={event => {
      if (!composing.current) onChange(event.currentTarget.textContent || '')
    }}
  >{initialText.current}</Tag>
}
