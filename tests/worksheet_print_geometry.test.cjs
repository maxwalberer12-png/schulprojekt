const assert = require('node:assert/strict')

async function main() {
  console.log('Running worksheet_print_geometry.test.cjs...')
  const mod = await import('../scripts/check_generator_workspace.mjs')

  assert.equal(typeof mod.inspectPdfGeometry, 'function', 'inspectPdfGeometry must be exported')
  assert.equal(typeof mod.inspectWorkspaceGeometry, 'function', 'inspectWorkspaceGeometry must be exported')
  assert.equal(typeof mod.inspectPrintPageGeometry, 'function', 'inspectPrintPageGeometry must be exported')
  assert.equal(typeof mod.inspectMonochromeContrast, 'function', 'inspectMonochromeContrast must be exported')

  // ── 1. inspectPdfGeometry ──────────────────────────────────────────
  const validPdf4Pages = [
    '%PDF-1.4',
    '1 0 obj << /Type /Pages /Count 4 >> endobj',
    '2 0 obj << /Type /Page /Parent 1 0 R /MediaBox [0 0 594.95996 841.91998] >> endobj',
    '3 0 obj << /Type /Page /Parent 1 0 R /MediaBox [0 0 594.95996 841.91998] >> endobj',
    '4 0 obj << /Type /Page /Parent 1 0 R /MediaBox [0 0 594.95996 841.91998] >> endobj',
    '5 0 obj << /Type /Page /Parent 1 0 R /MediaBox [0 0 594.95996 841.91998] >> endobj',
  ].join('\n')

  const pdfOk = mod.inspectPdfGeometry(validPdf4Pages, 4)
  assert.equal(pdfOk.valid, true, '4-page A4 PDF should be valid: ' + JSON.stringify(pdfOk.errors))
  assert.equal(pdfOk.pageCount, 4)
  assert.equal(pdfOk.expectedPages, 4)
  assert.equal(pdfOk.mediaBoxes.length, 4)

  const pdfExtraBlankPage = mod.inspectPdfGeometry(validPdf4Pages + '\n6 0 obj << /Type /Page /MediaBox [0 0 594.96 841.92] >> endobj', 4)
  assert.equal(pdfExtraBlankPage.valid, false, 'Extra 5th physical page when 4 expected must fail')
  assert(pdfExtraBlankPage.errors.some(e => /page count|Seitenanzahl/i.test(e)), 'Should report page count mismatch')

  const pdfLetterMediaBox = mod.inspectPdfGeometry(
    '1 0 obj << /Type /Page /MediaBox [0 0 612 792] >> endobj',
    1
  )
  assert.equal(pdfLetterMediaBox.valid, false, 'US Letter MediaBox [0 0 612 792] must fail A4 portrait check')
  assert(pdfLetterMediaBox.errors.some(e => /MediaBox|A4/i.test(e)), 'Should report non-A4 MediaBox')

  const pdfEmpty = mod.inspectPdfGeometry('%PDF-1.4', 1)
  assert.equal(pdfEmpty.valid, false, 'Empty PDF without /Type /Page must fail')

  // ── 2. inspectWorkspaceGeometry ────────────────────────────────────
  const desktopValid = mod.inspectWorkspaceGeometry({
    viewport: [1440, 900],
    sheet: { x: 765, y: 82, w: 550, h: 777 },
    afterScrollSheet: { x: 765, y: 82 },
    doc: { scrollWidth: 1440, scrollHeight: 900 },
    sidebar: { x: 240, y: 64, width: 320, height: 811, clientHeight: 811, scrollHeight: 1134 },
  })
  assert.equal(desktopValid.valid, true, 'Valid 1440x900 desktop workspace should pass: ' + JSON.stringify(desktopValid.errors))

  const laptopValid = mod.inspectWorkspaceGeometry({
    viewport: [1280, 720],
    sheet: { x: 648, y: 82, w: 423, h: 598 },
    afterScrollSheet: { x: 648, y: 82 },
    doc: { scrollWidth: 1280, scrollHeight: 720 },
    sidebar: { x: 80, y: 64, width: 320, height: 631, clientHeight: 631, scrollHeight: 1256 },
  })
  assert.equal(laptopValid.valid, true, 'Valid 1280x720 desktop workspace should pass: ' + JSON.stringify(laptopValid.errors))

  const mobileValid = mod.inspectWorkspaceGeometry({
    viewport: [390, 844],
    sheet: { x: 37.5, y: 366, w: 315, h: 445 },
    afterScrollSheet: { x: 37.5, y: 366 },
    doc: { scrollWidth: 390, scrollHeight: 844 },
    sidebar: { x: 12, y: 64, width: 366, height: 260, clientHeight: 260, scrollHeight: 980 },
  })
  assert.equal(mobileValid.valid, true, 'Valid 390x844 mobile stacked workspace should pass: ' + JSON.stringify(mobileValid.errors))

  const overflowWorkspace = mod.inspectWorkspaceGeometry({
    viewport: [1440, 900],
    sheet: { x: 765, y: 82, w: 720, h: 900 },
    afterScrollSheet: { x: 765, y: 120 },
    doc: { scrollWidth: 1520, scrollHeight: 980 },
    sidebar: { x: 240, y: 64, width: 400, height: 811, clientHeight: 811, scrollHeight: 800 },
  })
  assert.equal(overflowWorkspace.valid, false, 'Workspace with viewport overflow and moving sheet must fail')
  assert(overflowWorkspace.errors.length >= 4, 'Should catch sheet bounds, doc overflow, scroll shift, and sidebar geometry')

  const mobileUnstacked = mod.inspectWorkspaceGeometry({
    viewport: [390, 844],
    sheet: { x: 200, y: 80, w: 180, h: 250 },
    afterScrollSheet: { x: 200, y: 80 },
    doc: { scrollWidth: 390, scrollHeight: 844 },
    sidebar: { x: 12, y: 64, width: 180, height: 260, clientHeight: 260, scrollHeight: 980 },
  })
  assert.equal(mobileUnstacked.valid, false, 'Mobile layout that is not stacked below settings must fail')

  // ── 3. inspectPrintPageGeometry ────────────────────────────────────
  const samplePrintPages = [
    {
      view: 'student',
      pageIndex: '1',
      display: 'flex',
      visibility: 'visible',
      width: 703,
      height: 1040,
      mainHeight: 910,
      footerHeight: 24,
      mainClientWidth: 703,
      mainScrollWidth: 703,
      childOverflows: [],
      mathPrintReady: 'true',
      layoutErrors: [],
      measureOnly: false,
    },
    {
      view: 'student',
      pageIndex: '2',
      display: 'flex',
      visibility: 'visible',
      width: 703,
      height: 1040,
      mainHeight: 640,
      footerHeight: 24,
      mainClientWidth: 703,
      mainScrollWidth: 703,
      childOverflows: [],
      mathPrintReady: 'true',
      layoutErrors: [],
      measureOnly: false,
    },
    {
      view: 'solution',
      pageIndex: '1',
      display: 'flex',
      visibility: 'visible',
      width: 703,
      height: 1040,
      mainHeight: 890,
      footerHeight: 24,
      mainClientWidth: 703,
      mainScrollWidth: 703,
      childOverflows: [],
      mathPrintReady: 'true',
      layoutErrors: [],
      measureOnly: false,
    },
    {
      view: 'solution',
      pageIndex: '2',
      display: 'flex',
      visibility: 'visible',
      width: 703,
      height: 1040,
      mainHeight: 620,
      footerHeight: 24,
      mainClientWidth: 703,
      mainScrollWidth: 703,
      childOverflows: [],
      mathPrintReady: 'true',
      layoutErrors: [],
      measureOnly: false,
    },
    {
      view: 'measure',
      pageIndex: '0',
      display: 'none',
      visibility: 'hidden',
      width: 703,
      height: 0,
      mainHeight: 0,
      footerHeight: 0,
      mainClientWidth: 703,
      mainScrollWidth: 703,
      childOverflows: [],
      mathPrintReady: 'true',
      layoutErrors: [],
      measureOnly: true,
    },
  ]

  const printBothOk = mod.inspectPrintPageGeometry(samplePrintPages, 'both')
  assert.equal(printBothOk.valid, true, 'Valid 4-page both mode should pass: ' + JSON.stringify(printBothOk.errors))
  assert.equal(printBothOk.activeCount, 4)

  const studentOnlyPages = samplePrintPages.map(p =>
    p.view === 'solution' ? { ...p, display: 'none' } : p
  )
  const printStudentOk = mod.inspectPrintPageGeometry(studentOnlyPages, 'student')
  assert.equal(printStudentOk.valid, true, 'Valid student-only print mode should pass: ' + JSON.stringify(printStudentOk.errors))
  assert.equal(printStudentOk.activeCount, 2)

  const printStudentLeak = mod.inspectPrintPageGeometry(samplePrintPages, 'student')
  assert.equal(printStudentLeak.valid, false, 'Solution page visible in student-only print mode must fail')

  const printVerticalOverflow = mod.inspectPrintPageGeometry([
    {
      ...samplePrintPages[0],
      mainHeight: 1025,
      footerHeight: 28,
    },
  ], 'student')
  assert.equal(printVerticalOverflow.valid, false, 'Occupied height > 1040px must fail')

  const printHorizontalOverflow = mod.inspectPrintPageGeometry([
    {
      ...samplePrintPages[0],
      mainScrollWidth: 740,
      childOverflows: ['svg.w-full (right +37px)'],
    },
  ], 'student')
  assert.equal(printHorizontalOverflow.valid, false, 'Horizontal scrollWidth or child overflow must fail')

  // ── 4. inspectMonochromeContrast ───────────────────────────────────
  const bwOk = mod.inspectMonochromeContrast({
    colorModeAttr: 'bw',
    bwButtonPressed: 'true',
    colorButtonPressed: 'false',
    coloredFillCount: 0,
    svgStrokeCount: 12,
  })
  assert.equal(bwOk.valid, true, 'Valid monochrome state should pass: ' + JSON.stringify(bwOk.errors))

  const bwInvalid = mod.inspectMonochromeContrast({
    colorModeAttr: 'color',
    bwButtonPressed: 'false',
    colorButtonPressed: 'true',
    coloredFillCount: 4,
    svgStrokeCount: 0,
  })
  assert.equal(bwInvalid.valid, false, 'Invalid monochrome state with colored fills must fail')
  assert(bwInvalid.errors.length >= 3)

  // Fail closed: invisible/absent pages and bare MediaBox metadata are not exports.
  assert.equal(mod.inspectPrintPageGeometry([], 'student').valid, false, 'Empty print job must fail')
  assert.equal(mod.inspectPrintPageGeometry(samplePrintPages.map(p => ({...p, display: 'none'})), 'both').valid, false, 'All-hidden print job must fail')
  assert.equal(mod.inspectPdfGeometry('%PDF-1.4 /MediaBox [0 0 595.28 841.89]', 1).valid, false, 'MediaBox without a Page object is not a page')

  console.log('ALL WORKSHEET PRINT GEOMETRY UNIT TESTS PASSED')

  // Browser/PDF acceptance is deliberately separate from synthetic unit fixtures.
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
