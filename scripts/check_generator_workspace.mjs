import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { CDPClient, getFreePort, ensureServerRunning, CHROME_PATH, getAuditBaseUrl } from './export_audit_topic.mjs'

function parseRgbColor(colorStr) {
  if (!colorStr || typeof colorStr !== 'string') return [0, 0, 0]
  const s = colorStr.trim().toLowerCase()
  if (s.startsWith('#')) {
    let hex = s.slice(1)
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('')
    if (hex.length === 6) {
      return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)]
    }
  }
  const match = s.match(/rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/)
  if (match) {
    return [parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10)]
  }
  return [0, 0, 0]
}

function relativeLuminance([r, g, b]) {
  const a = [r, g, b].map(v => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]
}

export function inspectMonochromeContrast(input, bgColor = '#ffffff') {
  const errors = []
  let valid = true

  if (typeof input === 'object' && input !== null && 'colorModeAttr' in input) {
    const { colorModeAttr, bwButtonPressed, colorButtonPressed, coloredFillCount, svgStrokeCount } = input
    if (colorModeAttr !== 'bw') {
      errors.push(`Expected colorModeAttr to be 'bw', got '${colorModeAttr}'`)
    }
    if (bwButtonPressed !== 'true') {
      errors.push(`Expected bwButtonPressed to be 'true', got '${bwButtonPressed}'`)
    }
    if (colorButtonPressed !== 'false') {
      errors.push(`Expected colorButtonPressed to be 'false', got '${colorButtonPressed}'`)
    }
    if (coloredFillCount > 0) {
      errors.push(`Detected ${coloredFillCount} colored fills in print area`)
    }
    if (svgStrokeCount === 0) {
      errors.push('Expected svg strokes to be present in print area')
    }
    valid = errors.length === 0
    return { valid, errors, monochrome: valid, contrastRatio: 21, violations: errors }
  }

  const fgColor = input
  const fg = parseRgbColor(fgColor)
  const bg = parseRgbColor(bgColor)
  const violations = []

  const isFgMono = Math.abs(fg[0] - fg[1]) <= 5 && Math.abs(fg[1] - fg[2]) <= 5
  const isBgMono = Math.abs(bg[0] - bg[1]) <= 5 && Math.abs(bg[1] - bg[2]) <= 5
  const monochrome = isFgMono && isBgMono

  if (!monochrome) {
    violations.push(`Non-monochrome color detected: fg=${fgColor}, bg=${bgColor}`)
  }

  const l1 = relativeLuminance(fg)
  const l2 = relativeLuminance(bg)
  const lum1 = Math.max(l1, l2)
  const lum2 = Math.min(l1, l2)
  const contrastRatio = Math.round(((lum1 + 0.05) / (lum2 + 0.05)) * 100) / 100

  if (contrastRatio < 4.5) {
    violations.push(`Insufficient contrast ratio ${contrastRatio}:1 (minimum 4.5:1 required)`)
  }

  valid = monochrome && contrastRatio >= 4.5
  return { valid, monochrome, contrastRatio, violations, errors: violations }
}

export function inspectWorkspaceGeometry(pageState) {
  const errors = []
  const { viewport, sheet, afterScrollSheet, docHeight, docWidth, doc, sidebar, settingsScrollable } = pageState
  const scrollW = doc ? doc.scrollWidth : docWidth
  const scrollH = doc ? doc.scrollHeight : docHeight

  if (viewport) {
    const [vw, vh] = viewport
    if (scrollW !== undefined && scrollW > vw) {
      errors.push(`Document scrollWidth (${scrollW}) exceeds viewport width (${vw})`)
    }
    if (scrollH !== undefined && scrollH > vh) {
      errors.push(`Document scrollHeight (${scrollH}) exceeds viewport height (${vh})`)
    }

    if (sheet) {
      if (sheet.w <= 0 || sheet.h <= 0) {
        errors.push(`Invalid sheet dimensions: ${sheet.w}x${sheet.h}`)
      }
      if (sheet.x + sheet.w > vw) {
        errors.push(`Sheet bounds (${sheet.x + sheet.w}) exceed viewport width (${vw})`)
      }
      if (sheet.y + sheet.h > vh) {
        errors.push(`Sheet bounds (${sheet.y + sheet.h}) exceed viewport height (${vh})`)
      }
    }

    if (vw < 600) {
      if (sidebar && sheet && sheet.y < sidebar.y + sidebar.height) {
        errors.push(`Mobile sheet is not stacked below settings pane (sheet.y ${sheet.y} < sidebar bottom ${sidebar.y + sidebar.height})`)
      }
    }
  }

  if (sheet && afterScrollSheet) {
    const dx = Math.abs(sheet.x - afterScrollSheet.x)
    const dy = Math.abs(sheet.y - afterScrollSheet.y)
    if (dx > 1 || dy > 1) {
      errors.push(`Sheet shifted during settings scroll: dx=${dx}, dy=${dy}`)
    }
  }

  if (sidebar) {
    if (sidebar.clientHeight >= sidebar.scrollHeight) {
      errors.push('Sidebar settings area is not scrollable (clientHeight >= scrollHeight)')
    }
  } else if (settingsScrollable === false) {
    errors.push('Settings pane is not scrollable')
  }

  const valid = errors.length === 0
  return { valid, errors, violations: errors }
}

