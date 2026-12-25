// Compõe os renders sobre a foto e grava tudo o que o site usa em public/
import fs from 'fs'; import sharp from 'sharp'; import { compor } from './compor.mjs'; import { quadros, F } from './cenas.mjs'; import { abertura, encerramento, ceu } from './noite.mjs'
const n3 = n => String(n).padStart(3, '0'), REC = 940 / 2720
for (const d of ['public/obra/d', 'public/obra/m', 'public/cenas']) fs.mkdirSync(d, { recursive: true })
async function grava(im, i) {
  const b = await im.png({ compressionLevel: 1 }).toBuffer(), l = Math.round(1920 * REC)
  await sharp(b).webp({ quality: 70, effort: 5, smartSubsample: true }).toFile(`public/obra/d/${n3(i)}.webp`)
  if (i % 2 === 0 || i === quadros.length + F - 1) await sharp(b).extract({ left: l, top: 0, width: 1920 - l, height: 1080 }).resize({ height: 900 }).webp({ quality: 64, effort: 5 }).toFile(`public/obra/m/${n3(i)}.webp`)
}
const so = process.argv[2]
if (so !== 'cenas') {
  for (const [i, q] of quadros.entries()) { const f = `midia/render/${q.n}.png`; if (fs.existsSync(f)) await grava(await compor(f), i) }
  const ult = `midia/render/${quadros.at(-1).n}.png`
  // a fachada pronta é revelada de cima para baixo, por pavimento; o paisagismo entra no fim
  if (fs.existsSync(ult)) for (let i = 0; i < F; i++) { const t = (i + 1) / F, rev = 7.6 - 8.1 * Math.min(1, t / .78), c = Math.max(0, (t - .72) / .28); await grava(await compor(ult, rev, c * c * (3 - 2 * c)), quadros.length + i) }
}
const S = 'public/cenas'
if (fs.existsSync('midia/render/v-noite.png')) await abertura(S)
const fim = await encerramento(S)
await sharp(fim).resize(1200, 630, { position: 'right' }).jpeg({ quality: 84 }).toFile('public/share.jpg')
await sharp('midia/pronto.png').resize(2400).webp({ quality: 80 }).toFile(S + '/dia.webp')
await sharp('midia/pronto.png').extract({ left: 940, top: 0, width: 1780, height: 1530 }).resize({ height: 1000 }).webp({ quality: 76 }).toFile(S + '/dia-m.webp')
// vistas avulsas: exposição e céu próprios
async function vista(nome, saida, larg, expo, A, B) {
  const { data, info: { width: w, height: h } } = await sharp(`midia/render/${nome}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), o = Buffer.alloc(w * h * 3)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x), a = data[i * 4 + 3] / 255, t = y / h; for (let c = 0; c < 3; c++) { const v = 255 * (1 - Math.exp(-data[i * 4 + c] / 255 * expo * 1.15)); o[i * 3 + c] = Math.min(255, v * a + (A[c] + (B[c] - A[c]) * t) * (1 - a)) } }
  await sharp(o, { raw: { width: w, height: h, channels: 3 } }).resize(larg).webp({ quality: 78 }).toFile(`${S}/${saida}.webp`)
}
if (fs.existsSync('midia/render/v-escoras.png')) await vista('v-escoras', 'escoras', 1600, 4.6, [236, 214, 184], [255, 230, 190])
if (fs.existsSync('midia/render/v-baixo.png')) await vista('v-baixo', 'andaime', 1200, 1.35, [150, 160, 178], [226, 208, 184])
