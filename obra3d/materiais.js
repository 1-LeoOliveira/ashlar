// Materiais procedurais: cor, normais e rugosidade saem do mesmo mapa de altura, sem emendas
import * as THREE from 'three'
const N = 2048, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t
const hash = (i, j, s) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
const mod = (a, n) => ((a % n) + n) % n
const ruido = (x, y, px, py, s) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = mod(i, px), b = mod(i + 1, px), c = mod(j, py), d = mod(j + 1, py); return mix(mix(hash(a, c, s), hash(b, c, s), u), mix(hash(a, d, s), hash(b, d, s), u), v) }
// ruído fractal que se repete a cada 1 unidade; p = frequência inicial em cada eixo
const fbm = (x, y, p, o = 5, s = 1, py = p) => { let r = 0, a = .5, k = 1; for (let i = 0; i < o; i++) { r += a * ruido(x * p * k, y * py * k, p * k, py * k, s + i); a *= .5; k *= 2 } return r / (1 - .5 ** o) }
const rng = s => () => { s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0; return ((s ^ s >>> 14) >>> 0) / 4294967296 }

// fn(x, y) devolve [altura em mm, r, g, b, rugosidade]; metros = tamanho real do ladrilho
function mapas(metros, fn, marcas) {
  const h = new Float32Array(N * N), cor = new Uint8ClampedArray(N * N * 4), rug = new Uint8ClampedArray(N * N * 4), nor = new Uint8ClampedArray(N * N * 4)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, q = fn(x / N, y / N); h[i] = q[0]; cor.set([q[1], q[2], q[3], 255], i * 4); const r = q[4] * 255; rug.set([r, r, 0, 255], i * 4) }
  marcas?.((cx, cy, raio, prof, esc, forma) => { const R = Math.ceil(raio); for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const d = Math.hypot(a, b) / raio; if (d >= 1) continue; const i = mod(Math.round(cy) + b, N) * N + mod(Math.round(cx) + a, N), k = forma ? Math.sqrt(1 - d * d) : sm(1, .55, d); h[i] += prof * k; for (let c = 0; c < 3; c++) cor[i * 4 + c] *= mix(1, esc, k) } })
  const mm = metros * 1000 / N
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, gx = (h[y * N + mod(x + 1, N)] - h[y * N + mod(x - 1, N)]) / (2 * mm), gy = (h[mod(y + 1, N) * N + x] - h[mod(y - 1, N) * N + x]) / (2 * mm), l = 1 / Math.hypot(gx, gy, 1)
    nor.set([(-gx * l * .5 + .5) * 255, (gy * l * .5 + .5) * 255, (l * .5 + .5) * 255, 255], i * 4)
  }
  const tex = (d, srgb) => { const c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').putImageData(new ImageData(d, N, N), 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t }
  return { map: tex(cor, true), normalMap: tex(nor), roughnessMap: tex(rug) }
}
const junta = (d, l) => Math.exp(-((d / l) ** 2)), perto = (x, n) => { const t = x * n; return Math.abs(t - Math.round(t)) / n }

