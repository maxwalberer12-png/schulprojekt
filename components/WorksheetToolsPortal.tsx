'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Share the right settings rail without moving or remounting the document. */
export function WorksheetToolsPortal({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null)
  useEffect(() => { setTarget(document.getElementById('worksheet-tools-slot')) }, [])
  return target ? createPortal(children, target) : <>{children}</>
}
