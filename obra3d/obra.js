import * as THREE from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { criarMateriais, TAM } from './materiais.js'; import { ceuFino, brilhoSol } from './ceu.js'
import { WebGLPathTracer, DenoiseMaterial } from 'three-gpu-pathtracer'

// Câmera recuperada da foto pronto.png (2720x1530)
const F = 2055, CX = 1360, HY = 1343, S = 56, CAMH = 1.3
const dC = F / S, Cx = (1988 - CX) / S
const L = 26.8, R = 34.4
const v = new THREE.Vector3(24.56, 0, -24.1).normalize(), up = new THREE.Vector3(0, 1, 0)
const zAxis = new THREE.Vector3().crossVectors(v, up)
const site = new THREE.Matrix4().makeBasis(v, up, zAxis).setPosition(Cx, -CAMH, -dC)

export const camera = new THREE.PerspectiveCamera(2 * Math.atan(1343 / F) * 180 / Math.PI, 2720 / 2686, 0.5, 500)
camera.setViewOffset(2720, 2686, 0, 0, 2720, 1530)
camera.updateProjectionMatrix(); camera.updateMatrixWorld()

const world = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(site)
const proj = (x, y, z) => { const p = world(x, y, z); return [CX + F * p.x / -p.z, HY - F * p.y / -p.z] }
const solve = (fn, target, a, b) => { // bisseção em x de imagem
  let fa = fn(a) - target
  for (let i = 0; i < 50; i++) { const m = (a + b) / 2, fm = fn(m) - target; if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm } else b = m }
  return (a + b) / 2
}
const zAt = (px, x = 0) => solve(z => proj(x, 5, z)[0], px, -60, 3)
const xAt = (px, z = 0) => solve(x => proj(x, 5, z)[0], px, -3, 70)

const IN = 0.95
const TOP = [0, 2.94, 5.93, 8.93, 11.93, 14.95, 18.09].map(t => t + 3.925)
const TH = [0.7, .29, .29, .29, .29, .29, .33]
const zc = [1100, 1270, 1475, 1684, 1949].map(p => zAt(p, IN))
const xc = [IN, ...[2108, 2306, 2445, 2541].map(p => xAt(p, -IN))]

// ---------- texturas
function rng(s) { return () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0, (s ^ s >>> 14) >>> 0) / 4294967296) }
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t }
function noiseLayer(g, w, h, r, n, sizes, colA, alpha) {
  for (let i = 0; i < n; i++) {
    const s = sizes[0] + r() * (sizes[1] - sizes[0]), x = r() * w, y = r() * h
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      if (x + dx + s < 0 || x + dx - s > w || y + dy + s < 0 || y + dy - s > h) continue
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, s)
      gr.addColorStop(0, colA[i % colA.length] + alpha + ')'); gr.addColorStop(1, colA[i % colA.length] + '0)')
      g.fillStyle = gr; g.fillRect(x + dx - s, y + dy - s, s * 2, s * 2)
    }
  }
}
const texConcrete = canvas(1024, 1024, (g, w, h) => {
  const r = rng(7); g.fillStyle = '#c0bab1'; g.fillRect(0, 0, w, h)
  noiseLayer(g, w, h, r, 500, [30, 160], ['rgba(140,132,122,', 'rgba(205,198,188,'], .13)
  noiseLayer(g, w, h, r, 4000, [2, 7], ['rgba(110,102,94,', 'rgba(215,208,198,'], .2)
  g.strokeStyle = 'rgba(90,82,74,.35)'; g.lineWidth = 2
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke() }
})
const texBrick = canvas(1024, 1024, (g, w, h) => {
  const r = rng(3); g.fillStyle = '#b8aa98'; g.fillRect(0, 0, w, h)
  const nx = 8, ny = 12, bw = w / nx, bh = h / ny
  for (let j = 0; j < ny; j++) for (let i = -1; i < nx; i++) {
    const x = i * bw + (j % 2) * bw / 2, k = r()
    const col = `rgb(${168 + k * 30},${104 + k * 24},${78 + k * 18})`
    for (const dx of i === -1 ? [0, w] : [0]) {
      g.fillStyle = col; g.fillRect(x + dx + 4, j * bh + 4, bw - 8, bh - 8)
      g.fillStyle = 'rgba(90,35,20,.22)'; for (let q = 1; q < 5; q++) g.fillRect(x + dx + 6, j * bh + q * bh / 5, bw - 12, 2)
    }
  }
  noiseLayer(g, w, h, r, 300, [20, 80], ['rgba(230,215,200,', 'rgba(90,45,30,'], .1)
})
const texEarth = canvas(2048, 2048, (g, w, h) => {
  const r = rng(11); g.fillStyle = '#93705a'; g.fillRect(0, 0, w, h)
  noiseLayer(g, w, h, r, 500, [60, 260], ['rgba(116,80,60,', 'rgba(178,144,118,'], .2)
  noiseLayer(g, w, h, r, 5000, [3, 14], ['rgba(88,50,34,', 'rgba(198,152,118,'], .28)
  noiseLayer(g, w, h, r, 9000, [1, 3], ['rgba(70,40,28,', 'rgba(215,180,150,'], .5)
})
const texCampo = canvas(1024, 1024, (g, w, h) => {
  const r = rng(13); g.fillStyle = '#8a743f'; g.fillRect(0, 0, w, h)
  noiseLayer(g, w, h, r, 700, [20, 120], ['rgba(110,112,52,', 'rgba(188,160,98,'], .3)
  noiseLayer(g, w, h, r, 9000, [1, 4], ['rgba(70,72,34,', 'rgba(214,188,124,'], .5)
})
const texWood = canvas(512, 512, (g, w, h) => {
  const r = rng(5); g.fillStyle = '#b39a7c'; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 400; i++) { g.fillStyle = r() > .5 ? 'rgba(120,80,45,.12)' : 'rgba(225,190,145,.12)'; g.fillRect(0, r() * h, w, 1 + r() * 4) }
})
const texStone = await new THREE.TextureLoader().loadAsync('/midia/tex/pedra.png')
texStone.colorSpace = THREE.SRGBColorSpace; texStone.wrapS = THREE.MirroredRepeatWrapping; texStone.wrapT = THREE.MirroredRepeatWrapping