export const TAM = { concrete: 4.88, earth: 7, wood: 1.6, rua: 9, crane: 1, fence: 2.44 }
export function criarMateriais() {
  const M = THREE.MeshPhysicalMaterial, tom = (b, k) => b.map(c => c * k)
  // concreto aparente: painéis de fôrma, rebarbas, poros, manchas e escorridos
  const cT = 4.88, concreto = mapas(cT, (x, y) => {
    const pi = Math.floor(x * 4), pj = Math.floor(y * 2), tp = hash(pi, pj, 9), macro = fbm(x, y, 3, 5, 11), med = fbm(x, y, 14, 4, 21), fino = fbm(x, y, 170, 3, 31)
    const dx = perto(x, 4) * cT, dy = perto(y, 2) * cT, j = Math.max(junta(dx, .006), junta(dy, .006)), aba = Math.max(junta(dx, .05), junta(dy, .05))
    const esc = sm(.56, .8, fbm(x, y, 46, 3, 41, 2)) * sm(.38, .62, macro), veio = fbm(x, y, 5, 3, 51, 150), umido = sm(.55, .72, fbm(x, y, 5, 5, 61))
    const k = .8 + .17 * (tp - .5) + .34 * (macro - .5) + .2 * (med - .5) + .13 * (fino - .5) + .05 * (veio - .5) - .2 * esc - .1 * aba - .22 * j - .13 * umido
    const quente = .5 + .5 * (macro - .5) * 3
    return [2.2 * j + 1.5 * med + .6 * fino + .35 * veio + 1.4 * (tp - .5) * (1 - j), mix(196, 206, quente) * k * 1.12, mix(193, 194, quente) * k * 1.12, mix(189, 178, quente) * k * 1.12, cl(.84 - .34 * umido - .16 * esc + .2 * (med - .5) + .14 * (fino - .5), .28, .98)]
  }, m => { const r = rng(5); for (let i = 0; i < 5200; i++) m(r() * N, r() * N, .8 + r() ** 5 * 5.5, -1.4 - r() * 2, .62); for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) for (const v of [.16, .5, .84]) for (const u of [.22, .78]) m((a + u) / 4 * N, (b + v) / 2 * N, 6.5, -9, .3); for (let i = 0; i < 26; i++) { const x = r() * N, y = r() * N; for (let k = 0; k < 26; k++) m(x + (r() - .5) * 60, y + (r() - .5) * 40, 2 + r() * 5, -3, .72) } })
  // terra batida: torrões, pedrisco e trilhas de pneu
  const terra = mapas(7, (x, y) => {
    const a = fbm(x, y, 4, 6, 12), b = fbm(x, y, 34, 4, 22), f = fbm(x, y, 220, 2, 32), pn = Math.max(junta(perto(x + .02 * (a - .5), 1) - .17, .035), junta(perto(x + .02 * (a - .5), 1) - .38, .035)), gomo = .5 + .5 * Math.sin(y * Math.PI * 2 * 46 + Math.abs(x * 160 % 6 - 3)), molh = sm(.62, .4, a)
    const k = .74 + .5 * (a - .5) + .36 * (b - .5) + .24 * (f - .5) - .26 * molh
    return [24 * a + 11 * b + 3 * f - pn * (9 + 8 * gomo), 150 * k, 112 * k, 86 * k, cl(.95 - .5 * molh + .15 * (b - .5), .3, 1)]
  }, m => { const r = rng(9); for (let i = 0; i < 9000; i++) { const g = 1.2 + r() ** 6 * 11; m(r() * N, r() * N, g, g * 2.1, .85 + r() * .7, true) } })
  // rua de blocos úmida: cada peça com nível, tom e brilho próprios
  const nx = 20, ny = 40, rua = mapas(4, (x, y) => {
    const fy = y * ny, j = Math.floor(fy), fx = x * nx + (j % 2) * .5, i = mod(Math.floor(fx), nx), u = fx - Math.floor(fx), v = fy - j
    const e = Math.min(Math.min(u, 1 - u) * 200, Math.min(v, 1 - v) * 100), bl = sm(1.5, 7, e), t = hash(i, j, 3), t2 = hash(i, j, 4), a = fbm(x, y, 3, 5, 13), f = fbm(x, y, 260, 2, 33), m2 = fbm(x, y, 26, 4, 23), agua = .55 * sm(.62, .36, a)
    const k = (.62 + .34 * (t - .5) + .4 * (m2 - .5) + .3 * (f - .5)) * mix(.28, 1, bl) * mix(1, .7, agua)
    const alt = 7 * bl + 1.6 * (t - .5) + ((t2 - .5) * (u - .5) + (t - .5) * (v - .5)) * 2.6 + 1.1 * m2 + .5 * f
    return [alt, 128 * k, 121 * k, 116 * k, mix(cl(.58 + .3 * (m2 - .2) + .22 * (1 - bl) + .16 * t, .4, .95), .3, agua)]
  })
  const onda = mapas(3, (x, y) => [9 * fbm(x, y, 3, 3, 15) + 2.4 * fbm(x, y, 17, 3, 25), 0, 0, 0, .03])
  const madeira = mapas(1.6, (x, y) => { const v = fbm(x, y, 2, 5, 14, 60), n = fbm(x, y, 5, 4, 24), l = Math.sin((y * 18 + n * 1.6) * Math.PI * 2) * .5 + .5, k = .74 + .4 * (v - .5) + .16 * l + .26 * (n - .5); return [1.6 * v + .5 * l, 196 * k, 158 * k, 112 * k, cl(.82 + .3 * (v - .5), .5, 1)] })
  const pintura = (c, s, gasto = .63) => mapas(1, (x, y) => { const n = fbm(x, y, 6, 6, s), f = fbm(x, y, 60, 3, s + 9), g = sm(gasto, gasto + .09, n * .8 + f * .2), k = .92 + .3 * (f - .5) + .2 * (n - .5), fe = [92, 52, 34]; return [-1.2 * g + .5 * f, mix(c[0] * k, fe[0], g), mix(c[1] * k, fe[1], g), mix(c[2] * k, fe[2], g), cl(.36 + .5 * g + .3 * (f - .5), .2, 1)] })
  const verm = pintura([186, 62, 38], 71), tap = pintura([204, 198, 188], 81, .74)
  const n = k => new THREE.Vector2(k, k), mk = (t, o = {}, k = 1) => new M({ ...t, normalScale: n(k), roughness: 1, metalness: 0, ...o })
  return {
    concrete: mk(concreto, {}, 1.25), earth: mk(terra, {}, 1), rua: mk(rua, { ior: 1.45 }, .85), wood: mk(madeira), crane: mk(verm, {}, .8), prop: mk(verm, {}, .8), band: mk(verm, {}, .6), fence: mk(tap, {}, .6), claro: mk(tap, { color: '#ddd8ce' }, .6),
    agua: new M({ color: '#1b1512', roughness: .025, ior: 1.33, specularIntensity: .62, normalMap: onda.normalMap, normalScale: n(.5) }), rebar: mk(pintura([112, 62, 42], 91), {}, .8),
  }
}
