// Maquete 3D: cada peça do prédio tem sistema, pavimento e momento de entrada na obra
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Object3D, InstancedMesh, MeshStandardMaterial, BoxGeometry, CylinderGeometry, IcosahedronGeometry, DirectionalLight, HemisphereLight, Color, Vector3, PCFSoftShadowMap, NeutralToneMapping, PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const W = 34.4, D = 26.8, TOP = [3.92, 6.86, 9.85, 12.85, 15.85, 18.87, 22.01], TH = [.7, .29, .29, .29, .29, .29, .33], N = 7
const XS = [-16.2, -9.7, -3.2, 3.2, 9.7, 16.2], ZS = [-12.4, -6.2, 0, 6.2, 12.4]
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sai = x => 1 - (1 - lim(x)) ** 3
let semente = 7; const rnd = () => ((semente = Math.imul(semente ^ semente >>> 15, 1 | semente) + 0x6D2B79F5 | 0, (semente ^ semente >>> 14) >>> 0) / 4294967296)

const CORES = {
  concreto: ['#cbc7bf', .9], reboco: ['#dad5cc', .92], tijolo: ['#a8694f', .95], divisoria: ['#c39a84', .95], pedra: ['#bfa787', .95], brise: ['#8f4632', .75], caixilho: ['#2c2b2d', .5],
  vidro: ['#6f8288', .12], agua: ['#467b93', .4], esgoto: ['#6d7c46', .5], eletrica: ['#d39a2b', .45], folha: ['#66714a', 1], folha2: ['#7d8458', 1], tronco: ['#6f5542', 1], terra: ['#ab917c', 1], base: ['#d8cebf', 1], rua: ['#b9b0a4', 1], grama: ['#9b9a7c', 1], grua: ['#a13e27', .55],
}

