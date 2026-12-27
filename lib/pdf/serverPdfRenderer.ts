import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'

const CHROME_CANDIDATES = [
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
]

const ALLOWED_LOCAL_PREFIXES = ['/fonts/', '/site/fonts/', '/illustrations/']
const DATA_IMAGE_RE = /^data:image\/(?:png|jpeg|jpg|webp|svg\+xml);base64,[a-z0-9+/=\s]+$/i
const MAX_CONCURRENT_RENDERS = 2
const MAX_QUEUED_RENDERS = 6

let activeRenders = 0
const renderWaitQueue: Array<() => void> = []

function acquireRenderSlot(): Promise<void> {
  if (activeRenders < MAX_CONCURRENT_RENDERS) {
    activeRenders += 1
    return Promise.resolve()
  }
  if (renderWaitQueue.length >= MAX_QUEUED_RENDERS) {
    return Promise.reject(new Error('PDF_QUEUE_FULL'))
  }
  return new Promise(resolve => {
    renderWaitQueue.push(() => {
      activeRenders += 1
      resolve()
    })
  })
}

function releaseRenderSlot(): void {
  activeRenders = Math.max(0, activeRenders - 1)
  const next = renderWaitQueue.shift()
  if (next) next()
}

export function findChromiumExecutable(): string | null {
  const envPath = process.env.CHROME_PATH?.trim()
  const candidates = envPath ? [envPath, ...CHROME_CANDIDATES] : CHROME_CANDIDATES
  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i]
    try {
      if (candidate && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate
      }
    } catch {
      // Ignore inaccessible candidate paths
    }
  }
  return null
}

function normalizeLocalOrigin(localOrigin?: string): string | null {
  if (!localOrigin) return null
  const trimmed = localOrigin.trim().replace(/\/+$/, '')
  if (!/^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d{1,5})?$/i.test(trimmed)) {
    return null
  }
  return trimmed
}

function decodeHtmlEntitiesBasic(input: string): string {
  return input
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => {
      const code = parseInt(hex, 16)
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
    })
    .replace(/&#(\d+);?/g, (_, dec) => {
      const code = parseInt(dec, 10)
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
    })
    .replace(/&colon;/gi, ':')
    .replace(/&tab;/gi, '\t')
    .replace(/&newline;/gi, '\n')
}

function sanitizeResourceUrl(rawUrl: string, safeOrigin: string | null): string | null {
  const trimmed = rawUrl.trim()
  if (!trimmed) return null

  const normalizedCheck = decodeHtmlEntitiesBasic(trimmed).replace(/[\u0000-\u0020]+/g, '')
  const lowerCheck = normalizedCheck.toLowerCase()

  if (lowerCheck.startsWith('javascript:') || lowerCheck.startsWith('vbscript:')) {
    return null
  }

  if (trimmed.startsWith('#')) {
    return trimmed
  }

  if (DATA_IMAGE_RE.test(normalizedCheck)) {
    return normalizedCheck
  }

  if (trimmed.startsWith('//')) {
    return null
  }

  // Allow absolute http(s) URLs ONLY for loopback or configured local origin on allowed asset prefixes (fixes @font-face CSSRule.cssText)
  if (/^https?:\/\//i.test(normalizedCheck)) {
    try {
      const parsed = new URL(normalizedCheck)
      const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim()
        ? (() => {
            try { return new URL(process.env.NEXT_PUBLIC_SITE_URL!.trim()).host.toLowerCase() } catch { return null }
          })()
        : null
      const host = parsed.hostname.toLowerCase()
      const isAllowedHost =
        host === '127.0.0.1' ||
        host === 'localhost' ||
        (siteOrigin !== null && parsed.host.toLowerCase() === siteOrigin)
      if (!isAllowedHost) return null
      if (!ALLOWED_LOCAL_PREFIXES.some(p => parsed.pathname.startsWith(p))) return null
      if (parsed.pathname.includes('..') || parsed.pathname.includes('\\')) return null
      return safeOrigin ? `${safeOrigin}${parsed.pathname}` : parsed.pathname
    } catch {
      return null
    }
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(normalizedCheck)) {
    return null
  }

  let hasAllowedPrefix = false
  for (let i = 0; i < ALLOWED_LOCAL_PREFIXES.length; i++) {
    if (trimmed.startsWith(ALLOWED_LOCAL_PREFIXES[i])) {
      hasAllowedPrefix = true
      break
    }
  }
  if (!hasAllowedPrefix) return null
  if (trimmed.includes('..') || trimmed.includes('\\')) return null

  return safeOrigin ? `${safeOrigin}${trimmed}` : trimmed
}