const mat = (o) => new THREE.MeshStandardMaterial({ roughness: .92, metalness: 0, ...o })
const M = {
  concrete: mat({ map: texConcrete, color: '#ffffff' }), brick: mat({ map: texBrick, color: '#d9d2cc' }), stone: mat({ map: texStone, color: '#dcdce0' }),
  earth: mat({ map: texEarth, roughness: 1 }), wood: mat({ map: texWood }),
  steel: mat({ color: '#8d9094', metalness: .7, roughness: .45 }), rebar: mat({ color: '#6e3a24', roughness: .8 }),
  prop: mat({ color: '#a8432a', roughness: .6 }), fence: mat({ color: '#cfc8bc' }), band: mat({ color: '#a33c22' }),
  campo: mat({ map: texCampo, roughness: 1 }), grass: mat({ color: '#b3995c', side: THREE.DoubleSide }), grass2: mat({ color: '#86803f', side: THREE.DoubleSide }), grass3: mat({ color: '#cdb27a', side: THREE.DoubleSide }),
  crane: mat({ color: '#b5482c', roughness: .55 }), ocre: mat({ color: '#bd7f2b', roughness: .5 }), escuro: mat({ color: '#2a2726', roughness: .7 }), vidro: mat({ color: '#3b4448', roughness: .15 }), claro: mat({ color: '#d8d2c6' }),
  lamp: new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffd9a0', emissiveIntensity: 14 }),
}
zc[0] = -L + .6; xc[4] = R - .6
const TILE = { concrete: 3, brick: 2.4, stone: 0, earth: 9, campo: 6, wood: 1.5, steel: 1, rebar: 1, prop: 1, fence: 1, band: 1, crane: 1, ocre: 1, escuro: 1, vidro: 1, claro: 1, lamp: 1 }

// ---------- peças
let bag
const add = (m, g) => (bag[m] ??= []).push(g)
const sorte = rng(77)
function box(m, x0, x1, y0, y1, z0, z1) {
  if (x1 - x0 < .004 || y1 - y0 < .004 || z1 - z0 < .004) return
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv
  const T = noite && TAM[m] || TILE[m], tu = m === 'stone' ? 5.4 : T, tv = m === 'stone' ? 1.35 : T, du = noite ? sorte() : 0, dv = noite ? sorte() : 0 // cada peça pega outro pedaço da textura
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i))
    const a = ax > .5 ? p.getZ(i) : p.getX(i), b = ay > .5 ? p.getZ(i) : p.getY(i)
    uv.setXY(i, a / tu + du, b / tv + dv)
  }
  add(m, g)
}
const Y = new THREE.Vector3(0, 1, 0)
function bar(m, a, b, r, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length(); if (len < .01) return
  const g = new THREE.CylinderGeometry(r, r, len, seg, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.normalize())); g.translate(...A.add(B).multiplyScalar(.5).toArray()); add(m, g)
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ease = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3) }
const seg = (t, a, b) => ease((t - a) / (b - a))

function terrain() {
  const g = new THREE.PlaneGeometry(120, 110, 240, 220); g.rotateX(-Math.PI / 2); g.translate(28, 0, -32)
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i)
    let h = .05 * Math.sin(x * 1.7 + z * .8) + .04 * Math.sin(z * 2.9 - x * 1.1) + .03 * Math.sin(x * 5.3) * Math.sin(z * 4.7)
    if (noite) h = h * .8 + .075 * Math.sin(x * .43 + 1.3) * Math.sin(z * .37 + .4) + .05 * Math.sin(x * .9 - z * .6)
    p.setY(i, h - .06); uv.setXY(i, x / (noite ? TAM.earth : 9), z / (noite ? TAM.earth : 9))
  }
  g.computeVertexNormals(); add('earth', g)
}
function mound(cx, cz, r, h) {
  const g = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .1 * Math.sin(x * 9 + z * 5) + .06 * Math.sin(z * 17 + y * 8); p.setXYZ(i, cx + x * r * k, y * y * h * k - .05, cz + z * r * k); uv.setXY(i, x * r / 9, z * r / 9 + y * .2) }
  g.computeVertexNormals(); add('earth', g)
}
function starters(x, z, y, h = 1) { for (const dx of [-.16, 0, .16]) for (const dz of [-.16, .16]) bar('rebar', [x + dx, y, z + dz], [x + dx, y + h, z + dz], .018, 5) }