function pecas() {
  const L = []
  // an: sobe (de baixo para cima), x (avança no comprimento), cai (assenta de cima), cresce
  const p = (sis, mat, f, x, y, z, sx, sy, sz, t0, dur, an = 'sobe', forma = 'caixa') => L.push({ sis, mat, f, x, y, z, sx, sy, sz, t0, t1: t0 + dur, an, forma, tom: 1 + (rnd() - .5) * (mat === 'pedra' ? .3 : mat === 'brise' ? .12 : .03) })
  const E = 'estrutura', A = 'alvenaria', I = 'instalacoes', F = 'fachada', T = 'terreno'
  const tE = f => .08 + f * .052, tA = f => .3 + (f - 1) * .05, tI = f => .42 + f * .035, tF = f => .64 + (f - 1) * .038
  const chao = f => f === 0 ? .3 : TOP[f - 1], pe = f => TOP[f] - TH[f] - chao(f)

  // terreno
  p(T, 'base', -1, 0, -.62, 0, 45, .6, 38, -1, .01); p(T, 'terra', -1, 0, -.28, 0, 44, .08, 37, -1, .01)
  p(E, 'concreto', -1, 0, .04, 0, W + .6, .56, D + .6, .56, .06, 'x')
  // fundação
  XS.forEach((x, i) => ZS.forEach((z, j) => p(E, 'concreto', -1, x, .02, z, 1.7, .6, 1.7, .01 + (i + j) * .005, .03)))
  for (const z of ZS) p(E, 'concreto', -1, 0, .12, z, 32.4, .36, .4, .05, .035, 'x'); for (const x of XS) p(E, 'concreto', -1, x, .12, 0, .4, .36, 24.8, .055, .03)

  for (let f = 0; f < N; f++) {
    const y0 = chao(f), h = pe(f), a = tE(f)
    XS.forEach((x, i) => ZS.forEach((z, j) => { if (Math.abs(x) < 4 && z === 0) return; p(E, 'concreto', f, x, y0 + h / 2, z, .46, h, .46, a + (i + j) * .0016, .026) }))
    for (const [x, z, sx, sz] of [[0, -1.9, 6.6, .22], [0, 1.9, 6.6, .22], [-3.2, 0, .22, 3.6], [0, 0, .18, 3.6]]) p(E, 'concreto', f, x, y0 + h / 2, z, sx, h, sz, a + .004, .028)
    if (f < N - 1) for (let i = 0; i < 9; i++) p(E, 'concreto', f, .5 + i * .29, y0 + (i + .5) * h / 18, .85, .29, .16, 1.3, a + .015 + i * .001, .01, 'cai'), p(E, 'concreto', f, .5 + (8 - i) * .29, y0 + (i + 9.5) * h / 18, -.85, .29, .16, 1.3, a + .024 + i * .001, .01, 'cai')
    p(E, 'concreto', f, 0, TOP[f] - TH[f] / 2, 0, W, TH[f], D, a + .025, .032, 'x')
  }
  // platibanda e volume técnico
  const y7 = TOP[6]
  for (const s of [-1, 1]) { p(E, 'concreto', 6, 0, y7 + .5, s * (D / 2 - .25), W - .3, 1, .18, .46, .05); p(E, 'concreto', 6, s * (W / 2 - .25), y7 + .5, 0, .18, 1, D - .3, .46, .05) }
  p(E, 'concreto', 6, -1, y7 + 1.2, -1, 13, 2.4, 7.4, .48, .06); p(E, 'concreto', 6, -1, y7 + 2.55, -1, 15, .3, 9.4, .52, .05, 'x')

  // faces: u corre ao longo da fachada, d é a distância até a borda da laje
  const face = (eixo, lado) => (sis, mat, f, u, y, d, su, sv, sd, t0, dur, an, forma) => eixo === 'z' ? p(sis, mat, f, u * lado, y, lado * (D / 2 + d), su, sv, sd, t0, dur, an, forma) : p(sis, mat, f, lado * (W / 2 + d), y, -u * lado, sd, sv, su, t0, dur, an, forma)
  const vao = { J: [.14, .86, .75, 2.3], V: [.08, .92, .02, 2.35], B: [.2, .8, .9, 2.3], C: [.62, .84, 1.1, 2.2] }
  const parede = (q, sis, mat, f, u0, u1, y0, h, d, esp, op, t0, dur) => {
    const w = u1 - u0, a = u0 + w * op[0], b = u0 + w * op[1], m = (sis === A ? 1 : 0)
    q(sis, mat, f, (u0 + a) / 2, y0 + h / 2, d, a - u0, h, esp, t0, dur); q(sis, mat, f, (b + u1) / 2, y0 + h / 2, d, u1 - b, h, esp, t0 + .004 * m, dur)
    if (op[2] > .05) q(sis, mat, f, (a + b) / 2, y0 + op[2] / 2, d, b - a, op[2], esp, t0, dur * .5); if (h - op[3] > .03) q(sis, mat, f, (a + b) / 2, y0 + (op[3] + h) / 2, d, b - a, h - op[3], esp, t0 + dur * .7, dur * .3)
  }
  for (const [eixo, lado, cols, tipos] of [['z', 1, XS, 'JBVBJ'], ['z', -1, XS, 'JVBVJ'], ['x', 1, ZS, 'CBVC'], ['x', -1, ZS, 'CVBC']]) {
    const q = face(eixo, lado)
    for (let f = 1; f < N; f++) for (let i = 0; i < tipos.length; i++) {
      const c = tipos[i], u0 = cols[i], u1 = cols[i + 1], y0 = chao(f), h = pe(f), op = vao[c], w = u1 - u0, a = u0 + w * op[0], b = u0 + w * op[1], um = (a + b) / 2, t = tF(f) + i * .003
      parede(q, A, 'tijolo', f, u0 + .23, u1 - .23, y0, h, -1, .2, [(a - u0 - .23) / (w - .46), (b - u0 - .23) / (w - .46), op[2], op[3]], tA(f) + i * .006, .06)
      parede(q, F, 'reboco', f, u0 + .1, u1 - .1, y0, h, -.84, .1, [(a - u0 - .1) / (w - .2), (b - u0 - .1) / (w - .2), op[2], op[3]], t, .035)
      // esquadria
      const hj = op[3] - op[2], ym = y0 + (op[2] + op[3]) / 2, n = Math.max(1, Math.round((b - a) / 1.5))
      q(F, 'vidro', f, um, ym, -.95, b - a, hj, .05, t + .02, .02, 'cresce')
      for (let k = 0; k <= n; k++) q(F, 'caixilho', f, a + (b - a) * k / n, ym, -.92, .08, hj, .12, t + .016, .02); for (const y of [op[2] + .04, op[3] - .04]) q(F, 'caixilho', f, um, y0 + y, -.92, b - a, .08, .12, t + .016, .02)
      if (c === 'B') { const m = 17; for (let k = 0; k < m; k++) q(F, 'brise', f, u0 + .55 + (w - 1.1) * k / (m - 1), y0 + h / 2, -.12, .11, h - .08, .22, t + .03 + k * .0008, .025, 'cai'); for (const y of [.08, h - .08]) q(F, 'brise', f, (u0 + u1) / 2, y0 + y, -.14, w - .9, .1, .16, t + .026, .02, 'cresce') }
      if (c === 'V') {
        if ((f + i + (lado > 0 ? 0 : 1)) % 2) { q(F, 'reboco', f, (u0 + u1) / 2, y0 + .36, -.2, w - .5, .74, .4, t + .03, .03); for (let k = 0; k < 11; k++) q(T, rnd() > .5 ? 'folha' : 'folha2', f, u0 + .5 + (w - 1) * (k + rnd() * .7) / 11, y0 + .8 + rnd() * .12, -.16 + rnd() * .12, .55 + rnd() * .5, .4 + rnd() * .5, .5, .93 + rnd() * .04, .03, 'cresce', 'copa') }
        else { for (let k = 0; k <= 22; k++) q(F, 'caixilho', f, u0 + .3 + (w - .6) * k / 22, y0 + .52, -.12, .035, 1.04, .035, t + .035, .02); q(F, 'caixilho', f, (u0 + u1) / 2, y0 + 1.06, -.12, w - .5, .06, .08, t + .045, .02, 'cresce') }
      }
    }
  }
  // divisórias
  for (let f = 1; f < N; f++) {
    const y0 = chao(f), h = pe(f), t = tA(f) + .03
    for (const s of [-1, 1]) for (const [a, b] of [[-16.1, -11], [-10, -4.6], [4.6, 10], [11, 16.1]]) p(A, 'divisoria', f, (a + b) / 2, y0 + h / 2, s * 1.9, b - a, h, .14, t, .05)
    for (const s of [-1, 1]) for (const x of [-9.7, -3.2, 3.2, 9.7]) p(A, 'divisoria', f, x, y0 + h / 2, s * 7, .14, h, 9.4, t + .012, .05)
    for (const s of [-1, 1]) for (const x of [-6.4, 6.4]) p(A, 'divisoria', f, x, y0 + h / 2, s * 4.4, 6.3, h, .14, t + .018, .04)
  }
  // instalações: prumadas nos shafts e ramais em cada pavimento
  const tubo = (mat, f, eixo, x, y, z, c, r, t0, dur) => p(I, mat, f, x, y, z, eixo === 'x' ? c : r * 2, eixo === 'y' ? c : r * 2, eixo === 'z' ? c : r * 2, t0, dur, eixo === 'x' ? 'x' : 'sobe', 'tubo' + eixo)
  for (let f = 0; f < N; f++) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const y0 = f ? TOP[f - 1] : 0, hh = TOP[f] - y0, X = sx * 6.4, Z = sz * 2.5, t = tI(f), yt = TOP[f] - TH[f] - .22
    tubo('agua', f, 'y', X - .3, y0 + hh / 2, Z, hh, .1, t, .03); tubo('esgoto', f, 'y', X + .1, y0 + hh / 2, Z, hh, .16, t, .03); tubo('eletrica', f, 'y', X + .55, y0 + hh / 2, Z, hh, .07, t, .03)
    if (!f) { tubo('agua', f, 'x', X / 2, .14, Z, 6.4, .1, t, .03); tubo('esgoto', f, 'x', X * 1.6, .14, Z, 7.6, .16, t, .03); continue }
    tubo('agua', f, 'z', X - .3, yt, sz * 5.6, 6.2, .075, t + .02, .03); tubo('agua', f, 'x', X - .3, yt, sz * 8.7, 6, .06, t + .03, .03)
    for (const o of [-3.2, 0, 2.9]) tubo('agua', f, 'y', X - .3 + o, yt - .75, sz * 8.7, 1.5, .05, t + .045, .02)
    tubo('esgoto', f, 'z', X + .1, y0 + .16, sz * 5, 5, .11, t + .02, .03); tubo('esgoto', f, 'x', X + .1, y0 + .16, sz * 7.5, 5.2, .09, t + .03, .03)
    tubo('eletrica', f, 'x', sx * 9.6, yt + .1, sz * 1.5, 13, .05, t + .02, .03); for (const x of [4.6, 9.4, 14.2]) { tubo('eletrica', f, 'z', sx * x, yt + .1, sz * 6.2, 9.4, .045, t + .032, .03); p(I, 'eletrica', f, sx * x, yt, sz * 7.4, .5, .12, .5, t + .055, .015, 'cresce') }
  }
  for (const x of [8.6, 11.4]) p(I, 'agua', 6, x, y7 + 1, -1, 2.3, 1.9, 2.3, .66, .04, 'sobe', 'tuboy'); tubo('agua', 6, 'x', 9.2, y7 + .2, -2.6, 6, .1, .68, .03)
  // base de pedra: blocos assentados fiada por fiada, com cantos fechados e entradas de borda reta
  const P0 = .32, FI = .4, NF = 6, PT = P0 + FI * NF, PL = TOP[0] - TH[0]
  for (const [eixo, lado, c, porta] of [['z', 1, W / 2 - .17, [3.6, 7.6]], ['z', -1, W / 2 - .17, [-7.6, -3.6]], ['x', 1, D / 2 - .67, [-2, 2]], ['x', -1, D / 2 - .67, [3, 7]]]) {
    const q = face(eixo, lado)
    for (const [u0, u1] of [[-c, porta[0]], [porta[1], c]]) {
      q(F, 'reboco', 0, (u0 + u1) / 2, (P0 + PT) / 2, -.42, u1 - u0 - .06, PT - P0 - .04, .42, .67, .17)
      for (let j = 0; j < NF; j++) for (let u = u0, k = 0; u < u1 - .01; k++) {
        let w = k ? 1.05 + rnd() * .5 : j % 2 ? .65 : 1.25; if (u1 - u - w < .55) w = u1 - u
        q(F, 'pedra', 0, u + w / 2, P0 + (j + .5) * FI, -.42, w - .025, FI - .025, .5, .66 + j * .03 + (u + c) / c * .012, .022, 'cai'); u += w
      }
      // faixa de vidro entre a pedra e a laje
      q(F, 'vidro', 0, (u0 + u1) / 2, (PT + PL) / 2, -.6, u1 - u0, PL - PT, .06, .87, .03, 'cresce')
      const n = Math.max(1, Math.round((u1 - u0) / 2.2)); for (let i = 0; i <= n; i++) q(F, 'caixilho', 0, u0 + (u1 - u0) * i / n, (PT + PL) / 2, -.57, .08, PL - PT, .12, .86, .02)
    }
    const [e0, e1] = porta // entrada envidraçada
    q(F, 'vidro', 0, (e0 + e1) / 2, (P0 + PL) / 2, -.6, e1 - e0, PL - P0, .06, .87, .03, 'cresce')
    for (let i = 0; i <= 4; i++) q(F, 'caixilho', 0, e0 + (e1 - e0) * i / 4, (P0 + PL) / 2, -.55, .09, PL - P0, .14, .86, .025)
    for (const y of [2.6, PL - .05]) q(F, 'caixilho', 0, (e0 + e1) / 2, y, -.55, e1 - e0, .09, .14, .88, .02, 'cresce')
  }
  // paisagismo
  p(T, 'grama', -1, 0, -.2, 0, 44, .12, 37, .9, .05, 'x')
  for (const [x, z, k] of [[-15, 16.2, 1], [-7, 16.6, .85], [10, 16.4, 1.05], [17, 16.4, .8], [20.2, 6, 1], [20.2, -4, .9], [-20.2, 3, .95], [-20.2, -9, 1.1], [20.2, -14, .8]]) {
    const t = .92 + rnd() * .03; p(T, 'tronco', -1, x, 1.6 * k, z, .22, 3.4 * k, .22, t, .03, 'sobe', 'tuboy')
    for (let i = 0; i < 7; i++) p(T, i % 2 ? 'folha' : 'folha2', -1, x + (rnd() - .5) * 2 * k, 3.6 * k + rnd() * 1.5 * k, z + (rnd() - .5) * 2 * k, 1.7 * k, 1.3 * k, 1.7 * k, t + .02, .03, 'cresce', 'copa')
  }
  for (let i = 0; i < 60; i++) { const x = -20 + rnd() * 40; p(T, rnd() > .5 ? 'folha' : 'folha2', -1, x, .05, 14.8 + rnd() * 2.4, .7 + rnd() * .6, .5 + rnd() * .5, .7, .94 + rnd() * .02, .03, 'cresce', 'copa') }
  return L
}