function decodeCssEscapes(input: string): string {
  return input
    .replace(/\\([0-9a-fA-F]{1,6})[\t\n\f\r ]?/g, (_, hex: string) => {
      const cp = parseInt(hex, 16)
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : ''
    })
    .replace(/\\([^\n\r\f0-9a-fA-F])/g, '$1')
}

export function sanitizePrintCss(rawCss: string, localOrigin?: string): string {
  if (typeof rawCss !== 'string' || !rawCss) return ''
  const safeOrigin = normalizeLocalOrigin(localOrigin)

  let css = decodeCssEscapes(rawCss.replace(/\/\*[\s\S]*?\*\//g, ''))
  // Prevent closing a wrapping <style> element
  css = css.replace(/<\/?\s*style\b[^>]*>/gi, '')
  // Remove @import rules (terminated by ; or newline/EOF)
  css = css.replace(/@import\b[^;\n]*(?:;|\n|$)/gi, '')
  // Neutralize dangerous IE/legacy CSS constructs
  css = css.replace(/expression\s*\([^)]*\)/gi, 'none')
  css = css.replace(/\b(?:behavior|-moz-binding)\s*:[^;\n}]*/gi, '')
  css = css.replace(/\b(?:javascript|vbscript)\s*:/gi, '')

  // Sanitize all url(...) references
  css = css.replace(/url\s*\(\s*(['"]?)([\s\S]*?)\1\s*\)/gi, (_, quote: string, inner: string) => {
    const safeUrl = sanitizeResourceUrl(inner, safeOrigin)
    if (!safeUrl) return 'none'
    const q = quote || (safeUrl.startsWith('data:') || safeUrl.includes(' ') ? '"' : '')
    return `url(${q}${safeUrl}${q})`
  })

  return css
}

function stripDangerousTags(html: string): string {
  let current = html
  const pairedPatterns = [
    /<script\b[\s\S]*?<\/script\s*>/gi,
    /<iframe\b[\s\S]*?<\/iframe\s*>/gi,
    /<object\b[\s\S]*?<\/object\s*>/gi,
    /<applet\b[\s\S]*?<\/applet\s*>/gi,
  ]
  const singlePatterns = [
    /<script\b[^>]*\/?>/gi,
    /<iframe\b[^>]*\/?>/gi,
    /<object\b[^>]*\/?>/gi,
    /<applet\b[^>]*\/?>/gi,
    /<embed\b[^>]*\/?>/gi,
    /<meta\b[^>]*http-equiv\s*=\s*(?:["']?\s*refresh\b|["']?[^"'>]*)[^>]*\/?>/gi,
    /<base\b[^>]*\/?>/gi,
    /<link\b[^>]*\/?>/gi,
  ]

  // Repeat up to 5 passes to prevent nested tag reconstruction (e.g. <scr<script>ipt>)
  for (let pass = 0; pass < 5; pass++) {
    const before = current
    for (let i = 0; i < pairedPatterns.length; i++) {
      current = current.replace(pairedPatterns[i], '')
    }
    for (let i = 0; i < singlePatterns.length; i++) {
      current = current.replace(singlePatterns[i], '')
    }
    if (current === before) break
  }

  return current
}

const URL_ATTRS = new Set(['src', 'href', 'xlink:href', 'action', 'poster', 'background'])
const BLOCKED_ATTRS = new Set(['srcdoc', 'formaction', 'srcset'])

function sanitizeTagAttributes(rawAttrs: string, safeOrigin: string | null): string {
  if (!rawAttrs) return ''
  const attrRe = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  const parts: string[] = []
  let match: RegExpExecArray | null

  while ((match = attrRe.exec(rawAttrs)) !== null) {
    const attrName = match[1]
    const lowerName = attrName.toLowerCase()

    // Drop inline event handlers and high-risk attributes
    if (/^on[a-z]+$/.test(lowerName) || BLOCKED_ATTRS.has(lowerName)) {
      continue
    }

    const hasValue = match[2] !== undefined || match[3] !== undefined || match[4] !== undefined
    if (!hasValue) {
      parts.push(attrName)
      continue
    }

    const quote = match[2] !== undefined ? '"' : match[3] !== undefined ? "'" : '"'
    const rawVal = match[2] !== undefined ? match[2] : match[3] !== undefined ? match[3] : match[4]

    if (lowerName === 'style') {
      const cleanedStyle = sanitizePrintCss(rawVal, safeOrigin ?? undefined)
      if (cleanedStyle.trim()) {
        parts.push(`${attrName}=${quote}${cleanedStyle}${quote}`)
      }
      continue
    }

    if (URL_ATTRS.has(lowerName)) {
      const safeUrl = sanitizeResourceUrl(rawVal, safeOrigin)
      if (!safeUrl) continue
      parts.push(`${attrName}=${quote}${safeUrl}${quote}`)
      continue
    }

    const decodedCheck = decodeHtmlEntitiesBasic(rawVal).replace(/[\u0000-\u0020]+/g, '').toLowerCase()
    if (decodedCheck.includes('javascript:') || decodedCheck.includes('vbscript:')) {
      continue
    }

    parts.push(`${attrName}=${quote}${rawVal}${quote}`)
  }

  return parts.length > 0 ? ' ' + parts.join(' ') : ''
}

export function sanitizePrintDocumentHtml(rawHtml: string, localOrigin?: string): string {
  if (typeof rawHtml !== 'string' || !rawHtml) return ''
  const safeOrigin = normalizeLocalOrigin(localOrigin)

  let html = stripDangerousTags(rawHtml)

  // Sanitize inline <style> blocks
  html = html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi, (_, attrs: string, cssBody: string) => {
    const cleanAttrs = sanitizeTagAttributes(attrs, safeOrigin)
    const cleanCss = sanitizePrintCss(cssBody, safeOrigin ?? undefined)
    return `<style${cleanAttrs}>${cleanCss}</style>`
  })

  // Sanitize opening tag attributes (handles > inside quoted attributes and / attribute separators without corrupting URLs inside quotes)
  html = html.replace(/<([a-zA-Z][a-zA-Z0-9:-]*)((?:[\s/]+[^\s=/>"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)(\s*\/?)>/g, (full, tagName: string, attrs: string | undefined, selfClose: string) => {
    const lowerTag = tagName.toLowerCase()
    if (lowerTag === 'style') return full
    const normalizedAttrs = attrs
      ? attrs
          .replace(/^[\s/]+/, ' ')
          .replace(/("[^"]*"|'[^']*')|\/+/g, (m, quoted: string | undefined) => (quoted ? quoted : ' '))
      : ''
    const cleanAttrs = normalizedAttrs ? sanitizeTagAttributes(normalizedAttrs, safeOrigin) : ''
    return `<${tagName}${cleanAttrs}${selfClose}>`
  })

  return html
}

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function buildPrintableHtmlDocument(
  bodyHtml: string,
  stylesCss: string,
  title: string,
  localOrigin?: string
): string {
  const safeTitle = escapeHtmlText((title || 'Arbeitsblatt').slice(0, 200))
  const safeOrigin = normalizeLocalOrigin(localOrigin)
  const cspOrigin = safeOrigin ? ` ${safeOrigin}` : ''
  const cspMeta = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data:${cspOrigin}; font-src 'self' data:${cspOrigin}; style-src 'unsafe-inline'; script-src 'none';">`
  const safeCss = sanitizePrintCss(stylesCss || '', localOrigin)
  const safeBody = sanitizePrintDocumentHtml(bodyHtml || '', localOrigin)

  return [
    '<!doctype html>',
    '<html lang="de">',
    '<head>',
    '<meta charset="utf-8">',
    cspMeta,
    `<title>${safeTitle}</title>`,
    '<style>',
    '@page { size: A4 portrait; margin: 10mm 12mm; }',
    'html, body { margin: 0; padding: 0; background: #ffffff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }',
    safeCss,
    '</style>',
    '</head>',
    '<body>',
    safeBody,
    '</body>',
    '</html>',
  ].join('\n')
}

class CDPClient {
  private socket: WebSocket
  private nextId = 0
  private pending = new Map<
    number,
    { resolve: (value: unknown) => void; reject: (reason: Error) => void; timer: ReturnType<typeof setTimeout> }
  >()
  private eventHandlers = new Map<string, Array<(params: Record<string, unknown>) => void>>()

  constructor(socket: WebSocket) {
    this.socket = socket
    socket.addEventListener('message', event => {
      try {
        const message = JSON.parse(String(event.data)) as {
          id?: number
          method?: string
          params?: Record<string, unknown>
          error?: { message?: string }
          result?: unknown
        }
        if (typeof message.method === 'string') {
          const handlers = this.eventHandlers.get(message.method)
          if (handlers) {
            for (const fn of handlers) fn(message.params || {})
          }
          return
        }
        if (typeof message.id !== 'number') return
        const request = this.pending.get(message.id)
        if (!request) return
        this.pending.delete(message.id)
        clearTimeout(request.timer)
        if (message.error) request.reject(new Error(message.error.message || 'CDP-Fehler'))
        else request.resolve(message.result)
      } catch {
        // Ignore malformed CDP message
      }
    })
    socket.addEventListener('close', () => {
      this.pending.forEach(request => {
        clearTimeout(request.timer)
        request.reject(new Error('Browser-Verbindung geschlossen.'))
      })
      this.pending.clear()
    })
  }

  send<T = Record<string, unknown>>(
    method: string,
    params: Record<string, unknown> = {},
    timeoutMs = 25000
  ): Promise<T> {
    const id = ++this.nextId
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new Error(`Browser-Zeitlimit: ${method}`))
      }, timeoutMs)
      this.pending.set(id, {
        resolve: resolve as (value: unknown) => void,
        reject,
        timer,
      })
      this.socket.send(JSON.stringify({ id, method, params }))
    })
  }

  on(method: string, handler: (params: Record<string, unknown>) => void): void {
    const list = this.eventHandlers.get(method) || []
    list.push(handler)
    this.eventHandlers.set(method, list)
  }

  close(): void {
    try {
      this.socket.close()
    } catch {
      // Ignore close errors
    }
  }
}

