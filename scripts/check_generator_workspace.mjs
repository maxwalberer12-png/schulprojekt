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

  if (activeCount === 0) errors.push('No visible printable pages')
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
  let pageCount = pageObjCount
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
  const outDir = path.resolve('scratch/generator-ui')
  fs.mkdirSync(outDir, { recursive: true })
  // Never let a stale success file masquerade as this attempt's result.
  fs.writeFileSync(path.join(outDir, 'latest-attempt.json'), JSON.stringify({status: 'running', startedAt: new Date().toISOString()}))
  const chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, '--disable-gpu', '--no-sandbox', 'about:blank'], {windowsHide: true, stdio: 'ignore'})
  let ws
  const results = {viewports: {}, interactions: {}, printModes: {}, generatedAt: null}
  try {
    let targets
    for (let i = 0; i < 80; i++) {
      try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.some(t => t.type === 'page')) break } catch {}
      await new Promise(r => setTimeout(r, 100))
    }
    const target = targets?.find(t => t.type === 'page')
    assert(target, 'Chrome page unavailable')
    ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => {ws.onopen = resolve; ws.onerror = reject})
    const cdp = new CDPClient(ws)
    await cdp.send('Page.enable'); await cdp.send('Runtime.enable')
    const sleep = ms => new Promise(r => setTimeout(r, ms))
    const wait = async (expression, label = expression) => {
      for (let i = 0; i < 200; i++) { if (await cdp.eval(expression)) return; await sleep(150) }
      const diagnostic = await cdp.eval(`({url:location.pathname, printArea:document.querySelector('#arbeitsblatt-print-area')?.dataset, statuses:[...document.querySelectorAll('[role="status"],[role="alert"]')].map(e=>e.textContent), buttons:[...document.querySelectorAll('button')].filter(b=>/generier|aktualisier/i.test(b.textContent)).map(b=>({text:b.textContent,disabled:b.disabled}))})`)
      throw new Error('Timed out: ' + label + '\n' + JSON.stringify(diagnostic))
    }
    const ready = () => wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady === 'true'`, 'worksheet print-ready')
    const clickText = async text => {
      await wait(`(() => {const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}); return !!b && Object.keys(b).some(k=>k.startsWith('__reactProps$') && typeof b[k]?.onClick==='function')})()`, 'hydrated action: ' + text)
      assert.equal(await cdp.eval(`(() => {const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === ${JSON.stringify(text)}); if (!b || b.disabled) return false; b.click(); return true})()`), true, 'Missing button: ' + text)
      await sleep(250)
    }
    const keyboardClick = async text => {
      await wait(`(() => {const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}); return !!b && Object.keys(b).some(k=>k.startsWith('__reactProps$') && typeof b[k]?.onClick==='function')})()`, 'hydrated keyboard action: ' + text)
      assert.equal(await cdp.eval(`(() => {const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === ${JSON.stringify(text)}); if (!b || b.disabled) return false; b.focus(); return document.activeElement === b})()`), true, 'Focusable action: ' + text)
      await cdp.send('Page.bringToFront')
      await cdp.send('Input.dispatchKeyEvent', {type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32})
      await cdp.send('Input.dispatchKeyEvent', {type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32})
      await sleep(300)
    }
    const screenState = () => cdp.eval(`(() => {
      const sheet = document.querySelector('.arbeitsblatt-page:not(.math-measure-only):not([data-screen-hidden="true"])') || document.querySelector('[data-blank-a4]');
      const s = document.querySelector('.generator-settings'); if (!sheet || !s) return null;
      const r = sheet.getBoundingClientRect(), sr = s.getBoundingClientRect(), old = s.scrollTop;
      s.scrollTop = s.scrollHeight; const after = sheet.getBoundingClientRect(); s.scrollTop = old;
      return {viewport:[innerWidth,innerHeight], sheet:{x:r.x,y:r.y,w:r.width,h:r.height}, afterScrollSheet:{x:after.x,y:after.y}, doc:{scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}, sidebar:{x:sr.x,y:sr.y,width:sr.width,height:sr.height,clientHeight:s.clientHeight,scrollHeight:s.scrollHeight}};
    })()`)
    const taskContents = () => cdp.eval(`([...document.querySelectorAll('[data-math-view="student"]:not(.math-measure-only) .task-block')].map(e => ({id:e.dataset.taskId,type:e.dataset.taskType || '',count:Number(e.dataset.taskItemCount),text:e.textContent})))`)
    console.log('Checking actual worksheet geometry at three viewport sizes...')
    for (const [width, height] of [[1440, 900], [1280, 720], [390, 844]]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false})
      await cdp.send('Page.navigate', {url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert'})
      await wait(`!!document.querySelector('.generator-settings') && (!!document.querySelector('[data-blank-a4]') || document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady === 'true')`, 'normal generator route')
      await wait(`(() => {const sheet=document.querySelector('.arbeitsblatt-page:not(.math-measure-only):not([data-screen-hidden="true"])') || document.querySelector('[data-blank-a4]');const columns=document.querySelector('.generator-columns');return !!sheet && sheet.getBoundingClientRect().width>0 && !!columns && getComputedStyle(columns).display==='grid'})()`, 'hydrated and measured workspace layout')
      await sleep(200)
      const state = await screenState()
      assert(state, 'Worksheet and settings must exist')
      const check = inspectWorkspaceGeometry(state)
      assert.equal(check.valid, true, `${width}x${height}: ${check.errors.join('; ')}`)
      results.viewports[`${width}x${height}`] = state
      fs.writeFileSync(path.join(outDir, `viewport-${width}.png`), Buffer.from((await cdp.send('Page.captureScreenshot', {format:'png'})).data,'base64'))
    }
    await cdp.send('Emulation.setDeviceMetricsOverride', {width:1440,height:900,deviceScaleFactor:1,mobile:false})
    await cdp.send('Page.navigate', {url:getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert'})
    await wait(`!!document.querySelector('[data-blank-a4]')`, 'blank entry worksheet')
    await clickText('Arbeitsblatt generieren')
    await ready()
    await clickText('Mehrere DIN-A4-Seiten')
    await ready()
    const input = 'input[type="number"][aria-label^="Anzahl "]'
    const setCount = async count => {
      assert.equal(await cdp.eval(`(() => {const e=document.querySelector(${JSON.stringify(input)}); if(!e) return false; e.focus(); e.select(); return true})()`), true)
      await cdp.send('Input.insertText',{text:String(count)})
      await wait(`document.querySelector(${JSON.stringify(input)})?.value === ${JSON.stringify(String(count))}`)
      await sleep(550); await ready()
    }
    await setCount(1)
    const before = await taskContents()
    assert.equal(before[0].count, 1, 'Actual rendered first block has one item')
    await setCount(2); await setCount(1)
    assert.deepEqual(await taskContents(), before, 'Shrink/restore preserves task content, order and identifiers')
    await setCount(24)
    await wait(`document.querySelectorAll('[data-math-view="student"]:not(.math-measure-only)').length > 1`, 'genuine multiple student pages')
    await ready()
    const student = await taskContents()
    assert.equal(student.filter(t=>t.id===student[0].id).reduce((sum,t)=>sum+t.count,0),24,'All requested items retained across continuation fragments')
    assert.equal(await cdp.eval(`(() => {const b=document.querySelector('button[aria-label="Nächste Seite"]'); if(!b || b.disabled) return false; b.click(); return true})()`), true)
    await sleep(200)
    const screenPage = () => cdp.eval(`document.querySelector('.arbeitsblatt-page:not(.math-measure-only):not([data-screen-hidden="true"])')?.dataset.mathPageIndex`)
    const selectedPage = await screenPage()
    assert.equal(selectedPage,'2')
    await keyboardClick('Lösungsblatt')
    await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathActiveView === 'solution'`)
    assert.equal(await screenPage(), selectedPage, 'Keyboard view toggle preserves page selection')
    await ready()
    const solution = await cdp.eval(`([...document.querySelectorAll('[data-math-view="solution"]:not(.math-measure-only) .task-block')].map(e => ({id:e.dataset.taskId,type:e.dataset.taskType || '',count:Number(e.dataset.taskItemCount)})))`)
    assert.deepEqual(solution, student.map(({id,type,count})=>({id,type,count})), 'Student/solution task identities, order and counts match')
    await keyboardClick('Schülerblatt'); await ready()
    assert.equal(await screenPage(),selectedPage)
    results.interactions = {cacheRetained:true, keyboardViewToggle:true, preservedPage:selectedPage, studentTasks:student.map(({id,type,count})=>({id,type,count}))}
    assert.equal(await cdp.eval(`(() => {const b=document.querySelector('button[title="Schwarz-Weiß druckoptimiert für Schulkopierer"]'); if(!b) return false; b.click(); return true})()`),true)
    await wait(`document.querySelector('button[title="Schwarz-Weiß druckoptimiert für Schulkopierer"]')?.getAttribute('aria-pressed') === 'true'`)
    await ready()
    const printState = () => cdp.eval(`(() => {
      const area=document.getElementById('arbeitsblatt-print-area');
      return [...area.querySelectorAll('.arbeitsblatt-page')].map(p=>{
        const r=p.getBoundingClientRect(), c=getComputedStyle(p), main=p.querySelector('.math-page-main'), footer=p.querySelector('.arbeitsblatt-footer');
        return {view:p.dataset.mathView,pageIndex:p.dataset.mathPageIndex,display:c.display,visibility:c.visibility,width:r.width,height:r.height,mainHeight:main?.getBoundingClientRect().height || 0,footerHeight:footer?.getBoundingClientRect().height || 0,mainScrollWidth:main?.scrollWidth,mainClientWidth:main?.clientWidth,measureOnly:p.classList.contains('math-measure-only'), tasks:[...p.querySelectorAll('.task-block')].map(t=>({id:t.dataset.taskId,type:t.dataset.taskType})),childOverflows:[...p.querySelectorAll('.task-block')].filter(t=>{const q=t.getBoundingClientRect(); return q.width && (q.right>r.right+1 || q.left<r.left-1 || q.bottom>r.bottom+1 || q.top<r.top-1)}).map(t=>t.dataset.taskId)};
      });
    })()`)
    for (const mode of ['student','solution','both']) {
      await cdp.send('Emulation.setEmulatedMedia',{media:''})
      await clickText(mode==='student' ? 'Schülerblatt' : 'Lösungsblatt')
      assert.equal(await cdp.eval(`(() => {const e=document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]'); if(!e)return false; if(e.checked!==${mode==='both'})e.click(); return e.checked===${mode==='both'}})()`),true)
      await ready()
      await cdp.send('Emulation.setEmulatedMedia',{media:'print'})
      await sleep(250)
      const pages = await printState()
      const geometry = inspectPrintPageGeometry(pages,mode)
      assert.equal(geometry.valid,true,`${mode} print geometry: ${geometry.errors.join('; ')}`)
      const expected = pages.filter(p=>!p.measureOnly && (mode==='both' || p.view===mode))
      assert.equal(geometry.activeCount,expected.length,`${mode}: all requested pages visible`)
      const hidden = await cdp.eval(`([...document.querySelectorAll('nav,header,aside,button,.generator-settings,.preview-extras')].filter(e=>e.getClientRects().length && getComputedStyle(e).visibility!=='hidden').map(e=>e.tagName))`)
      assert.deepEqual(hidden,[],'Shell/actions must not paint in print mode')
      const colors = await cdp.eval(String.raw`(() => {
        const bad=[], area=document.getElementById('arbeitsblatt-print-area'); let textCount=0;
        const rgb=s=>{const m=s?.match(/rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);return m?m.slice(1).map(Number):null};
        const mono=a=>!a || Math.max(...a)-Math.min(...a)<=5;
        const lum=a=>a.map(v=>{const s=v/255;return s<=0.04045?s/12.92:((s+0.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[0.2126,0.7152,0.0722][i],0);
        const bg=e=>{for(let p=e;p;p=p.parentElement){const c=getComputedStyle(p).backgroundColor;if(c!=='transparent' && c!=='rgba(0, 0, 0, 0)')return rgb(c)||[255,255,255]}return [255,255,255]};
        for(const e of area.querySelectorAll('*')) {
          const s=getComputedStyle(e); if(!e.getClientRects().length || s.visibility==='hidden' || s.display==='none')continue;
          const label=e.tagName+':'+(e.textContent||'').slice(0,25);
          const ownText=[...e.childNodes].some(n=>n.nodeType===3 && n.textContent.trim());
          if(ownText){textCount++;const fg=rgb(s.color),background=bg(e);const ratio=(Math.max(lum(fg||[0,0,0]),lum(background))+0.05)/(Math.min(lum(fg||[0,0,0]),lum(background))+0.05); if(!mono(fg)||ratio<4.5)bad.push({label,color:s.color,contrast:ratio})}
          for(const side of ['Top','Right','Bottom','Left'])if(parseFloat(s['border'+side+'Width'])>0 && !mono(rgb(s['border'+side+'Color'])))bad.push({label,border:s['border'+side+'Color']});
          if(e instanceof SVGElement && !getComputedStyle(e.closest('svg')).filter.includes('grayscale(1)'))for(const k of ['fill','stroke']){const a=rgb(s[k]);if(a && !mono(a))bad.push({label,property:k,value:s[k]})}
        }
        return {textCount,violations:bad};
      })()`)
      assert(colors.textCount>0,'Non-vacuous visible text contrast check')
      assert.equal(colors.violations.length,0,`${mode} B/W: ${JSON.stringify(colors.violations.slice(0,10))}`)
      const pdf = Buffer.from((await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false})).data,'base64')
      fs.writeFileSync(path.join(outDir,`${mode}-attempt.pdf`),pdf)
      fs.writeFileSync(path.join(outDir,`${mode}-attempt.json`),JSON.stringify({pages,geometry,colors},null,2))
      const pdfCheck=inspectPdfGeometry(pdf,geometry.activeCount)
      assert.equal(pdfCheck.valid,true,`${mode} PDF: ${pdfCheck.errors.join('; ')}`)
      fs.writeFileSync(path.join(outDir,`${mode}.pdf`),pdf)
      fs.writeFileSync(path.join(outDir,`print-${mode}.png`),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})).data,'base64'))
      results.printModes[mode]={geometry,colors,pdf:pdfCheck,artifact:`scratch/generator-ui/${mode}.pdf`}
      console.log(`PASS ${mode}: ${geometry.activeCount} physical A4 pages, identity/geometry/contrast checked`)
    }
    results.generatedAt=new Date().toISOString()
    fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(results,null,2))
    fs.writeFileSync(path.join(outDir,'latest-attempt.json'),JSON.stringify({status:'passed',generatedAt:results.generatedAt}))
    console.log('PASS generator workspace: three viewports, real keyboard/cache/multipage behavior, three print modes and PDFs')
    return results
  } catch (error) {
    fs.writeFileSync(path.join(outDir,'latest-attempt.json'),JSON.stringify({status:'failed',error:String(error),at:new Date().toISOString()}))
    throw error
  } finally {
    ws?.close(); chrome.kill()
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  main().catch(err => {console.error(err); process.exitCode=1})
}
