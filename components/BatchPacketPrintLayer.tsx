'use client'

import { useRef } from 'react'
import { Download, Layers, Printer, X } from 'lucide-react'
import type { BatchPacketSpec } from '@/lib/batchPrintPacket'
import { useModalFocusTrap } from '@/lib/useModalFocusTrap'

export interface BatchPacketDialogProps {
  packet: BatchPacketSpec | null
  includeSolutions: boolean
  onIncludeSolutionsChange: (include: boolean) => void
  onClose: () => void
  onPrintPacket: () => void
  onDownloadPdfPacket?: () => void
  isExportingPdf?: boolean
}

export function BatchPacketDialog({
  packet,
  includeSolutions,
  onIncludeSolutionsChange,
  onClose,
  onPrintPacket,
  onDownloadPdfPacket,
  isExportingPdf = false,
}: BatchPacketDialogProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null)
  useModalFocusTrap(Boolean(packet), dialogRef, onClose)

  if (!packet) return null

  const studentCount = packet.entries.filter(e => !e.isSolution).length
  const solutionCount = packet.entries.filter(e => e.isSolution).length

  return (
    <div
      data-batch-packet-dialog="true"
      role="dialog"
      aria-modal="true"
      aria-label={packet.title}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Layers className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">{packet.title}</h2>
              <p className="text-xs text-slate-500">
                {studentCount === 1 ? '1 Schülerblatt' : `${studentCount} Schülerblätter`}
                {solutionCount === 1
                  ? ' + 1 Lösungsblatt'
                  : solutionCount > 1
                    ? ` + ${solutionCount} Lösungsblätter`
                    : ''} in einem Druckauftrag
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dialog schließen"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-3">
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              data-batch-include-solutions="true"
              checked={includeSolutions}
              onChange={e => onIncludeSolutionsChange(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            <span>Lösungsblätter hinten anhängen</span>
          </label>

          <ul className="space-y-1.5 max-h-56 overflow-y-auto">
            {packet.entries.map((entry, idx) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-[10px] font-bold text-slate-700">
                    {idx + 1}
                  </span>
                  <span className="font-bold text-slate-900 truncate">{entry.badge}</span>
                </div>
                <span className="text-[11px] text-slate-500 shrink-0">
                  {entry.isSolution ? 'Lösung' : 'Schüler'}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Abbrechen
          </button>
          {onDownloadPdfPacket && (
            <button
              type="button"
              data-batch-download-pdf="true"
              onClick={onDownloadPdfPacket}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              <span>{isExportingPdf ? 'PDF …' : 'Direkt als PDF'}</span>
            </button>
          )}
          <button
            type="button"
            data-batch-print-btn="true"
            onClick={onPrintPacket}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Komplettpaket drucken / PDF</span>
          </button>
        </div>
      </div>
    </div>
  )
}