function guindaste() {
  const g = new Group(), mastro = [], lanca = new Group(), mat = new MeshStandardMaterial({ color: CORES.grua[0], roughness: .55 }), cin = new MeshStandardMaterial({ color: '#c9c2b7', roughness: .9 }), geo = new CylinderGeometry(1, 1, 1, 5), cx = new BoxGeometry()
  const barra = (lista, a, b, r) => { const o = new Object3D(), A = new Vector3(...a), B = new Vector3(...b), d = B.clone().sub(A); o.position.copy(A).add(B).multiplyScalar(.5); o.scale.set(r, d.length(), r); o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()); o.updateMatrix(); lista.push(o.matrix) }
  const malha = (l, pai) => { const m = new InstancedMesh(geo, mat, l.length); l.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = true; m.frustumCulled = false; pai.add(m); return m }
  const P = 2, n = 15, w = .7
  for (let i = 0; i < n; i++) { const y = i * P, q = i % 2 ? 1 : -1; for (const a of [-w, w]) { for (const b of [-w, w]) barra(mastro, [a, y, b], [a, y + P, b], .08); barra(mastro, [-w * q, y, a], [w * q, y + P, a], .045); barra(mastro, [a, y, -w * q], [a, y + P, w * q], .045) } }
  const M = malha(mastro, g), l = []
  for (const b of [-.5, .5]) { barra(l, [-8, 1, b], [22, 1, b], .07); for (let a = 0; a < 21; a += 1.5) { barra(l, [a, 1, b], [a + .75, 2, 0], .035); barra(l, [a + .75, 2, 0], [a + 1.5, 1, b], .035) } for (const a of [-.5, .5]) barra(l, [a, 0, b], [0, 5.4, 0], .06) }
  barra(l, [0, 2, 0], [22, 2, 0], .07); barra(l, [0, 5.4, 0], [14, 2, 0], .03); barra(l, [0, 5.4, 0], [-7, 1, 0], .03)
  malha(l, lanca)
  const cont = new InstancedMesh(cx, cin, 1), o = new Object3D(); o.position.set(-7, .2, 0); o.scale.set(1.8, 1.7, 1); o.updateMatrix(); cont.setMatrixAt(0, o.matrix); cont.castShadow = true; lanca.add(cont)
  const carga = new Group(), fios = []; barra(fios, [0, 0, 0], [0, -5, 0], .03); for (const s of [-1, 1]) barra(fios, [0, -5, 0], [1.4 * s, -6.2, 0], .025); for (let i = 0; i < 4; i++) barra(fios, [-2, -6.25, -.2 + i * .13], [2, -6.25, -.2 + i * .13], .05); malha(fios, carga); carga.position.y = 1; lanca.add(carga)
  g.add(lanca); g.position.set(7, 0, -16.4)
  return { g, mudar(t, giro) { const k = sai((t - .04) / .1) * (1 - sai((t - .7) / .08)), i = Math.round(k * n); g.visible = i > 0; M.count = i * (mastro.length / n); lanca.position.y = i * P; lanca.visible = k > .55; lanca.rotation.y = giro; carga.position.x = 12 + 5 * Math.sin(t * 34) } }
}

