// Shared local-browser transport for the existing worksheet checks.
import fs from 'node:fs'
import path from 'node:path'
import net from 'node:net'
import { spawn, spawnSync } from 'node:child_process'

export const CHROME_PATH = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(file => fs.existsSync(file))

export function getAuditBaseUrl() {
  return process.env.QA_BASE_URL || 'http://localhost:3000'
}

export async function getFreePort(start = 9320) {
  for (let port = start; port < start + 100; port++) {
    const available = await new Promise(resolve => {
      const server = net.createServer()
      server.once('error', () => resolve(false))
      server.listen(port, '127.0.0.1', () => server.close(() => resolve(true)))
    })
    if (available) return port
  }
  throw new Error('Kein freier Port für die lokale Browserprüfung.')
}

export async function ensureServerRunning() {
  if (!CHROME_PATH) throw new Error('Chrome/Edge fehlt. CHROME_PATH auf eine lokale Browserdatei setzen.')
  const url = new URL(getAuditBaseUrl())
  const reachable = async () => {
    try { return (await fetch(url, { signal: AbortSignal.timeout(3000) })).status < 500 }
    catch { return false }
  }
  if (await reachable()) return
  if (!['localhost', '127.0.0.1'].includes(url.hostname)) {
    throw new Error('QA_BASE_URL ist nicht erreichbar: ' + url.origin)
  }
  const logDir = path.resolve('output/math')
  fs.mkdirSync(logDir, { recursive: true })
  const log = fs.openSync(path.join(logDir, 'dev-server.log'), 'a')
  const child = spawn(process.execPath, [
    path.resolve('node_modules/next/dist/bin/next'), 'dev', '-p', url.port || '3000',
  ], { windowsHide: true, stdio: ['ignore', log, log] })
  child.unref()
  fs.closeSync(log)
  let startupError
  child.once('error', error => { startupError = error })
  process.once('exit', () => {
    if (!child.pid || child.exitCode !== null) return
    if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' })
    else child.kill('SIGTERM')
  })
  for (let attempt = 0; attempt < 90; attempt++) {
    if (startupError) throw startupError
    if (child.exitCode !== null) throw new Error('Next.js konnte nicht starten; siehe output/math/dev-server.log.')
    if (await reachable()) return
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  throw new Error('Next.js antwortet nicht; siehe output/math/dev-server.log.')
}

export class CDPClient {
  constructor(socket) {
    this.socket = socket
    this.nextId = 0
    this.pending = new Map()
    socket.addEventListener('message', event => {
      const message = JSON.parse(String(event.data))
      const request = this.pending.get(message.id)
      if (!request) return
      this.pending.delete(message.id)
      clearTimeout(request.timer)
      if (message.error) request.reject(new Error(message.error.message))
      else request.resolve(message.result)
    })
    socket.addEventListener('close', () => {
      for (const request of this.pending.values()) {
        clearTimeout(request.timer)
        request.reject(new Error('Browser-Verbindung geschlossen.'))
      }
      this.pending.clear()
    })
  }

  send(method, params = {}) {
    const id = ++this.nextId
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new Error('Browser-Zeitlimit: ' + method))
      }, 30000)
      this.pending.set(id, { resolve, reject, timer })
      this.socket.send(JSON.stringify({ id, method, params }))
    })
  }

  async eval(expression) {
    const result = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text)
    }
    return result.result?.value
  }
}
