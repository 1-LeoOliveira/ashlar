// Renderiza a obra em 3D: node obra3d/render.mjs [quadros|vistas] [spp]   (retoma de onde parou)
import fs from 'fs'; import { abrir } from './abrir.mjs'; import { quadros, vistas } from './cenas.mjs'
const [modo = 'quadros', spp] = process.argv.slice(2), lista = modo === 'vistas' ? vistas : quadros
fs.mkdirSync('midia/render', { recursive: true })
const { p, close } = await abrir(); await p.evaluate(() => api.init(1920, 1080))
for (const q of lista) {
  const f = `midia/render/${q.n}.png`; if (fs.existsSync(f)) continue
  const u = await p.evaluate(q => { if (q.w) api.tamanho(q.w, q.h); return api.frame(q.s, q.m, q.spp, q.g, q.o) }, { ...q, spp: +spp || q.spp || 80 })
  fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(q.n)
}
await close(); process.exit()
