// Abertura do site a partir de midia/hero.webp: abre espaço à esquerda e em cima e calcula os raios de sol.  node obra3d/hero.mjs
import sharp from 'sharp'; import fs from 'fs'
const W = 2560, H = 1500, PX = 480, PY = 262, PW = 2080, PH = Math.round(941 * PW / 1672), k = PW / 1672, SOL = [PX + 1505 * k, PY + 672 * k], S = 'public/cenas'
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
const foto = await sharp('midia/hero.webp').removeAlpha().resize(PW, PH, { kernel: 'lanczos3' }).sharpen({ sigma: .9, m1: .4, m2: 1.4 }).raw().toBuffer()
const borr = await sharp('midia/hero.webp').removeAlpha().resize(PW, PH).blur(46).raw().toBuffer()
const out = Buffer.alloc(W * H * 3)
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  let fx = x - PX, fy = y - PY; const esq = fx < 0; if (esq) fx = -fx - 1; if (fy >= PH) fy = 2 * PH - fy - 1
  const c = sm(0, 130, fy), i = (cl(fy, 0, PH - 1) * PW + fx) * 3, topo = mix(.72, 1, sm(-PY, 90, y - PY)), lado = esq ? mix(1, .35, sm(0, PX, -(x - PX))) : 1, z = (hash(x * .37, y * .73) - .5) * 3
  for (let q = 0; q < 3; q++) out[(y * W + x) * 3 + q] = cl(mix(borr[i + q] * topo, foto[i + q], c) * lado + z * (1 - c), 0, 255)
}
const im = sharp(out, { raw: { width: W, height: H, channels: 3 } })
await im.clone().webp({ quality: 80, effort: 6 }).toFile(S + '/hero.webp')
const M = { left: 1180, top: 0, width: 1240, height: H }
await im.clone().extract(M).resize({ height: 1200 }).webp({ quality: 76, effort: 6 }).toFile(S + '/hero-m.webp')
await im.clone().extract({ left: 0, top: 150, width: W, height: 1344 }).resize(1200, 630).jpeg({ quality: 86 }).toFile('public/share.jpg')
// raios: o céu claro perto do sol se espalha para fora; o prédio, a grua e as árvores fazem sombra na névoa
const w = W / 4, h = H / 4, p = await im.clone().resize(w, h).raw().toBuffer(), m = new Float32Array(w * h), sx = SOL[0] / 4, sy = SOL[1] / 4
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 3, l = (p[i] * .5 + p[i + 1] * .4 + p[i + 2] * .1) / 255; m[y * w + x] = sm(.42, .86, l) * Math.exp(-Math.hypot(x - sx, y - sy) / 120) }
const ang = (t, s) => { let v = 0; for (const [f, a] of [[9, .5], [23, .3], [51, .2]]) v += a * Math.sin(t * f + s * f * 1.7); return .5 + .5 * v }
for (const [nome, s] of [['a', 1], ['b', 4.3]]) {
  const o = Buffer.alloc(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 0, e = 1, t = 0; for (let n = 0; n < 110; n++) { const f = n / 110 * .96, a = x + (sx - x) * f, b = y + (sy - y) * f; v += m[Math.round(b) * w + Math.round(a)] * e; t += e; e *= .988 }
    const d = Math.hypot(x - sx, y - sy), g = v / t * mix(1, .55 + .9 * ang(Math.atan2(y - sy, x - sx), s), sm(6, 60, d)) * .95 * Math.exp(-d / 230) + .4 * Math.exp(-d / 22), a = cl(1 - Math.exp(-g * 1.25), 0, .92), i = (y * w + x) * 4
    o[i] = 255; o[i + 1] = mix(138, 206, cl(a * 1.2)); o[i + 2] = mix(62, 132, a * a); o[i + 3] = cl(a * 255 + (hash(x * .7, y * .3) - .5) * 2, 0, 255)
  }
  const r = sharp(await sharp(o, { raw: { width: w, height: h, channels: 4 } }).blur(1.2).resize(W * .25, Math.round(H * .25), { fit: 'fill', kernel: 'cubic' }).png().toBuffer())
  await r.clone().webp({ quality: 60, alphaQuality: 82, effort: 6 }).toFile(`${S}/raio-${nome}.webp`)
  await r.clone().extract({ left: Math.round(M.left * .25), top: 0, width: Math.round(M.width * .25), height: Math.round(H * .25) }).webp({ quality: 58, alphaQuality: 80, effort: 6 }).toFile(`${S}/raio-${nome}-m.webp`)
}
if (process.argv[2]) await sharp(await im.clone().composite([{ input: await sharp(`${S}/raio-a.webp`).resize(W, H, { fit: 'fill' }).png().toBuffer() }]).png().toBuffer()).resize(1500).jpeg({ quality: 88 }).toFile(process.argv[2])
