const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { CHROME_PATH, CDPClient, getFreePort, ensureServerRunning, getAuditBaseUrl } = require('../scripts/export_audit_topic.mjs')

function parseRgb(color) {
  if (!color || color === 'transparent') return null
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (!m) return null
  return [Number(m[1]), Number(m[2]), Number(m[3])]
}

function isColorful([r, g, b], threshold = 18) {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  return max - min > threshold
}

function relativeLuminance([r, g, b]) {
  const a = [r, g, b].map(v => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722
}

function contrastRatio(rgb1, rgb2) {
  const lum1 = relativeLuminance(rgb1)
  const lum2 = relativeLuminance(rgb2)
  const brightest = Math.max(lum1, lum2)
  const darkest = Math.min(lum1, lum2)
  return (brightest + 0.05) / (darkest + 0.05)
}

async function main() {
  console.log('--- TASK-007A: Headless Chrome CDP B/W Print Mode Regression Test ---')
  const port = await getFreePort()
  const chrome = spawn(CHROME_PATH, [
    `--remote-debugging-port=${port}`,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    'about:blank'
  ], { stdio: 'ignore' })

  const cleanup = () => {
    try { chrome.kill('SIGKILL') } catch {}
  }

  process.on('exit', cleanup)
  process.on('SIGINT', () => { cleanup(); process.exit(1) })

  try {
    let ws = null
    for (let i = 0; i < 40; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json`)
        const data = await res.json()
        ws = data.find(t => t.type === 'page')?.webSocketDebuggerUrl
        if (ws) break
      } catch {}
      await new Promise(r => setTimeout(r, 100))
    }
    assert(ws, 'Could not connect to headless Chrome CDP')
    const socket = new WebSocket(ws)
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
    process.once('exit', () => socket.close())
    const cdp = new CDPClient(socket)

    await ensureServerRunning()
    const baseUrl = getAuditBaseUrl()
    await cdp.send('Page.enable')
    await cdp.send('DOM.enable')
    await cdp.send('CSS.enable')

    const targetUrl = `${baseUrl}/dashboard/tool/aufgaben-differenziert`
    await cdp.send('Page.navigate', { url: targetUrl })

    const wait = async (predicateExpr, maxMs = 25000) => {
      const start = Date.now()
      while (Date.now() - start < maxMs) {
        try {
          const val = await cdp.eval(predicateExpr)
          if (val) return val
        } catch {}
        await new Promise(r => setTimeout(r, 200))
      }
      throw new Error(`Timeout waiting for predicate: ${predicateExpr}`)
    }

    console.log('Waiting for actual hydrated generator...')
    await wait(`(() => {const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren');return b && Object.keys(b).some(k=>k.startsWith('__reactProps$') && typeof b[k]?.onClick==='function')})()`)
    // Editor intentionally starts empty. Explicitly select a real diagram before
    // invoking generation; do not restore the retired automatic defaults.
    await wait(`Boolean(window.__generateAuditWorksheet && document.querySelector('[data-task-type-card="Zahlenmauern"] button[aria-pressed="false"]'))`)
    await cdp.eval(`document.querySelector('[data-task-type-card="Zahlenmauern"] button[aria-pressed="false"]').click()`)
    await wait(`Boolean(document.querySelector('[data-task-type-card="Zahlenmauern"] button[aria-pressed="true"]'))`)
    await wait(`(() => {const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren');return b && !b.disabled})()`)
    await cdp.eval(`([...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren').click())`)
    await wait('Boolean(document.querySelector("#arbeitsblatt-print-area"))')

    // Verify initial state is color mode
    const initialMode = await cdp.eval(`(() => {
      const area = document.querySelector('#arbeitsblatt-print-area');
      return area ? area.getAttribute('data-color-mode') : null;
    })()`)
    console.log('Initial colorMode on print area:', initialMode)
    assert.equal(initialMode, 'color', 'Default data-color-mode should be color')

    // Emulate print
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })

    // Switch to S/W (B/W) mode via toolbar
    console.log('Selecting S/W mode via toolbar button...')
    await cdp.eval(`(() => {
      const bwBtn = document.querySelector('button[title="Schwarz-Weiß druckoptimiert für Schulkopierer"]');
      if (bwBtn) bwBtn.click();
    })()`)
    await wait('document.querySelector("#arbeitsblatt-print-area")?.getAttribute("data-color-mode") === "bw"')

    const bwPressed = await cdp.eval(`(() => {
      const bwBtn = document.querySelector('button[title="Schwarz-Weiß druckoptimiert für Schulkopierer"]');
      return bwBtn ? bwBtn.getAttribute('aria-pressed') : null;
    })()`)
    assert.equal(bwPressed, 'true', 'S/W button must have aria-pressed="true"')

    // Helper to evaluate visible page text/color audit
    const auditViewElements = async (viewName) => {
      const expr = String.raw`(() => {
        function parseRgb(color) {
          if (!color || color === 'transparent') return null;
          const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          if (!m) return null;
          return [Number(m[1]), Number(m[2]), Number(m[3])];
        }
        function isColorful([r, g, b], threshold = 18) {
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          return (max - min) > threshold;
        }
        function getEffectiveBg(el) {
          let cur = el;
          while (cur && cur !== document.documentElement) {
            const bg = window.getComputedStyle(cur).backgroundColor;
            const p = parseRgb(bg);
            if (p && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return p;
            cur = cur.parentElement;
          }
          return [255, 255, 255];
        }
        function luminance([r, g, b]) {
          const a = [r, g, b].map(v => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          });
          return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
        }
        function contrast(c1, c2) {
          const l1 = luminance(c1);
          const l2 = luminance(c2);
          const top = Math.max(l1, l2);
          const bot = Math.min(l1, l2);
          return (top + 0.05) / (bot + 0.05);
        }

        const area = document.querySelector('#arbeitsblatt-print-area');
        if (!area) return { error: 'No print area' };
        const pages = Array.from(area.querySelectorAll('.arbeitsblatt-page')).filter(p => {
          return window.getComputedStyle(p).display !== 'none';
        });

        const textIssues = [];
        const bgIssues = [];
        const borderIssues = [];
        let elementCount = 0;

        for (const page of pages) {
          const all = page.querySelectorAll('h1, h2, h3, p, span, div, strong, b, em, label, td, th');
          for (const el of all) {
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') continue;
            const hasDirectText = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
            if (!hasDirectText) continue;
            elementCount++;

            const color = parseRgb(style.color) || [0, 0, 0];
            const bg = getEffectiveBg(el);
            const cr = contrast(color, bg);

            if (isColorful(color)) {
              textIssues.push({ tag: el.tagName, text: el.textContent.trim().slice(0, 30), color, selector: el.className });
            }
            if (cr < 4.5) {
              textIssues.push({ type: 'low_contrast', text: el.textContent.trim().slice(0, 30), contrast: cr, color, bg });
            }

            const elBg = parseRgb(style.backgroundColor);
            if (elBg && isColorful(elBg)) {
              bgIssues.push({ text: el.textContent.trim().slice(0, 30), bg: elBg });
            }
            const bColor = parseRgb(style.borderColor);
            if (bColor && isColorful(bColor)) {
              borderIssues.push({ text: el.textContent.trim().slice(0, 30), borderColor: bColor });
            }
          }
        }
        return { elementCount, textIssues, bgIssues, borderIssues, pageCount: pages.length };
      })()`;
      return await cdp.eval(expr);
    };

    // 1. Verify Student View in B/W
    console.log('Auditing B/W Mode in Student View...');
    await cdp.eval(`(() => {
      const tabs = Array.from(document.querySelectorAll('button'));
      const sTab = tabs.find(t => t.textContent.trim() === 'Schülerblatt');
      if (sTab) sTab.click();
    })()`);
    await new Promise(r => setTimeout(r, 400));

    await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathActiveView === 'student'`)
    const studentAudit = await auditViewElements('student');
    console.log('Student Audit Result:', JSON.stringify(studentAudit, null, 2));
    assert.ok(studentAudit.elementCount > 0, 'Must have evaluated visible student elements');
    assert.equal(studentAudit.textIssues.length, 0, 'Student view has colorful or low-contrast text in B/W print: ' + JSON.stringify(studentAudit.textIssues));
    assert.equal(studentAudit.bgIssues.length, 0, 'Student view has colorful backgrounds in B/W print: ' + JSON.stringify(studentAudit.bgIssues));
    assert.equal(studentAudit.borderIssues.length, 0, 'Student view has colorful borders in B/W print: ' + JSON.stringify(studentAudit.borderIssues));

    // 2. Verify Solution View in B/W
    console.log('Auditing B/W Mode in Solution View...');
    await cdp.eval(`(() => {
      const tabs = Array.from(document.querySelectorAll('button'));
      const solTab = tabs.find(t => t.textContent.trim() === 'Lösungsblatt');
      if (solTab) solTab.click();
    })()`);
    await new Promise(r => setTimeout(r, 400));

    await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathActiveView === 'solution'`)
    const solutionAudit = await auditViewElements('solution');
    console.log('Solution Audit Result:', JSON.stringify(solutionAudit, null, 2));
    assert.ok(solutionAudit.elementCount > 0, 'Must have evaluated visible solution elements');
    assert.equal(solutionAudit.textIssues.length, 0, 'Solution view has colorful or low-contrast text in B/W print: ' + JSON.stringify(solutionAudit.textIssues));
    assert.equal(solutionAudit.bgIssues.length, 0, 'Solution view has colorful backgrounds in B/W print: ' + JSON.stringify(solutionAudit.bgIssues));
    assert.equal(solutionAudit.borderIssues.length, 0, 'Solution view has colorful borders in B/W print: ' + JSON.stringify(solutionAudit.borderIssues));

    // 3. Verify Both Mode in B/W
    console.log('Auditing B/W Mode with printBoth = true...');
    await cdp.eval(`(() => {
      const bothBtn = document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]');
      if (bothBtn && !bothBtn.checked) {
        bothBtn.click();
      }
    })()`);
    await new Promise(r => setTimeout(r, 400));

    await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintBoth === 'true'`)
    const bothAudit = await auditViewElements('both');
    console.log('Both Audit Result:', JSON.stringify(bothAudit, null, 2));
    assert.ok(bothAudit.pageCount >= 2, 'Both view should display both student and solution pages');
    assert.equal(bothAudit.textIssues.length, 0, 'Both view has colorful or low-contrast text in B/W print: ' + JSON.stringify(bothAudit.textIssues));
    assert.equal(bothAudit.bgIssues.length, 0, 'Both view has colorful backgrounds in B/W print: ' + JSON.stringify(bothAudit.bgIssues));
    assert.equal(bothAudit.borderIssues.length, 0, 'Both view has colorful borders in B/W print: ' + JSON.stringify(bothAudit.borderIssues));

    // 4. Verify SVG fills distinction preservation (not all black blobs)
    console.log('Verifying SVG fills distinction...');
    const svgCheck = await cdp.eval(`(() => {
      const area = document.querySelector('#arbeitsblatt-print-area');
      const svgs = Array.from(area.querySelectorAll('svg'));
      const nonBlackFills = [];
      for (const svg of svgs) {
        const elements = svg.querySelectorAll('rect, circle, path, polygon');
        for (const el of elements) {
          const fill = window.getComputedStyle(el).fill;
          if (fill && fill !== 'rgb(0, 0, 0)' && fill !== 'none') {
            nonBlackFills.push(fill);
          }
        }
      }
      return { totalSvgs: svgs.length, nonBlackFillsCount: nonBlackFills.length };
    })()`);
    console.log('SVG check result:', svgCheck);
    // Fills should retain non-black distinctions
    assert.ok(svgCheck.totalSvgs > 0 && svgCheck.nonBlackFillsCount > 0, 'Actual SVGs must retain non-black fill distinctions');

    // 5. Color Mode Regression Check
    console.log('Checking Color Mode restoration...');
    await cdp.eval(`(() => {
      const colorBtn = document.querySelector('button[title="Farbansicht für Bildschirm und digitale Nutzung"]');
      if (colorBtn) colorBtn.click();
    })()`);
    await wait('document.querySelector("#arbeitsblatt-print-area")?.getAttribute("data-color-mode") === "color"');
    await new Promise(resolve => setTimeout(resolve, 300)); // Existing 150ms color transition must settle.

    const restoredAudit = await auditViewElements('solution-color');
    console.log('Restored Color Mode Audit Issues:', restoredAudit.textIssues.length);
    console.log('Restored color state:', await cdp.eval(`({mode:document.querySelector('#arbeitsblatt-print-area').dataset.colorMode, banner:[...document.querySelectorAll('[data-math-view="solution"] [class*="text-emerald"]')].map(e=>({text:e.textContent,color:getComputedStyle(e).color})),colorPressed:document.querySelector('button[title="Farbansicht für Bildschirm und digitale Nutzung"]').getAttribute('aria-pressed')})`));
    // In solution color mode, text SHOULD have colorful elements (e.g. emerald banner/blue text)
    const colorfulCount = restoredAudit.textIssues.filter(i => i.color && isColorful(i.color)).length;
    assert.ok(colorfulCount > 0, 'In color mode, colorful solution elements must be preserved');

    // 6. Reset print emulation and check app-shell on screen
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    const appShellOk = await cdp.eval(`(() => {
      const toolbar = document.querySelector('[role="toolbar"]') || document.querySelector('div[role="group"][aria-label="Farb- und Druckmodus"]');
      return Boolean(toolbar);
    })()`);
    assert.equal(appShellOk, true, 'App shell must remain intact on screen');

    console.log('ALL B/W PRINT REGRESSION TESTS PASSED!');
  } finally {
    cleanup();
  }
}

main().catch(err => {
  console.error('B/W Print Test Failure:', err);
  process.exit(1);
});
