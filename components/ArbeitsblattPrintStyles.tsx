'use client'

export function ArbeitsblattPrintStyles() {
  return (
<style jsx global>{`
        #arbeitsblatt-print-area[data-math-sheet="true"] { position: relative; --math-gap: 12px; min-width: 794px; width: 794px; flex-shrink: 0; align-self: flex-start; margin: 0 auto; }
        #arbeitsblatt-print-area[data-math-compaction-stage="1"] { --math-gap: 8px; }
        #arbeitsblatt-print-area[data-math-compaction-stage="2"] { --math-gap: 6px; }
        #arbeitsblatt-print-area[data-math-sheet="true"] .arbeitsblatt-page {
          width: 794px !important; min-width: 794px; max-width: 794px !important;
          height: 1122px; min-height: 1122px; box-sizing: border-box;
          padding: 38px 45.5px 44px; border: 0; outline: 1px solid #d1d5db;
          flex-shrink: 0; overflow: visible;
        }
        .math-scope .math-page-main { display: flow-root; flex-shrink: 0; width: 703px; }
        .math-scope .arbeitsblatt-footer { flex-shrink: 0; margin-top: 8px !important; padding-top: 6px !important; }
        .math-scope .math-task-stack { display: flex; flex-direction: column; gap: var(--math-gap); }
        .math-scope .math-task-stack > .task-block { margin-top: 0 !important; margin-bottom: 0 !important; display: flow-root; }
        .math-scope [data-task-header], .math-scope [data-math-page-chrome] { display: flow-root; }
        .math-scope [class~="sm:col-span-2"] { grid-column:span 2 / span 2 !important; }
        .math-scope [class~="sm:flex-nowrap"] { flex-wrap:nowrap !important; }
        .math-scope [class~="sm:flex-row"] { flex-direction:row !important; }
        .math-scope [class~="sm:gap-3"] { gap:12px !important; }
        .math-scope [class~="sm:gap-6"] { gap:24px !important; }
        .math-scope [class~="sm:gap-8"] { gap:32px !important; }
        .math-scope [class~="sm:h-8"] { height:32px !important; }
        .math-scope [class~="sm:h-9"] { height:36px !important; }
        .math-scope [class~="sm:w-11"] { width:44px !important; }
        .math-scope [class~="sm:w-24"] { width:96px !important; }
        .math-scope [class~="sm:w-32"] { width:128px !important; }
        .math-scope [class~="sm:w-9"] { width:36px !important; }
        .math-scope [class~="sm:text-base"] { font-size:16px;line-height:24px !important; }
        .math-scope [class~="sm:text-lg"] { font-size:18px;line-height:28px !important; }
        .math-scope [class~="sm:text-sm"] { font-size:14px;line-height:20px !important; }
        .math-scope [class~="sm:text-xs"] { font-size:12px;line-height:16px !important; }
        .math-scope [class~="print:space-y-1"] > :not([hidden]) ~ :not([hidden]) { margin-top:4px !important; margin-bottom:0 !important; }
        .math-scope .math-measure-only { position: absolute; left: -10000px; top: 0; visibility: hidden; pointer-events: none; }
        .math-scope [class~="sm:grid-cols-2"] { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        .math-scope [class~="sm:grid-cols-3"] { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
        .math-scope [class~="sm:grid-cols-4"] { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
        .math-scope [class~="md:grid-cols-2"] { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        .math-scope [class~="md:grid-cols-3"] { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
        .math-scope [class~="md:grid-cols-4"] { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
        .math-scope [class~="md:flex-row"] { flex-direction: row !important; }
        .math-scope [class~="print:grid-cols-1"] { grid-template-columns: repeat(1, minmax(0, 1fr)) !important; }
        .math-scope [class~="print:grid-cols-2"] { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        .math-scope [class~="print:grid-cols-3"] { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
        .math-scope [class~="print:grid-cols-4"] { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
        .math-scope [class~="print:grid-cols-5"] { grid-template-columns: repeat(5, minmax(0, 1fr)) !important; }
        .math-scope [class~="print:gap-1"] { gap: 4px !important; }
        .math-scope [class~="print:gap-1.5"] { gap: 6px !important; }
        .math-scope [class~="print:gap-2"] { gap: 8px !important; }
        .math-scope [class~="print:py-0"] { padding-top:0;padding-bottom:0 !important; }
        .math-scope [class~="print:py-0.5"] { padding-top:2px;padding-bottom:2px !important; }
        .math-scope [class~="print:py-1"] { padding-top:4px;padding-bottom:4px !important; }
        .math-scope [class~="print:pt-0.5"] { padding-top:2px !important; }
        .math-scope [class~="print:my-1"] { margin-top:4px;margin-bottom:4px !important; }

        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm 12mm 10mm 12mm;
          }
          html, body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          nav,
          header,
          aside,
          button,
          .no-print,
          .generator-settings,
          .preview-extras,
          [data-blank-a4] {
            display: none !important;
          }
          .arbeitsblatt-scale-wrapper {
            width: 100% !important;
            height: auto !important;
            position: static !important;
            margin: 0 !important;
            padding: 0 !important;
            transform: none !important;
          }
          .arbeitsblatt-scale-wrapper > div {
            width: 100% !important;
            height: auto !important;
            transform: none !important;
            position: static !important;
            top: auto !important;
            left: auto !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          #arbeitsblatt-print-area {
            position: static !important;
            left: auto !important;
            top: auto !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            outline: none !important;
            padding: 0 !important;
            margin: 0 !important;
            gap: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            min-height: auto !important;
            overflow: visible !important;
            background: transparent !important;
          }
          .arbeitsblatt-page {
            position: static !important;
            visibility: visible !important;
            pointer-events: auto !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            outline: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            min-height: auto !important;
            background: transparent !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          #arbeitsblatt-print-area[data-math-sheet="true"] {
            display: block !important;
            width: 703px !important;
            min-width: 703px;
            max-width: 703px !important;
            margin: 0 auto !important;
          }
          #arbeitsblatt-print-area[data-math-sheet="true"] .arbeitsblatt-page {
            width: 703px !important;
            min-width: 703px;
            max-width: 703px !important;
            height: 1040px !important;
            min-height: 1040px !important;
            max-height: 1040px !important;
            padding: 0 !important;
            margin: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            outline: none !important;
            box-shadow: none !important;
            display: flex !important;
            flex-direction: column;
            justify-content: space-between;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          #arbeitsblatt-print-area .arbeitsblatt-page.math-measure-only,
          #arbeitsblatt-print-area .arbeitsblatt-page.hidden,
          #arbeitsblatt-print-area[data-math-sheet="true"] .math-measure-only {
            display: none !important;
            break-before: auto !important;
            page-break-before: auto !important;
          }
          #arbeitsblatt-print-area[data-math-print-ready="false"] .arbeitsblatt-page {
            display: none !important;
          }
          #arbeitsblatt-print-area[data-math-print-ready="false"]::before {
            content: "Druck noch nicht freigegeben. Bitte zur Vorschau zurückkehren und den Aufgabenumfang oder Seitenmodus prüfen.";
            display: block;
            visibility: visible;
          }
          .print-page-break {
            page-break-before: always !important;
            break-before: page !important;
            margin-top: 0 !important;
            padding-top: 0 !important;
          }
          /* Multi-page visibility in print: force visible regardless of screen-hidden */
          #arbeitsblatt-print-area .arbeitsblatt-page[data-screen-hidden="true"] {
            position: static !important;
            visibility: visible !important;
            pointer-events: auto !important;
          }
          /* Enforce view visibility contract in print */
          #arbeitsblatt-print-area[data-math-print-both="false"][data-math-active-view="student"] .arbeitsblatt-page[data-math-view="solution"],
          #arbeitsblatt-print-area[data-math-print-both="false"][data-math-active-view="solution"] .arbeitsblatt-page[data-math-view="student"] {
            display: none !important;
          }
          /* Suppress unwanted print artifacts */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .task-block {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          .arbeitsblatt-footer {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          #arbeitsblatt-print-area[data-math-sheet="true"] .arbeitsblatt-footer,
          #arbeitsblatt-print-area.is-math-sheet .arbeitsblatt-footer,
          #arbeitsblatt-print-area.math-scope .arbeitsblatt-footer {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            margin-top: 8px !important;
            padding-top: 6px !important;
          }
          /* Neutralize interactive hover/focus rings on contenteditable */
          #arbeitsblatt-print-area [contenteditable] {
            outline: none !important;
            box-shadow: none !important;
            background: transparent !important;
          }
          /* Isolate the worksheet from fixed-height/overflow-hidden app ancestors. */
          body:has(#arbeitsblatt-print-area) *:has(#arbeitsblatt-print-area) {
            display: block !important;
            position: static !important;
            width: auto !important;
            min-width: 0 !important;
            max-width: none !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            transform: none !important;
          }
          body:has(#arbeitsblatt-print-area) *:not(#arbeitsblatt-print-area):not(#arbeitsblatt-print-area *):not(:has(#arbeitsblatt-print-area)) {
            display: none !important;
          }
          /* Scoped B/W print styles for TASK-007A */
          #arbeitsblatt-print-area[data-color-mode="bw"] .arbeitsblatt-page,
          #arbeitsblatt-print-area[data-color-mode="bw"] .arbeitsblatt-page * {
            color: #000000 !important;
            text-decoration-color: #000000 !important;
            border-color: #222222 !important;
          }
          /* SVG artwork keeps its fill/stroke distinctions; only hue is removed. */
          #arbeitsblatt-print-area[data-color-mode="bw"] .arbeitsblatt-page svg {
            filter: grayscale(1);
          }
          #arbeitsblatt-print-area[data-color-mode="bw"] .arbeitsblatt-page svg text {
            fill: #000000 !important;
          }
          /* Puzzle SVGs have an exclusively neutral palette already. Preserve searchable
             vector text instead of rasterizing their letters through a grayscale filter. */
          #arbeitsblatt-print-area[data-color-mode="bw"] .arbeitsblatt-page [data-local-puzzle] svg {
            filter: none;
          }
          /* Neutralize tinted UI grays without erasing light/dark task fills. */
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-50"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-50"] { background-color: #fafafa !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-100"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-100"] { background-color: #f5f5f5 !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-200"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-200"] { background-color: #e5e5e5 !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-300"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-300"] { background-color: #d4d4d4 !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-400"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-400"] { background-color: #a3a3a3 !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-500"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-500"] { background-color: #737373 !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-600"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-600"] { background-color: #525252 !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-700"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-700"] { background-color: #404040 !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-800"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-800"] { background-color: #262626 !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-900"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-900"] { background-color: #171717 !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-slate-950"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-gray-950"] { background-color: #0a0a0a !important; }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-emerald-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-blue-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-green-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-teal-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-cyan-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-indigo-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-purple-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-violet-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-amber-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-yellow-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-red-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-orange-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-pink-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="bg-rose-"] {
            background-color: #ffffff !important;
          }
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-emerald-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-blue-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-green-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-teal-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-cyan-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-indigo-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-purple-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-violet-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-amber-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-yellow-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-red-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-orange-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-pink-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-rose-"],
          #arbeitsblatt-print-area[data-color-mode="bw"] [class*="border-slate-"] {
            border-color: #000000 !important;
          }
          #arbeitsblatt-print-area[data-color-mode="bw"] .task-illustration {
            filter: grayscale(100%) !important;
            -webkit-filter: grayscale(100%) !important;
          }
        }
      `}</style>
  )
}
