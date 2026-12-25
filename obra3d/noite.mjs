// Luz de anoitecer: abertura (estrutura iluminada, em camadas) e encerramento (prédio pronto, aceso)
import sharp from 'sharp'; import { fundo, W, H } from './compor.mjs'; import fs from 'fs'
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t
const interp = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (x - a) / (c - a) } return P.at(-1)[1] }
const curb = [[560, 1413], [960, 1452], [1240, 1462], [1420, 1478], [1510, 1484], [1650, 1482], [1820, 1488], [2110, 1496], [2180, 1490], [2560, 1441], [2720, 1423]]
// nuvens em faixas
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(0, 1, x - i), v = sm(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) }
const fbm = (x, y) => { let s = 0, a = .5; for (let k = 0; k < 6; k++) { s += a * vn(x, y); x = x * 2.03 + 7; y = y * 2.03 + 3; a *= .5 } return s }
const TOM = [[0, [13, 17, 30]], [.35, [28, 34, 54]], [.6, [66, 56, 72]], [.76, [140, 82, 72]], [.86, [205, 122, 78]], [.93, [232, 158, 96]], [1, [236, 172, 112]]]
export function ceu(u, v) { // u, v em 0..1 da imagem; horizonte perto de v = .8
  const e = cl(v / .82), lado = 1 - .42 * sm(.1, 1, u), k = cl(e * (.8 + .2 * lado))
  const c = [0, 1, 2].map(i => interp(TOM.map(([t, q]) => [t, q[i]]), k))
  const n = fbm(u * 3.2 + v * 1.4 + 4, v * 13 - u * 1.6), f = sm(.46, .74, n) * sm(.02, .5, e)
  const luz = [mix(60, 246, sm(.45, .95, e) * lado), mix(56, 150, sm(.45, .95, e) * lado), mix(80, 104, sm(.4, .95, e))]
  return c.map((x, i) => mix(x * mix(1, .8, sm(.5, .9, e) * (1 - lado)), luz[i], f * .55))
}
const ruido = (x, y) => (hash(x * .37, y * .73) - .5) * 3

export async function abertura(saida) {
  const w = 2400, h = 1350, k = 2720 / w
  const bg = await sharp(fundo, { raw: { width: W, height: H, channels: 4 } }).resize(w, h).raw().toBuffer(), r = await sharp('midia/render/v-noite.png').resize(w, h).ensureAlpha().raw().toBuffer()
  const S = Buffer.alloc(w * h * 3), C = Buffer.alloc(w * h * 4)
  const yh = Math.round(1130 / k), ref = new Float32Array(w)
  for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let j = -20; j <= 20; j += 4) for (let i = -30; i <= 30; i += 6) { const q = (Math.round(yh + j) * w + cl(x + i, 0, w - 1)) * 4; s += bg[q] + bg[q + 1] + bg[q + 2]; n++ } ref[x] = s / n }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, X = x * k, Y = y * k, c = ceu(x / w, y / h), z = ruido(x, y); for (let q = 0; q < 3; q++) S[i * 3 + q] = cl(c[q] + z, 0, 255)
    const lum = bg[i * 4] + bg[i * 4 + 1] + bg[i * 4 + 2]; let a = Y < 1165 ? 0 : Math.max(sm(.9, .68, lum / ref[x]), sm(1272, 1290, Y))
    // chão e árvores ao anoitecer, com o reflexo quente da obra
    const d = Math.hypot((X - 1750) / 1250, (Y - 1420) / 260), g = Math.pow(cl(1 - d), 1.6), t = Y < 1285 ? [.13, .13, .2] : [.2, .19, .28]
    const o = [0, 1, 2].map(q => bg[i * 4 + q] * (t[q] + g * [.62, .36, .17][q]))
    const solo = (1 - sm(interp(curb, X) - 5, interp(curb, X) + 1, Y)) * sm(640, 670, X), b = r[i * 4 + 3] / 255 * solo
    const at = b + a * (1 - b)
    for (let q = 0; q < 3; q++) { const l = r[i * 4 + q] / 255, v = 255 * (1 - Math.pow(1 - cl(l), 1.38)); C[i * 4 + q] = at > 0 ? cl((v * b + o[q] * a * (1 - b)) / at, 0, 255) : 0 }
    C[i * 4 + 3] = at * 255
  }
  const ceuI = sharp(S, { raw: { width: w, height: h, channels: 3 } }), cena = sharp(C, { raw: { width: w, height: h, channels: 4 } })
  await ceuI.clone().webp({ quality: 82 }).toFile(`${saida}/ceu.webp`); await cena.clone().webp({ quality: 76, alphaQuality: 90, effort: 6 }).toFile(`${saida}/cena.webp`)
  const cr = { left: 830, top: 0, width: 1570, height: h }
  await ceuI.clone().extract(cr).resize({ height: 1000 }).webp({ quality: 78 }).toFile(`${saida}/ceu-m.webp`); await cena.clone().extract(cr).resize({ height: 1000 }).webp({ quality: 74, alphaQuality: 85, effort: 6 }).toFile(`${saida}/cena-m.webp`)
  return sharp(S, { raw: { width: w, height: h, channels: 3 } }).composite([{ input: await cena.clone().png().toBuffer() }]).png().toBuffer()
}