function grupo(fn, pos, yaw) { // desenha em coordenadas locais e posiciona
  const n = {}; for (const k in bag) n[k] = bag[k].length
  fn(); const mt = new THREE.Matrix4().makeRotationY(yaw).setPosition(...pos)
  for (const k in bag) for (let i = n[k] || 0; i < bag[k].length; i++) bag[k][i].applyMatrix4(mt)
}
function capim(corte) { // corte 0..1: a limpeza avança da esquerda para a direita
  if (corte >= 1) return
  // manto de campo sob as folhas, recolhido junto com a limpeza
  const rc = rng(31); for (let x = -30; x < 66; x += .5) for (let z = -70; z < 22; z += .5) { const f = (x * .55 - z + 14) / 100; if (corte <= 0 || f > corte * 1.05 - .02 + .06 * rc()) { box('campo', x, x + .5, -.1, .05, z, z + .5) } }
  const r = rng(21), by = { grass: [], grass2: [], grass3: [] }
  for (let i = 0; i < 330000; i++) {
    const perto = r() < .6, x = perto ? -22 + r() * 46 : -14 + r() * 74, z = perto ? 20 - r() * 44 : 14 - r() * 76
    const k = r(), h0 = .12 + .3 * r() * (.55 + .45 * Math.sin(x * .7) * Math.sin(z * .5 + 1)), a = r() * 6.28, w = .018 + r() * .03
    const frente = (x * .55 - z + 14) / 100, lado = clamp((frente - corte * 1.05) * 14 + .5 * r()); if (lado <= 0) continue
    const h = h0 * lado, dx = Math.cos(a) * w, dz = Math.sin(a) * w, tx = (r() - .5) * h * .9, tz = (r() - .5) * h * .9
    ;(k < .42 ? by.grass : k < .5 + .4 * (.5 + .5 * Math.sin(x * .35 + 2) * Math.sin(z * .28)) ? by.grass2 : by.grass3).push(x - dx, -.05, z - dz, x + dx, -.05, z + dz, x + tx, h, z + tz)
  }
  for (const m in by) if (by[m].length) {
    const g = new THREE.BufferGeometry(), n = by[m].length / 3, nn = new Float32Array(n * 3); for (let i = 0; i < n; i++) { nn[i * 3] = -.55; nn[i * 3 + 1] = .75; nn[i * 3 + 2] = .35 }
    g.setAttribute('position', new THREE.Float32BufferAttribute(by[m], 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); add(m, g)
  }
}
function escavadeira(pos, yaw, giro, lanca, braco) {
  grupo(() => {
    for (const z of [-1.15, 1.15]) {
      box('escuro', -1.75, 1.75, .06, .84, z - .28, z + .28)
      for (const x of [-1.75, 1.75]) bar('escuro', [x, .45, z - .28], [x, .45, z + .28], .39, 18)
      for (let i = 0; i < 5; i++) bar('steel', [-1.3 + i * .65, .3, z - .3], [-1.3 + i * .65, .3, z + .3], .16, 12)
    }
    bar('escuro', [0, .8, 0], [0, 1.1, 0], .75, 20)
  }, pos, yaw)
  grupo(() => {
    box('ocre', -2.2, .9, 1.1, 1.75, -1.25, 1.25); box('ocre', -2.3, -.4, 1.75, 2.3, -1.2, 1.2); box('escuro', -2.45, -2.2, 1.1, 2.1, -1.2, 1.2)
    box('ocre', -.35, 1.15, 1.75, 1.95, .3, 1.25); box('vidro', -.3, 1.1, 1.95, 2.85, .34, 1.21); box('ocre', -.38, 1.18, 2.85, 2.97, .27, 1.28)
    for (const [x, z] of [[-.33, .33], [1.13, .33], [-.33, 1.22], [1.13, 1.22]]) bar('ocre', [x, 1.95, z], [x, 2.9, z], .05)
    const p0 = [.9, 1.6, -.25], p1 = [.9 + 2.5 * Math.cos(lanca + .35), 1.6 + 2.5 * Math.sin(lanca + .35), -.25], p2 = [p1[0] + 2.9 * Math.cos(lanca - .35), p1[1] + 2.9 * Math.sin(lanca - .35), -.25]
    bar('ocre', p0, p1, .24, 4); bar('ocre', p1, p2, .2, 4)
    const p3 = [p2[0] + 2.5 * Math.cos(braco), p2[1] + 2.5 * Math.sin(braco), -.25]
    bar('ocre', [p2[0] - .5 * Math.cos(braco), p2[1] - .5 * Math.sin(braco), -.25], p3, .16, 4)
    bar('steel', [.9, 1.3, -.25], [(p0[0] + p1[0]) / 2 + .5, (p0[1] + p1[1]) / 2, -.25], .07, 8); bar('steel', [p1[0] + .3, p1[1] + .35, -.25], [p2[0] - .5 * Math.cos(braco), p2[1] - .5 * Math.sin(braco), -.25], .07, 8)
    const c = [p3[0] - .25, p3[1] - .3]; box('escuro', c[0] - .45, c[0] + .35, c[1] - .4, c[1] + .35, -.8, .3)
  }, pos, giro)
}
function gabarito(g) {
  const k = seg(g, .3, .48), fim = 1 - seg(g, .86, 1); if (k <= 0 || fim <= 0) return
  const x0 = xc[0] - 2, x1 = xc[4] + 1.2, z0 = zc[0] - 1.2, z1 = zc[4] + 2, H = .95 * fim
  for (let z = z0; z <= z1; z += 1.8) bar('wood', [x0, -.1, z], [x0, H * k, z], .035, 4); for (let x = x0; x <= x1; x += 1.8) bar('wood', [x, -.1, z1], [x, H * k, z1], .035, 4)
  if (k > .5) { box('wood', x0 - .02, x0 + .02, H * k - .16, H * k, z0, z1); box('wood', x0, x1, H * k - .16, H * k, z1 - .02, z1 + .02) }
  const l = seg(g, .42, .6)
  if (l > 0) { for (const z of zc) bar('prop', [x0, H * k, z], [x0 + (x1 - x0) * l, H * k, z], .014, 4); for (const x of xc) bar('prop', [x, H * k, z1], [x, H * k, z1 - (z1 - z0) * l], .014, 4) }
}
function fundacao(g) {
  let i = 0; const N = xc.length * zc.length
  for (const x of xc) for (const z of [...zc].reverse()) {
    const o = i++ / N * .16, arm = seg(g, .5 + o, .62 + o), c = seg(g, .64 + o, .78 + o)
    if (arm > 0) { starters(x, z, -.1, 1.45 * arm); if (g < 1) for (const y of [.15, .4]) if (arm > .8 && c < .8) for (const q of [-.5, 0, .5]) { bar('rebar', [x - .6, y, z + q], [x + .6, y, z + q], .014, 4); bar('rebar', [x + q, y, z - .6], [x + q, y, z + .6], .014, 4) } }
    if (c > 0) box('concrete', x - .7, x + .7, -.05, -.05 + .55 * c, z - .7, z + .7)
  }
  const v = seg(g, .84, 1)
  if (v > 0) { for (const x of xc) box('concrete', x - .2, x + .2, 0, .38, zc[4] + (zc[0] - zc[4]) * v, zc[4]); for (const z of zc) box('concrete', xc[0], xc[0] + (xc[4] - xc[0]) * v, 0, .38, z - .2, z + .2) }
}
// grua de torre atrás do prédio
export const GRUA = { x: 13, z: -31.5, h: 33 }
function grua(alt, ang, jib, carga) {
  if (alt <= .5) return
  const { x, z } = GRUA, w = .8, P = 1.6, n = Math.floor(alt / P), H = n * P
  for (const a of [-w, w]) for (const b of [-w, w]) bar('crane', [x + a, 0, z + b], [x + a, H, z + b], .085, 4)
  for (let i = 0; i < n; i++) { const y = i * P, q = i % 2 ? 1 : -1
    for (const s of [-w, w]) { bar('crane', [x - w * q, y, z + s], [x + w * q, y + P, z + s], .045, 4); bar('crane', [x + s, y, z - w * q], [x + s, y + P, z + w * q], .045, 4); bar('crane', [x - w, y + P, z + s], [x + w, y + P, z + s], .045, 4); bar('crane', [x + s, y + P, z - w], [x + s, y + P, z + w], .045, 4) } }
  box('concrete', x - 2.2, x + 2.2, 0, .8, z - 2.2, z + 2.2)
  if (jib <= .02) return
  grupo(() => {
    bar('claro', [0, 0, 0], [0, .9, 0], 1, 16); box('claro', .4, 2, .5, 2.6, 1, 2.3); box('vidro', .9, 2.05, 1.3, 2.4, 1.05, 2.32)
    const L1 = 32 * jib, L2 = 11 * jib, y = 2.6, t = 7.5
    for (const a of [-.6, .6]) for (const b of [-.6, .6]) bar('crane', [a, .8, b], [0, t, 0], .07, 4)
    for (const b of [-.6, .6]) bar('crane', [-L2, y - .5, b], [L1, y - .5, b], .065, 4); bar('crane', [0, y + .7, 0], [L1, y + .7, 0], .07, 4)
    for (let a = 0; a < L1 - 1; a += 1.5) for (const b of [-.6, .6]) { bar('crane', [a, y - .5, b], [a + .75, y + .7, 0], .035, 4); bar('crane', [a + .75, y + .7, 0], [Math.min(a + 1.5, L1), y - .5, b], .035, 4) }
    for (let a = -L2; a < 0; a += 1.5) bar('crane', [a, y - .5, -.6], [a, y - .5, .6], .05, 4)
    box('concrete', -L2, -L2 + 2.4, y - 2.1, y - .5, -.55, .55)
    bar('steel', [0, t, 0], [L1 * .62, y + .7, 0], .03, 4); bar('steel', [0, t, 0], [-L2 + 1, y - .4, 0], .03, 4)
    if (carga) { const cx = L1 * carga[0], cy = y - .6 - carga[1]; box('claro', cx - .7, cx + .7, y - .85, y - .55, -.6, .6); for (const d of [-.2, .2]) bar('escuro', [cx + d, y - .8, 0], [cx + d, cy + 1.6, 0], .022, 4); bar('escuro', [cx, cy + 1.6, 0], [cx - 1.3, cy, 0], .02, 4); bar('escuro', [cx, cy + 1.6, 0], [cx + 1.3, cy, 0], .02, 4); for (let i = 0; i < 6; i++) bar('rebar', [cx - 2.4, cy - .1 - (i % 2) * .09, -.25 + i * .09], [cx + 2.4, cy - .1 - (i % 2) * .09, -.25 + i * .09], .05, 5) }
  }, [x, H, z], ang)
}
function guarda(y, e, fim) { // guarda-corpo provisório na borda da laje
  const X = R * e; if (X < 1 || fim) return
  for (const h of [.55, 1.1]) { box('wood', .05, .09, y + h, y + h + .1, -L, -.05); box('wood', .05, X, y + h, y + h + .1, -.09, -.05) }
  for (let z = -.1; z > -L; z -= 2.2) bar('crane', [.12, y, z], [.12, y + 1.25, z], .03, 4); for (let x = .1; x < X; x += 2.2) bar('crane', [x, y, -.12], [x, y + 1.25, -.12], .03, 4)
}
function yard(sup, g) {
  fundacao(g); gabarito(g)
  const cerca = seg(g, .06, .3), some = 1 - seg(sup, 2, 3)
  // tapume, painel por painel
  let q = 0; const alto = () => { const k = clamp(cerca * 40 - q++); return 2.3 * k * some }
  for (let z = -27; z > -62; z -= 2.44) { const h = alto(); box('fence', 1.9, 1.98, 0, h, z - 2.4, z); if (h > 1) box('band', 1.86, 1.9, .15, .5, z - 2.4, z) }
  q = 8; for (let x = 34; x < 62; x += 2.44) { const h = alto(); box('fence', x, x + 2.4, 0, h, -2.1, -2.02); if (h > 1) box('band', x, x + 2.4, .15, .5, -2.02, -1.98) }
  q = 14; for (let x = 2; x < 62; x += 2.44) box('fence', x, x + 2.4, 0, alto(), -34.1, -34)
  // materiais
  const mo = seg(g, .16, .6); if (mo > .02) { mound(-5.2, -17.5, 2.4 * (.5 + .5 * mo), 1.3 * mo); mound(-4.6, -21, 1.9 * (.5 + .5 * mo), 1 * mo) }
  if (g > .05 && g < .84) { const a = clamp(g / .8), vem = 1 - seg(g, .05, .22), vai = Math.pow(clamp((g - .6) / .24), 2); escavadeira([-3.4 + 44 * vem + 44 * vai, 0, -9 - 4.5 * (1 - seg(a, .1, .6)) + 4 * vem], 0, 1.35 + 1.5 * Math.sin(a * 13), .62 + .16 * Math.sin(a * 21), -1.75 + .35 * Math.sin(a * 21 + 1)) }
  if (g > .8) for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) bar('rebar', [-3.9 + j * .07, .2 + i * .07, -13.5], [-3.9 + j * .07, .2 + i * .07, -7.5], .03, 5)
  if (g > .8) for (const z of [-13, -10.5, -8]) box('wood', -4.1, -3.1, 0, .16, z, z + .15)
  if (g > .48) for (let i = 0; i < 7 * seg(g, .48, .7); i++) box('wood', 10, 13, .1 + i * .13, .2 + i * .13, 2.2, 3.7 - (i % 2) * .1)
  if (sup > 0) for (const [x, z] of [[-3.2, -4.6], [-3.1, -2.6], [4, 2.6], [6.4, 2.7]]) { // paletes de pedra ashlar
    box('wood', x - .7, x + .7, 0, .14, z - .6, z + .6)
    for (let k = 0; k < 3; k++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) box('stone', x - .62 + a * .63, x - .02 + a * .63, .14 + k * .33, .46 + k * .33, z - .52 + b * .53, z - .01 + b * .53)
  }
}
function wallOpen(m, axis, c, a0, a1, y0, y1, grow, open) {
  const top = y0 + (y1 - y0) * grow, W = (p, q, r, s) => axis === 'z' ? box(m, c - .09, c + .09, r, Math.min(s, top), p, q) : box(m, p, q, r, Math.min(s, top), c - .09, c + .09)
  if (!open) return W(a0, a1, y0, y1)
  const w = a1 - a0, o0 = a0 + w * open[0], o1 = a0 + w * open[1], s = y0 + open[2], l = y0 + open[3]
  W(a0, o0, y0, y1); W(o1, a1, y0, y1); if (open[2] > 0) W(o0, o1, y0, s); if (top > l) W(o0, o1, l, y1)
}
function scaffold(k) {
  if (k <= 0) return
  const H = 23.6 * k, run = (len, P) => {
    const n = Math.round(len / 2.4), st = len / n
    for (let i = 0; i <= n; i++) for (const o of [.45, 1.45]) bar('steel', P(i * st, 0, o), P(i * st, H, o), .032)
    for (let y = 2; y <= H; y += 2) { for (const o of [.45, 1.45]) bar('steel', P(0, y, o), P(len, y, o), .026); for (let i = 0; i <= n; i++) bar('steel', P(i * st, y, .45), P(i * st, y, 1.45), .024) }
    for (let y = 1; y + 1 <= H; y += 2) bar('steel', P(0, y + 2 > H ? H : y + 2, 1.45), P(len, y + 2 > H ? H : y + 2, 1.45), .02)
    for (let i = 0; i < n; i += 3) for (let y = 0; y + 4 <= H; y += 4) bar('steel', P(i * st, y, 1.48), P((i + 1) * st, y + 4, 1.48), .022)
    return [len, P]
  }
  run(L, (a, y, o) => [-o, y, -a]); run(R, (a, y, o) => [a, y, o])
  for (let y = 4; y <= H; y += 4) { box('wood', -1.4, -.5, y, y + .05, -L, 0); box('wood', 0, R, y, y + .05, .5, 1.4) }
}
export let noite = false, giroFixo = null; let envHDR, lampadas = [], MN
// g: terreno e fundação 0..1  s: estrutura 0..1  m: alvenaria 0..1
export function state(s, m, g = 1) {
  bag = {}; terrain(); yard(m, g); capim(clamp(g / .32))
  if (g < 1) s = -1
  const alt = GRUA.h * (m > 0 ? 1 - seg(m, .78, 1) : seg(s, .02, .16)), giro = giroFixo ?? -.35 + 1.15 * Math.sin(s * 9 + m * 4)
  grua(alt, giro, m > 0 ? 1 - seg(m, .66, .8) : seg(s, .15, .24), giroFixo !== null ? [.52, 6] : s > .22 && m < .6 ? [.45 + .25 * Math.sin(s * 14 + m * 6), 4 + 3 * Math.sin(s * 23 + m * 9)] : null)
  const N = 7, span = 1 / (N + .35)
  for (let f = 0; f < N; f++) {
    const y0 = f === 0 ? .38 : TOP[f - 1], y1 = TOP[f] - TH[f], a = f * span
    if (s < a) break
    // pilares, um após o outro
    let i = 0
    for (const x of xc) for (const z of [...zc].reverse()) {
      const g = seg(s, a + span * (.0 + .018 * i), a + span * (.18 + .018 * i)); i++
      const last = f === N - 1
      if (g > 0) box('concrete', x - .22, x + .22, y0, y0 + (y1 - y0) * g, z - .22, z + .22)
      if (g < 1) starters(x, z, y0 + (y1 - y0) * g, Math.min(1, .9))
    }
    // laje avança do fundo para a frente
    const k = clamp((s - a - span * .5) / (span * .62)); const e = k * k * (3 - 2 * k)
    if (e > 0) {
      guarda(TOP[f], e, m > .1 + f * .1 || (f < N - 1 && s > a + span * 1.02 && f === 0))
      box('concrete', 0, R * e, y1, TOP[f], -L, 0)
      if ((s - a) / span < 2.4 && m < .02) box('wood', 0, Math.min(R, R * e + .5), y1 - .04, y1, -L, 0)
    }
    // escoras somem dois pavimentos depois
    const old = (s - a) / span
    if (old > .35 && old < 2.4 && m < .02) {
      const lim = R * clamp((old - .35) / .55)
      for (let x = 1.9; x < R && x < lim + .1; x += 2.1) for (let z = -1.9; z > -L; z -= 2.1) if (x < 6.5 || z > -6.5) bar('prop', [x, y0, z], [x, y1 - .04, z], .035)
    }
    if (f === N - 1 && e >= 1 && m < .3) for (const x of xc) for (const z of zc) starters(x, z, TOP[f], .7)
  }
  if (m > 0) {
    scaffold(seg(m, 0, .55))
    const rows = (f) => seg(m, .08 + f * .1, .3 + f * .1)
    for (let f = 1; f < N; f++) {
      const y0 = TOP[f - 1], y1 = TOP[f] - TH[f], g = rows(f)
      if (g <= 0) continue
      const op = [[.3, .85, .9, 2.2], [.25, .9, 0, 2.25], [.3, .92, 0, 2.25], [.45, .92, .8, 2.25]]
      for (let i = 0; i < 4; i++) wallOpen('brick', 'z', IN + .05, zc[i] + .22, zc[i + 1] - .22, y0, y1, g, op[i])
      wallOpen('concrete', 'x', -IN + .05, xc[0] + .22, xc[1] - .22, y0, y1, g, null)
      wallOpen('brick', 'x', -IN + .05, xc[1] + .22, xc[2] - .22, y0, y1, g, [.62, .88, .9, 2.2])
      wallOpen('brick', 'x', -IN + .05, xc[2] + .22, xc[3] - .22, y0, y1, g, [.35, .9, 0, 2.25])
      wallOpen('brick', 'x', -IN + .05, xc[3] + .22, xc[4] - .22, y0, y1, g, null)
      // divisórias internas dão profundidade
      box('brick', IN + 5, IN + 5.15, y0, y0 + (y1 - y0) * g, zc[0], zc[4])
    }
    const p = seg(m, .82, 1), T = TOP[6], w = 1.04 * p
    if (p > 0) { box('concrete', .12, .3, T, T + w, -L + .12, -.12); box('concrete', .12, R - .12, T, T + w, -.3, -.12) }
    // base de pedra em fiadas
    const st = Math.floor(seg(m, .3, 1) * 8) / 8 * 2.66
    if (st > 0) { box('stone', .1, .5, 0, st, zAt(1591, .1), -.1); box('stone', .1, .5, 0, st, zAt(990, .1), zAt(1379, .1)); box('stone', .1, xAt(2227, -.1), 0, st, -.5, -.1); box('stone', xAt(2400, -.1), xAt(2590, -.1), 0, st * .9, -.5, -.1) }
  }
  const scene = new THREE.Scene()
  for (const k in bag) { const g = mergeGeometries(bag[k].map(g => { const q = g.index ? g.toNonIndexed() : g; return q })); g.applyMatrix4(site); scene.add(new THREE.Mesh(g, noite ? MN[k] || M[k] : M[k])) }
  const sun = new THREE.DirectionalLight('#ffd9ae', 4.9); sun.position.set(-8.5, 4.3, 4.6); sun.target.position.set(0, 0, 0); scene.add(sun, sun.target)
  scene.environment = env; scene.environmentIntensity = 1
  if (noite) {
    sun.visible = false; scene.environment = envHDR ??= ceuHDR(); scene.environmentIntensity = 1.5
    // refletores grandes: a borda da sombra fica suave
    const area = (de, para, w, h, i, cor) => { const l = new THREE.RectAreaLight(cor, i, w, h); l.position.copy(world(...de)); l.lookAt(world(...para)); scene.add(l) }
    area([-30, 17, 22], [6, 5, -8], 16, 10, 5, '#b4c0e8'); area([34, 15, 24], [16, 6, -4], 12, 9, 4.6, '#e9b79c')
    area([-7, 8.5, 9], [5, 2, -6], 2.8, 2, 105, '#ffd6a6'); area([25, 6.5, 8], [17, 6, -3], 2.4, 1.6, 60, '#ffd0a0')
    const lam = []; lampadas = []; const Q = [[5, -5], [5, -15], [5, -23], [17, -5], [29, -5]]
    for (let f = 0; f < N; f++) { const y = TOP[f] - TH[f] - .16; if (s < (f + .95) * span) continue
      for (const [x, z] of Q) { const n = (f * 3 + Math.abs(x + z)) % 5; if (n === 1) continue; const i = [60, 0, 78, 92, 70][n]; area([x, y, z], [x, y - 5, z + .001], 1.8, .5, i * 1.35, n === 3 ? '#ffc98c' : '#ffb871'); const b = new THREE.BoxGeometry(.26, .07, 1.8); b.translate(x, y + .07, z); lam.push(b); const w = world(x, y, z); lampadas.push([w.x, w.y, w.z, i / 80]) } }
    if (lam.length) { const b = mergeGeometries(lam); b.applyMatrix4(site); scene.add(new THREE.Mesh(b, M.lamp)) }
    // água nas partes baixas do terreno, meio-fio e rua molhada: refletem o prédio
    const chapa = (m, y, x0, x1, z0, z1) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); g.applyMatrix4(site); scene.add(new THREE.Mesh(g, m)) }
    chapa(MN.agua, -.115, -30, 60, -60, 20)
    const guia = [[-700, 1396], [560, 1413], [960, 1452], [1240, 1462], [1420, 1478], [1510, 1484], [1650, 1482], [1820, 1488], [2110, 1496], [2180, 1490], [2560, 1441], [2720, 1423], [4300, 1392]].map(([X, Y]) => { const d = F * CAMH / (Y - HY); return [(X - CX) / F * d, d] })
    const P = [], U = [], I = [], alto = .13 - CAMH, base = .02 - CAMH; guia.forEach(([x, d], i) => { for (const [e, y] of [[0, base], [.02, alto], [.17, alto], [.19, alto - .16]]) { P.push(x, y, -(d + e)); U.push(x / 2, (y + d + e) / 2) } if (i) for (let q = 0; q < 3; q++) { const a = (i - 1) * 4 + q, b = i * 4 + q; I.push(a, b, a + 1, b, b + 1, a + 1) } })
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); gg.setIndex(I); const gs = gg.toNonIndexed(); gs.computeVertexNormals(); scene.add(new THREE.Mesh(gs, MN.concrete))
    const V = [], T = []; const tri = (...q) => q.forEach(([x, z]) => { V.push(x, .03 - CAMH, z); T.push((x * .86 + z * .5) / TAM.rua, (z * .86 - x * .5) / TAM.rua) })
    for (let i = 1; i < guia.length; i++) { const [a, da] = guia[i - 1], [b, db] = guia[i]; tri([a, -da], [a, 6], [b, -db]); tri([b, -db], [a, 6], [b, 6]) }
    const gr = new THREE.BufferGeometry(); gr.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); gr.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); gr.computeVertexNormals(); scene.add(new THREE.Mesh(gr, MN.rua))
    // poças de contorno irregular sobre os blocos; a maior fica diante do prédio e espelha a estrutura
    const sp = rng(41), PV = []; for (const [X, d, R] of [[1830, 13.1, 2.35], [1290, 14.4, 1.7], [2420, 13.7, 1.6]]) { const cx = (X - CX) / F * d, pt = a => { const k = R * (1 + .16 * Math.sin(a * 2 + X) + .12 * Math.sin(a * 5 + 1) + .06 * Math.sin(a * 13 + X)); return [cx + Math.cos(a) * k * 1.35, .037 - CAMH, -(d + Math.sin(a) * k * .8)] }; for (let a = 0; a < 90; a++) PV.push(cx, .037 - CAMH, -d, ...pt(a / 90 * Math.PI * 2), ...pt((a + 1) / 90 * Math.PI * 2)) }
    for (let q = 0; q < 30; q++) { const d = 14.6 + sp() ** 1.5 * 20, X = -300 + sp() * 3300, R = .35 + sp() ** 2 * 2.1, lim = guia.findIndex(([x]) => x > (X - CX) / F * d), [xa, da] = guia[Math.max(0, lim - 1)], [xb, db] = guia[Math.max(1, lim)], cx = (X - CX) / F * d, borda = da + (db - da) * (cx - xa) / (xb - xa) - .4; if (d + R * .5 > borda) continue
      const f1 = sp() * 6, f2 = sp() * 6, pt = a => { const k = R * (1 + .24 * Math.sin(a * 2 + f1) + .16 * Math.sin(a * 5 + f2)); return [cx + Math.cos(a) * k * 1.5, .036 - CAMH, -(d + Math.sin(a) * k * .75)] }
      for (let a = 0; a < 120; a++) PV.push(cx, .036 - CAMH, -d, ...pt(a / 120 * Math.PI * 2), ...pt((a + 1) / 120 * Math.PI * 2)) }
    const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(PV, 3)); gp.setAttribute('uv', new THREE.Float32BufferAttribute(PV.flatMap((q, i) => i % 3 === 1 ? [] : [q / 3]), 2)); gp.computeVertexNormals(); scene.add(new THREE.Mesh(gp, MN.agua))
  }
  return scene
}
// céu em degradê, quente à esquerda e azulado à direita
const env = (() => {
  const w = 256, h = 128, d = new Float32Array(w * h * 4)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const el = (j / h - .5) * Math.PI, az = (i / w) * Math.PI * 2 // three: centro = -Z... aproximação
    const dir = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az))
    const warm = clamp(.5 - dir.x * .5), k = clamp(dir.y)
    const c = new THREE.Color('#aeb6c0').lerp(new THREE.Color('#f6dcb2'), warm * (1 - k * .7)); if (dir.y < 0) c.set('#8a6a52').multiplyScalar(.6)
    d.set([c.r, c.g, c.b, 1], (j * w + i) * 4)
  }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t
})()

