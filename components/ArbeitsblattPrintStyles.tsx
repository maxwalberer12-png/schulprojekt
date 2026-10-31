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
        }
      `}</style>
  )
}