// ---- projeção da câmera (a mesma de obra.js)
const F = 2055, CX = 1360, HY = 1343, S0 = 56, CAMH = 1.3, dC = F / S0, Ox = (1988 - CX) / S0
const vl = Math.hypot(24.56, 24.1), v = [24.56 / vl, 0, -24.1 / vl], zA = [-v[2], 0, v[0]].map((q, i) => i === 0 ? -(v[1] * 0 - v[2] * 1) * 1 : q)
// zAxis = v × up
const zx = -v[2] * 1, zz = v[0] * 1
export const proj = (x, y, z) => { const wx = x * v[0] + z * zx + Ox, wy = y - CAMH, wz = x * v[2] + z * zz - dC; return [CX + F * wx / -wz, HY - F * wy / -wz] }
const TOP = [0, 2.94, 5.93, 8.93, 11.93, 14.95, 18.09].map(t => t + 3.925), TH = [.7, .29, .29, .29, .29, .29, .33]
const acha = (fn, alvo, a, b) => { let fa = fn(a) - alvo; for (let i = 0; i < 50; i++) { const m = (a + b) / 2, fm = fn(m) - alvo; if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm } else b = m } return (a + b) / 2 }

export async function encerramento(saida) {
  const w = 2720, h = 1530, ft = await sharp('midia/pronto.png').removeAlpha().raw().toBuffer()
  const k = 2720 / 1400, pt = l => l.map(([x, y]) => `${(x * k).toFixed(1)},${(y * k).toFixed(1)}`).join(' ')
  // silhueta do prédio, refinada depois por filtro guiado
  const sil = pt([[560, 301], [579, 270], [577, 262], [645, 237], [640, 226], [756, 184], [756, 157], [968, 58], [990, 74], [1022, 65], [1178, 184], [1194, 184], [1194, 200], [1304, 293], [1319, 336], [1319, 660], [560, 660]])
  const vidros = []; const rnd = (a, b) => hash(a * 3.1 + 1, b * 7.7 + 2)
  const vao = (lado, a, b, y0, y1, forca) => { const un = px => lado === 'e' ? [0, acha(z => proj(0, 5, z)[0], px * k, -60, 3)] : [acha(x => proj(x, 5, 0)[0], px * k, -3, 70), 0]; const [xa, za] = un(a), [xb, zb] = un(b); const q = (x, z, y) => proj(x, y, z).map(n => n.toFixed(1)).join(','); vidros.push(`<polygon points="${q(xa, za, y0)} ${q(xb, zb, y0)} ${q(xb, zb, y1)} ${q(xa, za, y1)}" fill="#fff" fill-opacity="${forca.toFixed(2)}"/>`) }
  for (let f = 1; f < 7; f++) {
    const b = TOP[f - 1], t = TOP[f] - TH[f]
    const L = [[587, 612, .5, 0], [655, 727, .02, 1], [760, 866, .02, 1], [949, 999, .35, 0]], R = [[1084, 1093, .9, 0], [1142, 1156, .9, 0], [1164, 1184, .9, 0], [1222, 1258, .02, 1]]
    L.forEach(([a, c, s], i) => { if (rnd(f, i) > .3) vao('e', a, c, b + s, t, .62 + .38 * rnd(i, f + 9)) }); R.forEach(([a, c, s], i) => { if (rnd(f + 20, i) > .42) vao('d', a, c, b + s, i === 3 ? t : t - .35, .6 + .4 * rnd(i + 5, f)) })
  }
  const masc = async (svg, bl) => { let q = sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000"/>${svg}</svg>`)); if (bl) q = q.blur(bl); return q.extractChannel(0).raw().toBuffer() }
  const Ms = await masc(`<polygon points="${sil}" fill="#fff"/>`), Mv = await masc(vidros.join(''), 1.6), Mh = await masc(vidros.join(''), 34)
  const Terreo = await masc(`<polygon points="${pt([[757, 662], [818, 662], [818, 716], [757, 720]])}" fill="#fff"/><polygon points="${pt([[1146, 660], [1172, 660], [1172, 705], [1146, 708]])}" fill="#fff"/>`, 5)
  // filtro guiado sobre a luminância
  const n = w * h, I = new Float32Array(n), P = new Float32Array(n); for (let i = 0; i < n; i++) { I[i] = (ft[i * 3] * .5 + ft[i * 3 + 1] * .3 + (255 - ft[i * 3 + 2]) * .6) / 357; P[i] = Ms[i] / 255 }
  const box = (a, r) => { const t = new Float32Array(n), o = new Float32Array(n); for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x < w; x++) { if (x + r < w) s += a[y * w + x + r]; if (x - r - 1 >= 0) s -= a[y * w + x - r - 1]; if (x >= 0) t[y * w + x] = s / (Math.min(w - 1, x + r) - Math.max(0, x - r) + 1) } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += t[(y + r) * w + x]; if (y - r - 1 >= 0) s -= t[(y - r - 1) * w + x]; if (y >= 0) o[y * w + x] = s / (Math.min(h - 1, y + r) - Math.max(0, y - r) + 1) } } return o }
  const mul = (a, b) => a.map((q, i) => q * b[i]), r = 7, mI = box(I, r), mP = box(P, r), cIP = box(mul(I, P), r), cII = box(mul(I, I), r), A = new Float32Array(n), Bq = new Float32Array(n)
  for (let i = 0; i < n; i++) { A[i] = (cIP[i] - mI[i] * mP[i]) / (cII[i] - mI[i] * mI[i] + 1e-4); Bq[i] = mP[i] - A[i] * mI[i] } const mA = box(A, r), mB = box(Bq, r)
  const ref = new Float32Array(w); for (let x = 0; x < w; x++) { const q = (1130 * w + (x < 1060 ? x : x > 2600 ? x : x < 1830 ? 1050 : 2610)) * 3; ref[x] = ft[q] + ft[q + 1] + ft[q + 2] }
  const out = Buffer.alloc(n * 3)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, lum = ft[i * 3] + ft[i * 3 + 1] + ft[i * 3 + 2]; let g = sm(.5, .92, mA[i] * I[i] + mB[i])
    if ((x > 2525 || x < 1104) && y < 1230 && g > 0) { const j = (y * w + (x > 1800 ? 2650 : 1030)) * 3; g *= sm(.97, .86, lum / (ft[j] + ft[j + 1] + ft[j + 2])) } // vãos de céu entre as pontas das lajes
    const arv = y < 1100 ? 0 : sm(.92, .66, lum / ref[x]) * sm(1100, 1190, y), a = Math.max(g, arv, sm(1272, 1296, y)), c = a < 1 ? ceu(x / w, y / h) : [0, 0, 0], z = ruido(x, y)
    const pred = Math.max(g, y > 1240 ? .8 * sm(700, 1250, x) : 0), base = [mix(.17, .235, pred), mix(.175, .225, pred), mix(.265, .315, pred)]
    const vz = Math.max(Mv[i], Terreo[i]) / 255, halo = Mh[i] / 255, chao = y > 1240 ? Math.pow(cl(1 - Math.hypot((x - 1750) / 1050, (y - 1400) / 170)), 1.4) * .5 : 0
    for (let q = 0; q < 3; q++) {
      const p = ft[i * 3 + q], quente = [1, .66, .34][q]
      let s = p * base[q] + p * quente * (vz * 1.02 + halo * .3 * g + chao) + vz * quente * 46
      out[i * 3 + q] = cl(mix(c[q], Math.min(250, s), a) + z, 0, 255)
    }
  }
  const im = sharp(out, { raw: { width: w, height: h, channels: 3 } })
  await im.clone().resize(2400).webp({ quality: 80 }).toFile(`${saida}/noite.webp`); await im.clone().extract({ left: 940, top: 0, width: 1780, height: 1530 }).resize({ height: 1000 }).webp({ quality: 76 }).toFile(`${saida}/noite-m.webp`)
  return im.jpeg({ quality: 90 }).toBuffer()
}
if (process.argv[1].endsWith('noite.mjs') && process.argv[2]) { fs.mkdirSync('public/cenas', { recursive: true }); if (fs.existsSync('midia/render/v-noite.png')) await sharp(await abertura('public/cenas')).resize(1600).jpeg({ quality: 88 }).toFile(process.argv[2] + '/hero.jpg'); await sharp(await encerramento('public/cenas')).resize(1600).toFile(process.argv[2] + '/fim.jpg') }