// céu HDR: a mesma pintura do fundo da página, em luz linear e com o clarão do pôr do sol acima de 1
function ceuHDR() {
  const w = 1536, h = 768, d = new Float32Array(w * h * 4)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const el = ((j + .5) / h - .5) * Math.PI, az = ((i + .5) / w - .5) * Math.PI * 2, x = Math.cos(az), z = Math.sin(az), fr = Math.max(-z, .22), at = clamp((-z + .25) / .6)
    let c = [.012, .011, .013]
    if (el > -.02) { const u = .5 + clamp(x / fr * F / 2720, -1.1, 1.1), v = Math.max(0, (HY - F * Math.tan(Math.min(1.5, Math.max(0, el))) / Math.max(.5, -z)) / 1530), q = ceuFino(u, v), g = -z > 0 ? brilhoSol(u, v) : 0; c = q.map((t, k) => Math.pow(t / 255, 2.2) * (1 + g) * [mixa(.42, 1, at), mixa(.5, 1, at), mixa(.8, 1, at)][k]) }
    const copa = .062 + .02 * Math.sin(az * 9 + 1) + .012 * Math.sin(az * 31) + .008 * Math.sin(az * 83); if (el > -.02 && el < copa) c = [.012, .012, .011] // linha de árvores
    d.set([...c, 1], (j * w + i) * 4)
  }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t
}
const mixa = (a, b, t) => a + (b - a) * t

