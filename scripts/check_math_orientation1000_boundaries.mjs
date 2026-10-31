// Focused follow-up: corrected number words and new reasoning in monochrome PDFs.
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { CDPClient, getFreePort, ensureServerRunning, CHROME_PATH, getAuditBaseUrl } from './export_audit_topic.mjs'

await ensureServerRunning()
const out = path.resolve('scratch/lehrplan-ab-roadmap/k3_orientierung/boundaries')
fs.mkdirSync(out, { recursive: true })
const port = await getFreePort(9380), sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, '--disable-gpu', '--no-sandbox', '--window-size=1400,1800', 'about:blank'], { windowsHide: true, stdio: 'ignore' })
let ws
try {
  let target
  for (let i = 0; i < 40; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); if (target) break } catch {}
    await sleep(150)
  }
  if (!target) throw new Error('Chrome unavailable')
  ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
  const cdp = new CDPClient(ws)
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable')
  await cdp.send('Page.navigate', { url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert' })
  for (let i = 0; i < 100; i++) {
    if (await cdp.eval("typeof window.__generateAuditWorksheet==='function'")) break
    await sleep(250)
  }
  const results = []
  for (const kind of ['words', 'reasoning']) {
    const task = await cdp.eval(`(() => {
      const original = Math.random, numbers = [813, 814, 815, 818, 819, 919]; let index = 0;
      try {
        if (${JSON.stringify(kind)} === 'words') Math.random = () => (numbers[index++ % numbers.length] - 101 + 0.5) / 899;
        return window.__generateAuditWorksheet({ grade:3, fach:'Mathematik', thema:'k3_zr1000_orientierung', taskTypes:[${JSON.stringify(kind === 'words' ? 'stellenwert_hze' : 'orientierung_entdecken_k3')}], tasksPerLevel:6, demandMode:'mixed', pageMode:'2 Seiten (Ausführlich)' }).tasks[0];
      } finally { Math.random = original; }
    })()`)
    if (task.items.length !== 6) throw new Error('Missing boundary items')
    await sleep(300)
    if (!await cdp.eval(`(() => {const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('S/W druckoptimiert'));if(!b)return false;b.click();return true})()`)) throw new Error('Missing monochrome switch')
    for (const [view, label] of [['student', 'Schülerblatt'], ['solution', 'Lösungsblatt']]) {
      await cdp.eval(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes(${JSON.stringify(label)}))?.click()`)
      let report
      for (let i = 0; i < 100; i++) {
        await sleep(100)
        report = await cdp.eval(`(() => {
          const area=document.getElementById('arbeitsblatt-print-area'); if(!area)return null;
          return {ready:area.dataset.mathPrintReady, errors:JSON.parse(area.dataset.mathLayoutErrors||'[]'), pages:[...area.querySelectorAll('.arbeitsblatt-page')].filter(p=>p.dataset.mathView===${JSON.stringify(view)}).map(p=>{
            const main=p.querySelector('.math-page-main'), footer=p.querySelector('.arbeitsblatt-footer');
            return {width:main.getBoundingClientRect().width,bottom:footer.getBoundingClientRect().bottom-p.getBoundingClientRect().top,text:main.textContent,items:[...main.querySelectorAll('.task-block')].reduce((n,t)=>n+Number(t.dataset.taskItemCount),0)};
          })};
        })()`)
        if (report?.ready === 'true' && report.pages.length) break
      }
      if (report?.ready !== 'true' || report.errors.length || report.pages.reduce((n,p)=>n+p.items,0) !== 6) throw new Error('Boundary layout failed: ' + JSON.stringify(report))
      if (report.pages.some(p => Math.abs(p.width - 703) > 1 || p.bottom > 1123)) throw new Error('A4 boundary exceeded')
      const text = report.pages.map(p => p.text).join(' ')
      if (kind === 'words') for (const item of task.items) {
        if (text.includes(item.zahlwort) !== (view === 'solution')) throw new Error('Wrong word visibility: ' + item.zahlwort)
      }
      const pdf = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true })
      fs.writeFileSync(path.join(out, `${kind}-${view}-bw.pdf`), Buffer.from(pdf.data, 'base64'))
      results.push({ kind, view, pages: report.pages.length, items: 6, words: kind === 'words' ? task.items.map(x => x.zahlwort) : undefined })
    }
  }
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2))
  console.log('PASS: six corrected word boundaries and six mixed reasoning items; monochrome pupil/solution A4 and PDF')
} finally { ws?.close(); chrome.kill() }
