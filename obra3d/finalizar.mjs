// Compõe os renders sobre a foto e grava tudo o que o site usa em public/
import fs from 'fs'; import sharp from 'sharp'; import { compor } from './compor.mjs'; import { quadros, F } from './cenas.mjs'; import { abertura, encerramento } from './noite.mjs'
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
if (fs.existsSync('midia/render/abertura.json')) await abertura(S)
await encerramento(S)
await sharp('midia/pronto.png').resize(2400).webp({ quality: 80 }).toFile(S + '/dia.webp')
await sharp('midia/pronto.png').extract({ left: 940, top: 0, width: 1780, height: 1530 }).resize({ height: 1000 }).webp({ quality: 76 }).toFile(S + '/dia-m.webp')