export function criarMaquete(tela) {
  const render = new WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'high-performance' })
  render.shadowMap.enabled = true; render.shadowMap.type = PCFSoftShadowMap; render.shadowMap.autoUpdate = false; render.toneMapping = NeutralToneMapping; render.toneMappingExposure = 1.02
  const cena = new Scene(), cam = new PerspectiveCamera(24, 1, 5, 400), pm = new PMREMGenerator(render)
  cena.environment = pm.fromScene(new RoomEnvironment(), .04).texture; cena.environmentIntensity = .42; pm.dispose()
  const sol = new DirectionalLight('#ffedd8', 2.9); sol.position.set(-34, 42, 38); sol.target.position.set(0, 8, 0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .05
  Object.assign(sol.shadow.camera, { left: -44, right: 44, top: 44, bottom: -36, near: 1, far: 150 }); cena.add(sol, sol.target, new HemisphereLight('#e9eef5', '#b08a6c', .75))

  const L = pecas(), GEO = { caixa: new BoxGeometry(), tuboy: new CylinderGeometry(.5, .5, 1, 12), copa: new IcosahedronGeometry(.55, 1) }; GEO.tubox = GEO.tuboy.clone().rotateZ(Math.PI / 2); GEO.tuboz = GEO.tuboy.clone().rotateX(Math.PI / 2)
  const lotes = {}; for (const p of L) (lotes[`${p.sis}|${p.mat}|${p.forma}`] ??= []).push(p)
  const mats = {}, malhas = [], cor = new Color()
  for (const k in lotes) {
    const [sis, mat, forma] = k.split('|'), l = lotes[k], id = sis + mat
    const m = mats[id] ??= new MeshStandardMaterial({ color: CORES[mat][0], roughness: CORES[mat][1], metalness: mat === 'vidro' ? .55 : 0, flatShading: forma === 'copa' })
    const im = new InstancedMesh(GEO[forma], m, l.length); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.userData = { sis, l, op: 1 }
    l.forEach((p, i) => im.setColorAt(i, cor.setScalar(p.tom))); malhas.push(im); cena.add(im)
  }
  const grua = guindaste(); cena.add(grua.g)

  const est = { t: 0, abre: 0, foco: 'completo', giro: -.72, alto: .3, W: 1, H: 1, lado: 0 }, G = 3.1
  const des = f => Math.max(0, f) * G * est.abre
  function montar() {
    for (const im of malhas) {
      const e = im.instanceMatrix.array, l = im.userData.l
      for (let i = 0; i < l.length; i++) {
        const p = l[i], k = sai((est.t - p.t0) / (p.t1 - p.t0)), j = i * 16; let { x, y, z, sx, sy, sz } = p
        if (k <= 0) { e[j] = e[j + 5] = e[j + 10] = 0; e[j + 15] = 1; continue }
        if (p.an === 'sobe') { y += -sy / 2 + sy * k / 2; sy *= k } else if (p.an === 'x') { x += -sx / 2 + sx * k / 2; sx *= k } else if (p.an === 'cai') { y += (1 - k) * 5; const q = Math.min(1, k * 2.5); sx *= q; sy *= q; sz *= q } else { sx *= k; sy *= k; sz *= k }
        e[j] = sx; e[j + 5] = sy; e[j + 10] = sz; e[j + 12] = x; e[j + 13] = y + des(p.f); e[j + 14] = z; e[j + 15] = 1
      }
      im.instanceMatrix.needsUpdate = true
    }
    render.shadowMap.needsUpdate = true
  }
  // o sistema em foco fica sólido; os outros viram transparência
  function transparencias() {
    let mexe = false
    for (const im of malhas) {
      const u = im.userData, alvo = est.foco === 'completo' || u.sis === est.foco || (u.sis === 'terreno' && u.l[0].f < 0 && !/folha|tronco/.test(u.l[0].mat)) ? 1 : u.sis === 'estrutura' ? .13 : .035
      if (Math.abs(alvo - u.op) > .004) { u.op += (alvo - u.op) * .16; mexe = true } else u.op = alvo
      const m = im.material, tr = u.op < .995; if (m.transparent !== tr) { m.transparent = tr; m.depthWrite = !tr; m.needsUpdate = true; render.shadowMap.needsUpdate = true } m.opacity = u.op; im.castShadow = !tr; im.renderOrder = tr ? 2 : 0
    }
    return mexe
  }
  let luz
  function desenhar() {
    // a luz acompanha o giro, como uma maquete girando sobre a mesa
    if (est.giro !== luz) { luz = est.giro; sol.position.set(Math.sin(luz - .42) * 51, 42, Math.cos(luz - .42) * 51); render.shadowMap.needsUpdate = true }
    const mexe = transparencias(); grua.mudar(est.t, est.t * 9 - 1)
    const v = Math.tan(cam.fov * Math.PI / 360), util = est.W - Math.abs(est.lado) * 2, alt = 36 + 19 * est.abre, d = Math.max(alt / 2 / v, 53 / 2 / (v * util / est.H)), y = 11.2 + 9.2 * est.abre
    cam.position.set(Math.sin(est.giro) * Math.cos(est.alto) * d, y + Math.sin(est.alto) * d, Math.cos(est.giro) * Math.cos(est.alto) * d); cam.lookAt(0, y, 0)
    render.render(cena, cam); return mexe
  }
  function medir(w, h, lado) { est.W = w; est.H = h; est.lado = lado; render.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.75)); render.setSize(w, h, false); cam.aspect = w / h; if (lado) cam.setViewOffset(w, h, -lado, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix() }
  return { est, montar, desenhar, medir, pecas: L.length }
}