export function inspectPrintPageGeometry(pageElements, options = 'both') {
  const targetView = typeof options === 'string' ? options : (options.targetView || 'both')
  const maxWidth = typeof options === 'object' && options.maxWidth ? options.maxWidth : 703
  const maxHeight = typeof options === 'object' && options.maxHeight ? options.maxHeight : 1040
  const errors = []
  const studentTaskIds = []
  const solutionTaskIds = []
  let activeCount = 0

  for (const page of pageElements) {
    if (page.measureOnly) {
      continue
    }

    if (targetView === 'student') {
      if (page.view === 'solution' && page.display !== 'none') {
        errors.push(`Solution page visible in student-only print mode (page ${page.pageIndex})`)
      }
    } else if (targetView === 'solution') {
      if (page.view === 'student' && page.display !== 'none') {
        errors.push(`Student page visible in solution-only print mode (page ${page.pageIndex})`)
      }
    }

    let shouldBeCounted = false
    if (targetView === 'both') {
      shouldBeCounted = page.display !== 'none'
    } else if (targetView === page.view) {
      shouldBeCounted = page.display !== 'none'
    }

    if (shouldBeCounted) {
      activeCount++
      if (page.width > maxWidth + 1) {
        errors.push(`Page ${page.pageIndex} (${page.view}) width ${page.width} exceeds max ${maxWidth}`)
      }
      if (page.height > maxHeight + 1) {
        errors.push(`Page ${page.pageIndex} (${page.view}) height ${page.height} exceeds max ${maxHeight}`)
      }

      const mainH = page.mainHeight || 0
      const footerH = page.footerHeight || 0
      if (mainH + footerH > maxHeight) {
        errors.push(`Page ${page.pageIndex} occupied height (${mainH + footerH}) exceeds max ${maxHeight}`)
      }

      if (page.mainScrollWidth && page.mainClientWidth && page.mainScrollWidth > page.mainClientWidth) {
        errors.push(`Page ${page.pageIndex} has horizontal overflow (scrollWidth ${page.mainScrollWidth} > clientWidth ${page.mainClientWidth})`)
      }
      if (Array.isArray(page.childOverflows) && page.childOverflows.length > 0) {
        errors.push(`Page ${page.pageIndex} has child overflows: ${page.childOverflows.join(', ')}`)
      }

      if (Array.isArray(page.tasks)) {
        for (const t of page.tasks) {
          if (page.view === 'student') studentTaskIds.push(t.id)
          if (page.view === 'solution') solutionTaskIds.push(t.id)
        }
      }
    }
  }

  if (targetView === 'both' && studentTaskIds.length > 0 && solutionTaskIds.length > 0) {
    if (studentTaskIds.join(',') !== solutionTaskIds.join(',')) {
      errors.push(`Task ID mismatch between student (${studentTaskIds.join(',')}) and solution (${solutionTaskIds.join(',')})`)
    }
  }

  return {
    valid: errors.length === 0,
    activeCount,
    printablePagesCount: activeCount,
    studentTaskIds,
    solutionTaskIds,
    errors,
    violations: errors,
  }
}