let renderer, pt
const dn = new DenoiseMaterial({ transparent: false, blending: THREE.NoBlending }); const quad = new FullScreenQuad(dn)
dn.sigma = 2.5; dn.threshold = .07; dn.kSigma = 1
export function init(w, h) {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true })
  renderer.setPixelRatio(1); renderer.setSize(w, h); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.NoToneMapping; document.body.append(renderer.domElement)
  renderer.shadowMap.enabled = true
}
async function shot(scene, spp, cam = camera) {
  if (!pt) { pt = new WebGLPathTracer(renderer); pt.bounces = 4; pt.tiles.set(2, 2); pt.renderToCanvas = true; pt.rasterizeScene = false; pt.dynamicLowRes = false; pt.fadeDuration = 0; pt.minSamples = 1; pt.renderDelay = 0; pt.filterGlossyFactor = 1; pt.textureSize.set(2048, 2048) }
  scene.background = null; pt.setScene(scene, cam)
  let i = 0; while (pt.samples < spp) { pt.renderSample(); if (++i % 12 === 0) await new Promise(r => setTimeout(r)) }
  dn.map = pt.target.texture; renderer.setRenderTarget(null); renderer.autoClear = true; quad.render(renderer)
  return renderer.domElement.toDataURL('image/png')
}
// abertura em HDR: luz, oclusão de ambiente e profundidade, lidas em ponto flutuante
const ALT = 1640 // altura em pixels da foto: 110 a mais de rua que a imagem original
let lido
const camNoite = () => { const c = camera.clone(); c.setViewOffset(2720, 2686, 0, 0, 2720, ALT); c.updateProjectionMatrix(); c.updateMatrixWorld(); return c }
async function hdr(passe, s, giro, spp, w) {
  const info = {}, h = Math.round(w * ALT / 2720); renderer.setSize(w, h); pt = null; noite = true; giroFixo = giro; MN ??= criarMateriais(); const sc = state(s, 0, 1), cam = camNoite(), T = () => new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), alvo = T()
  if (passe === 'albedo' || passe === 'normal') { // guias para limpar o ruído sem perder textura
    alvo.samples = 4; const c = new Map(); sc.traverse(o => { if (!o.isMesh) return; const m = o.material; if (!c.has(m)) c.set(m, passe === 'albedo' ? new THREE.MeshBasicMaterial({ map: m.map, color: m === M.lamp ? '#fff' : m.color, side: m.side }) : new THREE.MeshNormalMaterial({ normalMap: m.normalMap, side: m.side })); o.material = c.get(m); if (m.normalMap) c.get(m).normalScale?.copy(m.normalScale) })
    sc.environment = null; for (const m of [M, MN]) for (const q of Object.values(m)) if (q.map) q.map.anisotropy = q.normalMap ? (q.normalMap.anisotropy = 16) : 16; renderer.setRenderTarget(alvo); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(null)
  } else if (passe === 'prof') {
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float d; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); d = -p.z; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float d; void main(){ gl_FragColor = vec4(d,d,d,1.); }' })
    sc.environment = null; sc.overrideMaterial = m; renderer.setRenderTarget(alvo); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(null)
  } else {
    if (passe === 'oclusao') { const b = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1 }), e = new Float32Array(8 * 4 * 4).fill(1), t = new THREE.DataTexture(e, 8, 4, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true; const fora = []; sc.traverse(o => { if (o.isMesh) o.material = b; if (o.isLight) fora.push(o) }); fora.forEach(o => o.removeFromParent()); sc.environment = t; sc.environmentIntensity = 1; sc.updateMatrixWorld() }
    pt = new WebGLPathTracer(renderer); pt.bounces = passe === 'oclusao' ? 1 : 6; pt.tiles.set(3, 3); pt.renderToCanvas = false; pt.rasterizeScene = false; pt.dynamicLowRes = false; pt.fadeDuration = 0; pt.minSamples = 1; pt.renderDelay = 0; pt.filterGlossyFactor = .35; pt.textureSize.set(2048, 2048)
    sc.background = null; pt.setScene(sc, cam); let i = 0; const t0 = performance.now(); while (pt.samples < spp) { pt.renderSample(); if (++i % 9 === 0) await new Promise(r => setTimeout(r)) }
    info.ms = Math.round(performance.now() - t0)
    const f = new DenoiseMaterial({ transparent: false, blending: THREE.NoBlending, toneMapped: false }); f.sigma = passe === 'oclusao' ? 1.6 : .01; f.threshold = .06; f.kSigma = 1; f.map = pt.target.texture; const q = new FullScreenQuad(f); renderer.setRenderTarget(alvo); q.render(renderer); renderer.setRenderTarget(null)
  }
  lido = new Float32Array(w * h * 4); renderer.readRenderTargetPixels(alvo, 0, 0, w, h, lido); alvo.dispose(); pt = null; sc.traverse(o => o.geometry?.dispose()); return { w, h, lampadas, ...info }
}
const pedaco = (a, n) => { const b = new Uint8Array(lido.buffer, a, Math.min(n, lido.byteLength - a)); let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(t) }
window.api = { hdr, pedaco,
  tamanho: (w, h) => { renderer.setSize(w, h); pt = null },
  init, async frame(s, m, spp, g = 1, o = {}) { noite = !!o.noite; giroFixo = o.giro ?? null; const sc = state(s, m, g); let cam; if (o.cam) { cam = new THREE.PerspectiveCamera(o.cam.fov, renderer.domElement.width / renderer.domElement.height, .1, 500); cam.position.copy(world(...o.cam.de)); cam.lookAt(world(...o.cam.para)); cam.updateMatrixWorld() } const u = await shot(sc, spp, cam); sc.traverse(o => o.geometry?.dispose()); return u },
  // geometria útil para máscaras e para o desenho em linhas
  proj: (list) => list.map(p => proj(...p)), dims: { L, R, TOP, TH, zc, xc, IN },
}
window.ready = true