function getFreeEphemeralPort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      const port = typeof addr === 'object' && addr ? addr.port : 0
      server.close(err => {
        if (err || !port) reject(err || new Error('Kein freier Port verfügbar.'))
        else resolve(port)
      })
    })
  })
}

async function waitForPageWebSocketUrl(
  port: number,
  child: ReturnType<typeof spawn>,
  deadlineMs: number
): Promise<string> {
  const endpoint = `http://127.0.0.1:${port}/json/list`
  while (Date.now() < deadlineMs) {
    if (child.exitCode !== null) {
      throw new Error(`Chromium wurde vorzeitig beendet (Code ${child.exitCode}).`)
    }
    try {
      const res = await fetch(endpoint, { signal: AbortSignal.timeout(1500) })
      if (res.ok) {
        const targets = (await res.json()) as Array<{ type?: string; webSocketDebuggerUrl?: string }>
        const page = targets.find(t => t.type === 'page' && typeof t.webSocketDebuggerUrl === 'string')
        if (page?.webSocketDebuggerUrl) {
          return page.webSocketDebuggerUrl
        }
      }
    } catch {
      // Chromium debugging endpoint not ready yet
    }
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  throw new Error('Zeitlimit beim Start der PDF-Engine.')
}

function terminateProcess(child: ReturnType<typeof spawn> | null): void {
  if (!child || !child.pid || child.exitCode !== null) return
  try {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
        windowsHide: true,
        stdio: 'ignore',
      })
    } else {
      child.kill('SIGTERM')
      setTimeout(() => {
        try {
          if (child.exitCode === null) child.kill('SIGKILL')
        } catch {
          // Process already exited
        }
      }, 1500).unref?.()
    }
  } catch {
    // Ignore termination errors
  }
}

