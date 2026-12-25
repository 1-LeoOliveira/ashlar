import { chromium } from 'playwright-core'
import { createServer } from 'vite'
export async function abrir() {
  const srv = await createServer({ root: process.cwd(), configFile: false, cacheDir: 'node_modules/.vite-obra', optimizeDeps: { entries: ['obra3d/*.html'] }, server: { port: 5199, hmr: false, watch: null }, logLevel: 'error', publicDir: 'public' }); await srv.listen()
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('LOG', m.text()))
  await p.goto('http://localhost:5199/obra3d/index.html'); await p.waitForFunction(() => window.ready, null, { timeout: 60000 })
  return { p, close: async () => { await b.close(); await srv.close() } }
}
