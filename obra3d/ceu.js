// Céu de anoitecer procedural. A mesma função pinta o fundo da página e ilumina a cena 3D (como um HDRI)
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t
const interp = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (x - a) / (c - a) } return P.at(-1)[1] }
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(0, 1, x - i), v = sm(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) }
const fbm = (x, y, o = 6) => { let s = 0, a = .5; for (let k = 0; k < o; k++) { s += a * vn(x, y); const t = x * 1.62 - y * 1.21 + 7; y = x * 1.21 + y * 1.62 + 3; x = t; a *= .5 } return s }
const TOM = [[0, [11, 15, 29]], [.35, [26, 33, 55]], [.6, [64, 56, 76]], [.76, [139, 82, 75]], [.86, [206, 122, 79]], [.93, [235, 160, 97]], [1, [240, 176, 114]]]
export const SOL = [.29, .79] // onde o sol se pôs, em fração da imagem
export function ceuFino(u, v) { // u, v em 0..1 da foto; horizonte perto de v = .8
  const e = cl(v / .82), lado = 1 - .42 * sm(.1, 1, u), k = cl(e * (.8 + .2 * lado))
  const c = [0, 1, 2].map(i => interp(TOM.map(([t, q]) => [t, q[i]]), k))
  // nuvens: faixas achatadas perto do horizonte, deformadas por outro ruído; a borda voltada para o sol acende
  const persp = 1 / (1.12 - e), X = u * 2.1 * (.5 + persp * .34), Y = persp * 1.55 + u * .16
  const wx = fbm(X * 1.7 + 9, Y * 1.7, 4) - .5, wy = fbm(X * 1.7, Y * 1.7 + 31, 4) - .5
  const n = fbm(X * 1.5 + wx * 1.2, Y * 3.1 + wy * .9), n2 = fbm(X * 1.5 + wx * 1.2 + (SOL[0] - u) * .12, Y * 3.1 + wy * .9 + .16)
  const d = sm(.44, .74, n) * sm(0, .28, e) * (1 - sm(.9, 1, e) * .6), borda = cl((n - n2) * 5 + .28), q = sm(.3, .95, e) * lado
  const luz = [mix(66, 255, q), mix(58, 142, q), mix(82, 96, q)], somb = [mix(17, 96, q), mix(20, 58, q), mix(36, 70, q)]
  const brilho = Math.exp(-(((u - SOL[0]) / .34) ** 2 + ((v - SOL[1]) / .2) ** 2))
  return c.map((x, i) => mix(mix(x * mix(1, .8, sm(.5, .9, e) * (1 - lado)), mix(somb[i], luz[i], borda), d * .62), [255, 186, 116][i], brilho * .36))
}
export const brilhoSol = (u, v) => Math.exp(-(((u - SOL[0]) / .3) ** 2 + ((v - SOL[1]) / .13) ** 2))