export async function renderHtmlToPdfBuffer(
  htmlDocument: string,
  opts?: { timeoutMs?: number }
): Promise<Buffer> {
  const timeoutMs = Math.max(5000, Math.min(opts?.timeoutMs ?? 30000, 60000))
  await acquireRenderSlot()

  let child: ReturnType<typeof spawn> | null = null
  let cdp: CDPClient | null = null
  let userDataDir: string | null = null

  try {
    const executable = findChromiumExecutable()
    if (!executable) {
      const err = new Error('Chromium/Chrome wurde auf diesem Server nicht gefunden.') as Error & { code?: string }
      err.code = 'PDF_ENGINE_UNAVAILABLE'
      throw err
    }

    const deadlineMs = Date.now() + timeoutMs
    const port = await getFreeEphemeralPort()
    userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'schul-pdf-'))

    const args = [
      '--headless=new',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--disable-extensions',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-component-update',
      '--disable-sync',
      '--disable-translate',
      '--mute-audio',
      '--hide-scrollbars',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
    ]
    if (process.env.CHROME_NO_SANDBOX === 'true') {
      args.push('--no-sandbox', '--disable-setuid-sandbox')
    }
    args.push('about:blank')

    child = spawn(executable, args, {
      windowsHide: true,
      stdio: 'ignore',
    })

    const wsUrl = await waitForPageWebSocketUrl(port, child, deadlineMs)
    const socket = new WebSocket(wsUrl)
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Zeitlimit beim Öffnen des CDP-Sockets.')), 5000)
      socket.addEventListener('open', () => {
        clearTimeout(timer)
        resolve()
      }, { once: true })
      socket.addEventListener('error', () => {
        clearTimeout(timer)
        reject(new Error('Fehler beim Öffnen des CDP-Sockets.'))
      }, { once: true })
    })

    cdp = new CDPClient(socket)
    const remainingMs = () => Math.max(1000, deadlineMs - Date.now())

    await cdp.send('Page.enable', {}, remainingMs())
    await cdp.send('Runtime.enable', {}, remainingMs())
    // Disable arbitrary page script execution & strictly intercept HTTP(S) to prevent localhost SSRF
    await cdp.send('Emulation.setScriptExecutionDisabled', { value: true }, remainingMs())
    const appPort = /^\d{1,5}$/.test(process.env.PORT?.trim() || '') ? process.env.PORT!.trim() : '3000'
    const allowedOriginPrefix = `http://127.0.0.1:${appPort}`
    cdp.on('Fetch.requestPaused', params => {
      const requestId = typeof params.requestId === 'string' ? params.requestId : ''
      const reqObj = params.request as { url?: string } | undefined
      const reqUrl = typeof reqObj?.url === 'string' ? reqObj.url : ''
      let allowed = false
      try {
        const parsed = new URL(reqUrl)
        const originMatches = parsed.origin === allowedOriginPrefix
        const pathMatches = ALLOWED_LOCAL_PREFIXES.some(p => parsed.pathname.startsWith(p))
        const cleanPath = !parsed.pathname.includes('..') && !parsed.pathname.includes('\\') && !parsed.search
        allowed = originMatches && pathMatches && cleanPath
      } catch {
        allowed = false
      }
      if (requestId) {
        cdp?.send(
          allowed ? 'Fetch.continueRequest' : 'Fetch.failRequest',
          allowed ? { requestId } : { requestId, errorReason: 'BlockedByClient' },
          3000
        ).catch(() => {})
      }
    })
    await cdp.send(
      'Fetch.enable',
      { patterns: [{ urlPattern: 'http://*' }, { urlPattern: 'https://*' }] },
      remainingMs()
    )

    const tree = await cdp.send<{ frameTree: { frame: { id: string } } }>('Page.getFrameTree', {}, remainingMs())
    const frameId = tree?.frameTree?.frame?.id
    if (!frameId) throw new Error('Hauptframe konnte nicht ermittelt werden.')

    // Wait for Page.loadEventFired (script-free!) plus a short settle window for font/layout flush
    const loadedPromise = new Promise<void>(resolve => {
      const timer = setTimeout(resolve, Math.min(2500, remainingMs()))
      cdp?.on('Page.loadEventFired', () => {
        clearTimeout(timer)
        resolve()
      })
    })
    await cdp.send('Page.setDocumentContent', { frameId, html: htmlDocument }, remainingMs())
    await loadedPromise
    await new Promise(resolve => setTimeout(resolve, 250))

    const pdfResult = await cdp.send<{ data?: string }>(
      'Page.printToPDF',
      {
        paperWidth: 8.27,
        paperHeight: 11.69,
        preferCSSPageSize: true,
        printBackground: true,
      },
      remainingMs()
    )

    if (!pdfResult?.data) {
      throw new Error('PDF-Ausgabe war leer.')
    }

    const pdfBuffer = Buffer.from(pdfResult.data, 'base64')
    if (pdfBuffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      throw new Error('Erzeugte Datei ist kein gültiges PDF.')
    }

    return pdfBuffer
  } finally {
    if (cdp) cdp.close()
    terminateProcess(child)
    if (userDataDir) {
      await new Promise(resolve => setTimeout(resolve, 120))
      try {
        fs.rmSync(userDataDir, { recursive: true, force: true })
      } catch {
        // Best-effort cleanup on Windows if Chrome releases file handle slightly late
      }
    }
    releaseRenderSlot()
  }
}
