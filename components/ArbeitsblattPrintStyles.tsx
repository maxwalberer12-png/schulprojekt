'use client'

export function ArbeitsblattPrintStyles() {
  return (
<style jsx global>{`
        :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-sheet="true"] { position: relative; --math-gap: 12px; min-width: 794px; width: 794px; flex-shrink: 0; align-self: flex-start; margin: 0 auto; }
        :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-compaction-stage="1"] { --math-gap: 8px; }
        :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-compaction-stage="2"] { --math-gap: 6px; }
        :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-sheet="true"] .arbeitsblatt-page {
          width: 794px !important; min-width: 794px; max-width: 794px !important;
          height: 1122px; min-height: 1122px; box-sizing: border-box;
          padding: 38px 45.5px 44px; border: 0; outline: 1px solid #d1d5db;
          flex-shrink: 0; overflow: visible;
        }
        .math-scope .math-page-main { display: flow-root; flex-shrink: 0; width: 703px; }
        .math-scope .arbeitsblatt-footer { flex-shrink: 0; margin-top: 8px !important; padding-top: 6px !important; }
        .math-scope .math-task-stack { display: flex; flex-direction: column; gap: var(--math-gap); }
        .math-scope .math-task-stack > .task-block { margin-top: 0 !important; margin-bottom: 0 !important; display: flow-root; max-width: 100%; overflow-x: clip; overflow-wrap: anywhere; }
        .math-scope .task-block table { max-width: 100% !important; box-sizing: border-box; }
        .math-scope .task-block svg:not([data-fixed-scale="true"]) { max-width: 100% !important; height: auto; }
        .math-scope .task-block .overflow-x-auto > table { width: 100% !important; table-layout: fixed !important; }
        .math-scope .task-block th, .math-scope .task-block td { overflow-wrap: break-word; min-width: 0 !important; }
        .math-scope .task-block[data-pagination-grid-cols] > .grid:not([data-row-density]):not(.grid-cols-12):not([data-self-managed-grid]),
        .math-scope .task-block[data-pagination-grid-cols] > [data-editable-task-body] > .grid:not([data-row-density]):not(.grid-cols-12):not([data-self-managed-grid]) { grid-template-columns: repeat(var(--pagination-grid-cols), minmax(0, 1fr)) !important; }
        .worksheet-inline-editable { cursor: text; border-radius: 3px; transition: background-color 120ms ease, box-shadow 120ms ease; }
        .worksheet-inline-editable:hover { background-color: rgba(219, 234, 254, 0.45); }
        .worksheet-inline-editable:focus { outline: none; background-color: #ffffff; box-shadow: 0 0 0 1.5px #60a5fa; }
        /* Proportional comfortable growth when teacher picks 1 or 2 tasks per row (never distorts true-scale measurement/symmetry) */
        .math-scope .task-block[data-row-density-scale="1"]:not([data-scale-exempt="true"]) [data-demand-level] {
          padding: 12px 16px !important;
          font-size: 1.07em;
          gap: 8px;
        }
        .math-scope .task-block[data-row-density-scale="1"]:not([data-scale-exempt="true"]) [data-demand-level] svg:not([data-fixed-scale="true"]) {
          max-width: min(100%, 340px) !important;
        }
        .math-scope .task-block[data-row-density-scale="2"]:not([data-scale-exempt="true"]) [data-demand-level] {
          padding: 10px 12px !important;
        }
        .math-scope .task-block[data-row-density-scale="2"]:not([data-scale-exempt="true"]) [data-demand-level] svg:not([data-fixed-scale="true"]) {
          max-width: min(100%, 260px) !important;
        }
        .math-scope [data-row-density] > * { min-width: 0; }
        .math-scope [data-density-item] * { max-width: 100%; box-sizing: border-box; overflow-wrap: anywhere; }
        .math-scope [data-density-item] [class~="flex"] { flex-wrap: wrap !important; min-width: 0; }
        .math-scope [data-density-item] > .grid > * { width: 100%; min-width: 0; }
        .math-scope [data-density-item] > .grid { grid-template-columns: minmax(0, 1fr) !important; }
        .math-scope [data-density-graphic="true"] > * { width: 100%; justify-self: stretch; }
        .math-scope [data-density-graphic="true"] svg:not([data-work-grid-rows]) { width: 100% !important; height: auto !important; max-width: 100% !important; max-height: 680px !important; }
        .math-scope [data-task-graphic-frame] > * { width: 100%; }
        .math-scope [data-task-graphic-frame] svg { width: 100% !important; height: auto !important; max-width: 100% !important; }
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
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) {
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
            position: relative !important;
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
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-sheet="true"] {
            display: block !important;
            width: 703px !important;
            min-width: 703px;
            max-width: 703px !important;
            margin: 0 auto !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-sheet="true"] .arbeitsblatt-page {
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
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) .arbeitsblatt-page.math-measure-only,
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) .arbeitsblatt-page.hidden,
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-sheet="true"] .math-measure-only {
            display: none !important;
            break-before: auto !important;
            page-break-before: auto !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-print-ready="false"] .arbeitsblatt-page {
            display: none !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-print-ready="false"]::before {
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
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) .arbeitsblatt-page[data-screen-hidden="true"] {
            position: relative !important;
            visibility: visible !important;
            pointer-events: auto !important;
          }
          /* Enforce view visibility contract in print */
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-print-both="false"][data-math-active-view="student"] .arbeitsblatt-page[data-math-view="solution"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-print-both="false"][data-math-active-view="solution"] .arbeitsblatt-page[data-math-view="student"] {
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
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-math-sheet="true"] .arbeitsblatt-footer,
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]).is-math-sheet .arbeitsblatt-footer,
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]).math-scope .arbeitsblatt-footer {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            margin-top: 8px !important;
            padding-top: 6px !important;
          }
          /* Neutralize interactive hover/focus rings on contenteditable */
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [contenteditable] {
            outline: none !important;
            box-shadow: none !important;
            background: transparent !important;
          }
          /* Isolate the worksheet from fixed-height/overflow-hidden app ancestors. */
          body:has(:is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])) *:has(:is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])) {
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
          body:has(:is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])) *:not(:is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])):not(:is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) *):not(:has(:is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]))) {
            display: none !important;
          }
          /* Scoped B/W print styles for TASK-007A */
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page,
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page * {
            color: #000000 !important;
            text-decoration-color: #000000 !important;
            border-color: #222222 !important;
          }
          /* SVG artwork keeps its fill/stroke distinctions; only hue is removed. */
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page svg {
            filter: grayscale(1);
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page svg text {
            fill: #000000 !important;
          }
          /* Styled arithmetic containers use native neutral vector paint in B/W.
             Keep classic output unchanged; never distort measurement SVGs. */
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page [data-graphic-style]:not([data-graphic-style="classic"]) svg {
            filter: none;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page [data-graphic-style]:not([data-graphic-style="classic"]) svg [stroke] {
            stroke: #222222;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page [data-graphic-style]:not([data-graphic-style="classic"]) svg:not([data-illustrated-object]) :is(rect, path, polygon)[fill]:not([fill="none"]) {
            fill: #ffffff;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page [data-graphic-style]:not([data-graphic-style="classic"]) svg circle[fill="#334155"] { fill: #333333; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page [data-graphic-style]:not([data-graphic-style="classic"]) svg circle[fill="#cbd5e1"] { fill: #cccccc; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page [data-graphic-style-type="rechendreiecke"]:not([data-graphic-style="classic"]) svg circle[fill="#eff6ff"] { fill: #ffffff; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page [data-illustrated-object] [data-instructional-core] path[fill="#f1f5f9"] { fill: #f1f1f1; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page [data-illustrated-object] [data-instructional-core] [fill="#eff6ff"] { fill: #ffffff; }
          /* Puzzle SVGs have an exclusively neutral palette already. Preserve searchable
             vector text instead of rasterizing their letters through a grayscale filter. */
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .arbeitsblatt-page [data-local-puzzle] svg {
            filter: none;
          }
          /* Neutralize tinted UI grays without erasing light/dark task fills. */
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-50"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-50"] { background-color: #fafafa !important; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-100"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-100"] { background-color: #f5f5f5 !important; }

          /* Phase 4: Print rules for A5 half-sheet, A6 duplex flashcards, fold strip, scale bar, inclusion */
          [data-task-micro-toolbar="true"] {
            display: none !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-print-format="a5_half"] header,
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-print-format="a6_cards"] header {
            display: flex !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-print-format="a5_half"] {
            height: 1040px !important;
            max-height: 1040px !important;
            min-height: 0 !important;
            overflow: hidden !important;
            break-after: avoid !important;
            page-break-after: avoid !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-print-format="a5_half"] [data-a5-half] {
            height: 500px !important;
            max-height: 500px !important;
            overflow: hidden !important;
            padding: 12px 18px !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-print-format="a6_cards"] .arbeitsblatt-page {
            height: 1040px !important;
            max-height: 1040px !important;
            min-height: 0 !important;
            overflow: hidden !important;
            padding: 12px !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-print-format="a6_cards"] [data-card-side] {
            min-height: 465px !important;
            max-height: 480px !important;
            overflow: hidden !important;
            padding: 16px !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-fold-solution-strip="true"] {
            color: #000000 !important;
            border-left: 1.5px dashed #111111 !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-scale-check-bar="true"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-self-check-bar="true"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-parent-footer],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-qr-self-check="true"] {
            color: #111111 !important;
            border-color: #333333 !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-qr-self-check="true"] svg {
            display: block !important;
            shape-rendering: crispEdges !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]):has([data-batch-print-page="true"]) {
            display: block !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-batch-print-page="true"] {
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            visibility: visible !important;
            position: relative !important;
            width: 100% !important;
            max-width: 100% !important;
            height: 1040px !important;
            max-height: 1040px !important;
            min-height: 0 !important;
            overflow: hidden !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            box-shadow: none !important;
            background: #ffffff !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-batch-print-page="true"] + [data-batch-print-page="true"] {
            break-before: page !important;
            page-break-before: always !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-inclusion-mode="lrs"] {
            letter-spacing: 0.03em !important;
            line-height: 1.6 !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area]) [data-inclusion-mode="large_print"] {
            font-size: 1.12em !important;
            line-height: 1.6 !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-200"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-200"] { background-color: #e5e5e5 !important; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-300"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-300"] { background-color: #d4d4d4 !important; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-400"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-400"] { background-color: #a3a3a3 !important; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-500"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-500"] { background-color: #737373 !important; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-600"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-600"] { background-color: #525252 !important; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-700"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-700"] { background-color: #404040 !important; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-800"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-800"] { background-color: #262626 !important; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-900"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-900"] { background-color: #171717 !important; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-slate-950"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-gray-950"] { background-color: #0a0a0a !important; }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-emerald-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-blue-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-green-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-teal-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-cyan-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-indigo-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-purple-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-violet-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-amber-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-yellow-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-red-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-orange-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-pink-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="bg-rose-"] {
            background-color: #ffffff !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-emerald-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-blue-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-green-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-teal-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-cyan-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-indigo-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-purple-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-violet-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-amber-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-yellow-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-red-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-orange-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-pink-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-rose-"],
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] [class*="border-slate-"] {
            border-color: #000000 !important;
          }
          :is([id="arbeitsblatt-print-area"], [data-worksheet-print-area])[data-color-mode="bw"] .task-illustration {
            filter: grayscale(100%) !important;
            -webkit-filter: grayscale(100%) !important;
          }
        }
      `}</style>
  )
}
