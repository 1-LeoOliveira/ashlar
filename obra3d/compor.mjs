import sharp from 'sharp'
export const W = 1920, H = 1080, K = 2720 / W
const raw = async (src) => (await sharp(src).resize(W, H, { fit: 'fill' }).ensureAlpha().raw().toBuffer())
export const foto = await raw('midia/pronto.png')
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) }
const interp = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (x - a) / (c - a) } return P.at(-1)[1] }
const curb = [[560, 1413], [960, 1452], [1240, 1462], [1420, 1478], [1510, 1484], [1650, 1482], [1820, 1488], [2110, 1496], [2180, 1490], [2560, 1441], [2720, 1423]]
const px = (b, x, y, c) => b[(y * W + x) * 4 + c]
// fundo sem o prédio: céu interpolado e linha de árvores continuada
export const fundo = Buffer.from(foto)
{
  const xa = Math.round(895 / K), xb = Math.round(2612 / K), yT = Math.round(1195 / K)
  const avg = (x, y, c) => { let s = 0, n = 0; for (let j = -24; j <= 24; j += 3) for (let i = -6; i <= 6; i++) { const yy = cl(y + j, 0, H - 1); s += px(foto, x + i, yy, c); n++ } return s / n }
  const noise = (x, y) => px(foto, 40 + (x % 500), y % 700, 1) - avgCol[(y % 700) * 500 + x % 500]
  const avgCol = new Float32Array(700 * 500); for (let y = 0; y < 700; y++) for (let x = 0; x < 500; x += 1) avgCol[y * 500 + x] = (px(foto, 38 + x, y, 1) + px(foto, 42 + x, y, 1) + px(foto, 40 + x, y, 1)) / 3
  for (let y = 0; y < Math.round(1350 / K); y++) {
    const ys = Math.min(y, Math.round(1165 / K)); const A = [0, 1, 2].map(c => avg(xa - 8, ys, c)), B = [0, 1, 2].map(c => avg(xb + 40, Math.min(ys, Math.round(1140 / K)), c))
    for (let x = xa; x <= xb + 30; x++) {
      const t = (x - xa) / (xb + 30 - xa), e = sm(0, 1, t) * .5 + t * .5, f = sm(xa, xa + 25, x) * (1 - sm(xb - 10, xb + 30, x)), n = noise(x, y)
      for (let c = 0; c < 3; c++) { const i = (y * W + x) * 4 + c; let v = A[c] + (B[c] - A[c]) * e + n; if (y > yT) { // árvores espelhadas do lado esquerdo
          const span = Math.round(880 / K); let q = (x - xa) % (2 * span); q = q < span ? span - q : q - span; const o = px(foto, cl(q + 4, 0, W - 1), y, c), s = avg(cl(q + 8, 8, W - 8), Math.round(1180 / K), c); v = v * cl(o / s, 0, 1.05) }
        fundo[i] = cl(foto[i] * (1 - f) + v * f, 0, 255) }
    }
  }
}
// ajuste de cor do render para casar com a foto
const G = [1.06, 1.07, 1.08]
const solo = new Float32Array(W * H)
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x * K, Yy = y * K; solo[y * W + x] = (1 - sm(interp(curb, X) - 5, interp(curb, X) + 1, Yy)) * sm(640, 670, X) * (Yy > 1343 ? 1 : 1) }
// altura (em pavimentos acima do pódio) de cada pixel do prédio
const alt = new Float32Array(W * H)
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x * K, Yy = y * K
  const base = X < 1988 ? 1247 + (1196 - 1247) * (X - 1081) / 907 : 1196 + (1253.5 - 1196) * (X - 1988) / 581
  // 1/profundidade varia linearmente em x
  const esc = X < 1988 ? 110.5 + 57.5 * (X - 1081) / 907 : 168 + (101.5 - 168) * (X - 1988) / 581
  alt[y * W + x] = (base - Yy) / Math.max(40, esc) }
// rev: null, ou altura a partir da qual a foto já aparece; chao: 0..1 paisagismo
export async function compor(png, rev = null, chao = 0) {
  const r = await raw(png), out = Buffer.alloc(W * H * 3)
  for (let i = 0; i < W * H; i++) {
    const s = solo[i]; let a = r[i * 4 + 3] / 255 * s
    let k = 0; if (rev !== null) { k = sm(rev - .12, rev + .12, alt[i]) }
    k = Math.max(k, chao)
    for (let c = 0; c < 3; c++) { const al = r[i * 4 + 3] / 255; let v = al > 0 ? r[i * 4 + c] * G[c] : 0; const base = fundo[i * 4 + c]; v = v * a + base * (1 - a); out[i * 3 + c] = cl(v * (1 - k) + foto[i * 4 + c] * k, 0, 255) }
  }
  return sharp(out, { raw: { width: W, height: H, channels: 3 } })
}