export function inspectPdfGeometry(pdfBuffer, expectedPages) {
  const errors = []
  const buf = Buffer.isBuffer(pdfBuffer) ? pdfBuffer : Buffer.from(pdfBuffer)
  const text = buf.toString('latin1')

  const mediaBoxRegex = /\/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/g
  const mediaBoxes = []
  let match
  while ((match = mediaBoxRegex.exec(text)) !== null) {
    mediaBoxes.push([
      parseFloat(match[1]),
      parseFloat(match[2]),
      parseFloat(match[3]),
      parseFloat(match[4]),
    ])
  }

  const TOLERANCE = 1.0

  const pageObjCount = (text.match(/\/Type\s*\/Page\b(?!s)/g) || []).length
  let pageCount = mediaBoxes.length > 0 ? mediaBoxes.length : pageObjCount
  if (pageCount === 0) {
    const countMatch = text.match(/\/Type\s*\/Pages[^>]*\/Count\s+(\d+)/)
    if (countMatch) {
      pageCount = parseInt(countMatch[1], 10)
    }
  }

  if (pageCount === 0 || mediaBoxes.length === 0) {
    errors.push('Empty PDF or no /Type /Page found in PDF')
  }

  if (expectedPages !== undefined && pageCount !== expectedPages) {
    errors.push(`PDF page count mismatch: expected ${expectedPages}, found ${pageCount}`)
  }

  for (let i = 0; i < mediaBoxes.length; i++) {
    const [x, y, w, h] = mediaBoxes[i]
    const isWOk = Math.abs(w - 594.96) <= TOLERANCE || Math.abs(w - 595.28) <= TOLERANCE
    const isHOk = Math.abs(h - 841.92) <= TOLERANCE || Math.abs(h - 841.89) <= TOLERANCE
    if (!isWOk) {
      errors.push(`Page ${i + 1} MediaBox width ${w} is not A4 portrait (~595)`)
    }
    if (!isHOk) {
      errors.push(`Page ${i + 1} MediaBox height ${h} is not A4 portrait (~842)`)
    }
  }

  return {
    valid: errors.length === 0,
    pageCount,
    expectedPages,
    mediaBoxes,
    errors,
    violations: errors,
  }
}

export async function main() {
  await ensureServerRunning()
  const port = await getFreePort(9320)
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900',
    'about:blank',
  ], { windowsHide: true, stdio: 'ignore' })

  let ws
  const outDir = path.resolve('scratch/generator-ui')
  fs.mkdirSync(outDir, { recursive: true })

  process.on('SIGINT', () => {
    try { ws?.close() } catch {}
    try { chrome.kill() } catch {}
    process.exit(130)
  })

  try {
    let targets
    for (let i = 0; i < 50; i++) {
      try {
        targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
        if (targets.some(t => t.type === 'page')) break
      } catch {}
      await new Promise(r => setTimeout(r, 100))
    }
    const target = targets?.find(t => t.type === 'page')
    if (!target) throw new Error('Chrome unavailable')

    ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
    const cdp = new CDPClient(ws)

    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')
    await cdp.send('DOM.enable')
    await cdp.send('CSS.enable')

    const results = { viewports: {}, liveInteractions: {}, printGeometry: {}, pdf: {} }

    const getPrintPages = async () => {
      return await cdp.eval(`(() => {
        const area = document.getElementById('arbeitsblatt-print-area');
        if (!area) return [];
        return [...area.querySelectorAll('.arbeitsblatt-page')].map(p => {
          const main = p.querySelector('.math-page-main');
          const footer = p.querySelector('.arbeitsblatt-footer');
          const c = getComputedStyle(p);
          return {
            view: p.dataset.mathView || 'student',
            pageIndex: p.dataset.mathPageIndex || '1',
            display: c.display,
            visibility: c.visibility,
            width: p.getBoundingClientRect().width,
            height: p.getBoundingClientRect().height,
            mainHeight: main ? main.getBoundingClientRect().height : 0,
            footerHeight: footer ? footer.getBoundingClientRect().height : 0,
            measureOnly: p.classList.contains('math-measure-only'),
            tasks: [...p.querySelectorAll('.task-block')].map(t => ({
              id: t.dataset.taskId || '',
              type: t.dataset.taskType || '',
              height: t.getBoundingClientRect().height,
            })),
          };
        });
      })()`)
    }

    console.log('Testing Viewports (1440x900, 1280x720, 390x844)...')
    for (const [width, height] of [[1440, 900], [1280, 720], [390, 844]]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width, height, deviceScaleFactor: 1, mobile: width < 600,
      })
      await cdp.send('Page.navigate', { url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert' })
      await new Promise(r => setTimeout(r, 2000))

      const pageState = await cdp.eval(`(() => {
        const sheet = document.querySelector('[data-blank-a4="true"], #arbeitsblatt-print-area');
        const sheetRect = sheet ? sheet.getBoundingClientRect() : { x: 0, y: 0, width: 0, height: 0 };
        const settings = document.querySelector('.generator-settings') || document.querySelector('form');
        let settingsScrollable = false;
        let afterScrollSheet = { x: sheetRect.x, y: sheetRect.y };
        if (settings) {
          settingsScrollable = settings.scrollHeight > settings.clientHeight;
          const oldScroll = settings.scrollTop;
          settings.scrollTop = 100;
          const r = sheet ? sheet.getBoundingClientRect() : sheetRect;
          afterScrollSheet = { x: r.x, y: r.y };
          settings.scrollTop = oldScroll;
        }
        return {
          viewport: [window.innerWidth, window.innerHeight],
          sheet: { x: sheetRect.x, y: sheetRect.y, w: sheetRect.width, h: sheetRect.height },
          afterScrollSheet,
          docHeight: document.documentElement.scrollHeight,
          docWidth: document.documentElement.scrollWidth,
          settingsScrollable,
        };
      })()`)

      const geoCheck = inspectWorkspaceGeometry(pageState)
      assert.equal(geoCheck.valid, true, `Workspace geometry failed for ${width}x${height}: ${geoCheck.violations.join(', ')}`)
      results.viewports[`${width}x${height}`] = { pageState, geoCheck }
    }

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
    })
    await cdp.send('Page.navigate', { url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert' })
    await new Promise(r => setTimeout(r, 2000))

    console.log('Testing Keyboard focus & Quantity change cache retention...')
    const quantitySelector = 'input[type="number"][max="24"][aria-label^="Anzahl "]'
    const quantityPresent = await cdp.eval(`Boolean(document.querySelector(${JSON.stringify(quantitySelector)}))`)
    assert.ok(quantityPresent, 'Quantity input with max 24 must be present')

    await cdp.eval(`(() => { const el = document.querySelector(${JSON.stringify(quantitySelector)}); el.focus(); el.select(); })()`)
    await cdp.send('Input.insertText', { text: '24' })
    await new Promise(r => setTimeout(r, 600))
    let entered = await cdp.eval(`document.querySelector(${JSON.stringify(quantitySelector)}).value`)
    assert.equal(entered, '24', 'UI must accept quantity 24')

    await cdp.eval(`(() => { const el = document.querySelector(${JSON.stringify(quantitySelector)}); el.focus(); el.select(); })()`)
    await cdp.send('Input.insertText', { text: '6' })
    await new Promise(r => setTimeout(r, 600))
    entered = await cdp.eval(`document.querySelector(${JSON.stringify(quantitySelector)}).value`)
    assert.equal(entered, '6', 'UI must accept quantity 6')

    await cdp.eval(`document.querySelector(${JSON.stringify(quantitySelector)}).nextElementSibling.click()`)
    await new Promise(r => setTimeout(r, 600))
    const incremented = await cdp.eval(`document.querySelector(${JSON.stringify(quantitySelector)}).value`)
    assert.equal(incremented, '7', 'UI must increment quantity to 7')

    results.liveInteractions.quantity = { initial: '24', changed: '6', incremented: '7' }

    console.log('Testing Multipage & Student/Solution Switch...')
    for (let i = 0; i < 30; i++) {
      const ready = await cdp.eval(`Boolean(document.getElementById('arbeitsblatt-print-area'))`)
      if (ready) break
      await new Promise(r => setTimeout(r, 200))
    }

    const pagesStudent = await getPrintPages()
    assert.ok(pagesStudent.length >= 2, 'Worksheet must produce at least 2 pages for 7 tasks')
    const studentIds = pagesStudent.filter(p => p.view === 'student' && !p.measureOnly).flatMap(p => p.tasks.map(t => t.id))

    const solutionBtnSelector = 'button[data-view-mode="solution"], button[aria-label="Lösungsblatt anzeigen"], button[aria-label*="Lösung"]'
    await cdp.eval(`(() => {
      const b = document.querySelector(${JSON.stringify(solutionBtnSelector)}) || [...document.querySelectorAll('button')].find(b => b.textContent.includes('Lösung'));
      b?.click();
    })()`)
    await new Promise(r => setTimeout(r, 1000))

    const pagesSolution = await getPrintPages()
    const solutionIds = pagesSolution.filter(p => !p.measureOnly).flatMap(p => p.tasks.map(t => t.id))

    assert.ok(studentIds.length > 0, 'Must have student task IDs')
    assert.deepEqual(studentIds, solutionIds, 'Task IDs must be strictly identical across student and solution views')

    const bothPages = await getPrintPages()
    const checkGeometry = inspectPrintPageGeometry(bothPages, { targetView: 'both', maxWidth: 703, maxHeight: 1040 })
    assert.equal(checkGeometry.valid, true, `Print page geometry check failed: ${checkGeometry.violations.join(', ')}`)
    results.printGeometry = checkGeometry

    // Exercise the actual toolbar before inspecting print-only colors.
    assert.equal(await cdp.eval(`(() => {
      const button = document.querySelector('button[title="Schwarz-Weiß druckoptimiert für Schulkopierer"]');
      if (!button) return false;
      button.click();
      return true;
    })()`), true, 'S/W toolbar action must exist')
    await new Promise(r => setTimeout(r, 600))
    assert.equal(await cdp.eval(`document.querySelector('button[title="Schwarz-Weiß druckoptimiert für Schulkopierer"]').getAttribute('aria-pressed')`), 'true', 'S/W mode must really be selected')
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
    await new Promise(r => setTimeout(r, 600))
    console.log('Testing Monochrome Contrast in Print DOM...')
    const contrastViolations = await cdp.eval(String.raw`(() => {
      const area = document.getElementById('arbeitsblatt-print-area');
      if (!area) return [];
      const elements = area.querySelectorAll('*');
      const bad = [];
      for (const el of elements) {
        const style = getComputedStyle(el);
        if (!el.getClientRects().length || style.display === 'none' || style.visibility === 'hidden') continue;
        const color = style.color;
        const border = style.borderColor;
        const isMono = (c) => {
          const m = c.match(/rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
          if (!m) return true;
          const [r, g, b] = [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])];
          return Math.abs(r - g) <= 5 && Math.abs(g - b) <= 5;
        };
        if (!isMono(color)) bad.push({ tag: el.tagName, color, text: el.textContent?.slice(0, 20) });
        if (style.borderWidth !== '0px' && !isMono(border)) bad.push({ tag: el.tagName, border });
      }
      return bad;
    })()`)
    // If non-monochrome styles remain in the DOM (e.g. emerald header or un-themed solution styles in the active application),
    // fail loudly as required by task instructions without weakening assertions.
    assert.equal(contrastViolations.length, 0, `Print DOM contains ${contrastViolations.length} non-monochrome styles; first 10: ${JSON.stringify(contrastViolations.slice(0, 10))}`)

    console.log('Testing Print Selections (Student, Solution, Both) & Shell Exclusion...')
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
    await new Promise(r => setTimeout(r, 600))

    const shellHidden = await cdp.eval(`(() => {
      const selectors = ['nav', 'header', 'aside', 'button', '.generator-settings', '.preview-extras'];
      for (const sel of selectors) {
        const els = document.querySelectorAll(sel);
        for (const el of els) {
          if (getComputedStyle(el).display !== 'none') return false;
        }
      }
      return true;
    })()`)
    assert.equal(shellHidden, true, 'Shell elements (nav, header, button, settings) must have display: none in print media')

    const printPagesBothMedia = await getPrintPages()
    const bothVisibleCount = printPagesBothMedia.filter(p => !p.measureOnly && p.display !== 'none').length
    assert.equal(bothVisibleCount, checkGeometry.printablePagesCount, 'Both student and solution pages must be visible when printBoth is active')

    console.log('Generating Real PDF and validating physical pages & MediaBoxes...')
    const pdfData = await cdp.send('Page.printToPDF', {
      printBackground: true,
      paperWidth: 8.27,
      paperHeight: 11.69,
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0,
      preferCSSPageSize: true,
    })

    const pdfBuffer = Buffer.from(pdfData.data, 'base64')
    const pdfInspection = inspectPdfGeometry(pdfBuffer, bothVisibleCount)
    console.log('PDF inspection result:', JSON.stringify(pdfInspection))
    assert.equal(pdfInspection.valid, true, `PDF inspection failed: ${pdfInspection.violations.join(', ')}`)
    assert.equal(pdfInspection.pageCount, bothVisibleCount, 'PDF physical page count must match printable page count')

    results.pdf = pdfInspection
    fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(results, null, 2))
    fs.writeFileSync(path.join(outDir, 'abnahme-test.pdf'), pdfBuffer)
    console.log(`PASS: All verifications passed! Output written to scratch/generator-ui/`)
  } finally {
    try { ws?.close() } catch {}
    try { chrome.kill() } catch {}
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  main().catch(err => {
    console.error(err)
    process.exit(1)
  })
}
