import geo from '../geo.json'
import { Fita } from './fita.js'
// Sequência: terreno e fundação, estrutura, alvenaria, fachada (mesmos totais de obra3d/cenas.mjs)
const G = 56, E = 56, M = 28, F = 30, TOTAL = G + E + M + F, E0 = G, E1 = G + E - 1, M1 = G + E + M - 1, FIM = TOTAL - 1
const TEMPO = [[0, 0], [.1, 0], [.205, 15], [.37, E0], [.565, E0 + 32], [.66, E1], [.765, M1], [.8, M1 + 2], [.935, FIM], [1, FIM]]
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const quadroEm = p => { for (let i = 1; i < TEMPO.length; i++) if (p <= TEMPO[i][0]) { const [a, b] = TEMPO[i - 1], [c, d] = TEMPO[i]; return b + (d - b) * (p - a) / (c - a) } return TOTAL - 1 }
const RECORTE = 940 / 2720 // início do recorte usado nas telas em pé
const NS = 'http://www.w3.org/2000/svg'
const caminho = (pts, comp = true) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', 'M' + pts.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L')); if (comp) p.setAttribute('pathLength', 1); return p }

// O projeto em linhas sobre o terreno: cada pavimento desaparece quando vira concreto
function projeto(svg) {
  const pav = Array.from({ length: 8 }, () => svg.appendChild(document.createElementNS(NS, 'g')))
  geo.lajes.forEach((l, i) => pav[Math.floor(i / 3)].append(caminho(l)))
  geo.pilares.forEach((l, i) => pav[i % 7].append(caminho(l)))
  pav[7].append(caminho(geo.par))
  // cota de altura ao lado do prédio
  const cota = svg.appendChild(document.createElementNS(NS, 'g')); cota.setAttribute('class', 'cota')
  const niveis = [geo.chao[0][1], ...Array.from({ length: 7 }, (_, i) => geo.lajes[i * 3][0][1])], x = geo.chao[0][0] - 44
  const haste = cota.appendChild(caminho([[x, niveis[0]], [x, niveis[0]]], false))
  const marcas = niveis.map(y => cota.appendChild(caminho([[x - 9, y], [x + 9, y]], false)))
  return { pav, cota, haste, marcas, niveis, x }
}

export function obra({ calmo, irPara, ScrollTrigger }) {
  const secao = document.querySelector('.obra'), tela = document.getElementById('tela'), ctx = tela.getContext('2d', { alpha: false }), svg = document.getElementById('modelo')
  const etapas = [...document.querySelectorAll('.etapas button')], des = projeto(svg)
  const retrato = matchMedia('(max-aspect-ratio: 1/1)'), economia = navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2)
  let W = 1, H = 1, alvo = 0, p = 0, assenta = 0, sujo = true, visivel = false, fita, final, fatias = []

  // abertura da seção: a mesma obra em cinco momentos, separados por cortes diagonais
  const CORTES = [[.425, 50], [.555, 100], [.69, 132], [.825, null]]
  function montar() { // celular: recorte vertical e metade dos quadros; economia de dados: um a cada quatro
    const m = retrato.matches
    fita = new Fita({ total: TOTAL, passo: economia ? 4 : m ? 2 : 1, url: i => `/obra/${m ? 'm' : 'd'}/${String(i).padStart(3, '0')}.webp`, aoMudar: () => sujo = true })
    fita.recorte = m ? RECORTE : 0; final = null; if (perto) carregar()
  }
  let perto = false
  function carregar() {
    fita.iniciar()
    const im = new Image(), f = fita; im.src = f.recorte ? '/cenas/dia-m.webp' : '/cenas/dia.webp'; im.decode().then(() => { if (f === fita) { final = im; sujo = true } }, () => {})
    fatias = CORTES.map(([, i]) => { if (i === null) return im; const a = new Image(); a.src = `/obra/${f.recorte ? 'm' : 'd'}/${String(i).padStart(3, '0')}.webp`; a.decode().then(() => sujo = true, () => {}); return a })
  }
  function medir() {
    const r = Math.min(devicePixelRatio || 1, 2); W = tela.clientWidth; H = tela.clientHeight
    tela.width = Math.round(W * r); tela.height = Math.round(H * r); ctx.setTransform(r, 0, 0, r, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.fillStyle = '#120f0e'; ctx.fillRect(0, 0, W, H); sujo = true
  }
  function enquadrar() { // posição da imagem inteira (16:9) na tela; o prédio fica sempre visível
    const a = W / H, z = calmo ? 1 : 1 + .055 * Math.sin(Math.PI * lim(p))
    if (a <= 1) { const w = W * (1.88 - lim((a - .46) / .4) * .4) * z, h = w * 9 / 16; return { x: W / 2 - w * .671, y: H - h - 24, w, h } }
    const w = Math.max(W, H * 1.5) * z, h = w * 9 / 16
    return { x: (W - w) * .72, y: H - h - 24 + (z - 1) * h * .2, w, h }
  }
  function pintar(im, q) {
    const c = fita.recorte, x = q.x + q.w * c, w = q.w * (1 - c), iw = im.width || im.naturalWidth
    ctx.drawImage(im, x, q.y, w, q.h)
    // a rua continua para baixo, espelhada
    const ih = im.height || im.naturalHeight, e = ih / q.h, baixo = H - q.y - q.h
    if (baixo > 0) { ctx.save(); ctx.translate(0, q.y + q.h - .5); ctx.scale(1, -1); ctx.drawImage(im, 0, ih - baixo * e, iw, baixo * e, x, -baixo, w, baixo); ctx.restore() }
  }
  // acima da imagem o céu continua, sempre a partir do terreno vazio; o topo do quadro se dissolve nele
  let veu, veuDe
  function pintarCeu(q) {
    const im = fita.bmps.get(0); if (q.y <= 0 || !im) return
    const x = q.x + q.w * fita.recorte, w = q.w * (1 - fita.recorte), e = im.height / q.h, s = Math.min(q.y, q.h * .6), fx = Math.round(im.height * .11)
    if (veuDe !== im) {
      veu = document.createElement('canvas'); veu.width = im.width; veu.height = fx; veuDe = im
      const c = veu.getContext('2d'), g = c.createLinearGradient(0, 0, 0, fx); g.addColorStop(0, '#000'); g.addColorStop(.12, '#000'); g.addColorStop(1, 'transparent')
      c.drawImage(im, 0, 0); c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, im.width, fx)
    }
    ctx.drawImage(veu, x, q.y, w, fx / e)
    ctx.save(); ctx.translate(0, q.y + .5); ctx.scale(1, -q.y / s); ctx.drawImage(im, 0, 0, im.width, s * e, x, 0, w, s); ctx.restore()
  }
  function cortar(q) {
    const s = lim((p - .012) / .088), ini = calmo && s < 1 ? 0 : s * s * (3 - 2 * s); if (ini >= 1 || !fatias.every(f => f.complete && f.naturalWidth)) return
    const inc = H * .16
    CORTES.forEach(([b], i) => {
      const x = q.x + q.w * b + ini * (W * 1.25 - (q.x + q.w * b) + inc) * (1 + (3 - i) * .12); if (x > W + inc) return
      ctx.save(); ctx.beginPath(); ctx.moveTo(x + inc, 0); ctx.lineTo(W + 2 * inc, 0); ctx.lineTo(W + 2 * inc, H); ctx.lineTo(x - inc, H); ctx.closePath(); ctx.clip(); pintar(fatias[i], q); pintarCeu(q); ctx.restore()
      ctx.strokeStyle = 'rgb(255 244 232 / .85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + inc, 0); ctx.lineTo(x - inc, H); ctx.stroke()
    })
  }
  function quadro() {
    const d = alvo - p
    if (Math.abs(d) > .00004) { p += calmo ? d : d * .2; assenta = 0; sujo = true } else { p = alvo; if (assenta < 1) { assenta = Math.min(1, assenta + .07); sujo = true } }
    if (!sujo || !visivel) return
    sujo = false
    let f = quadroEm(p); f += (Math.round(f) - f) * assenta // parado, a imagem assenta em um quadro inteiro
    if (calmo) f = [0, 14, G - 1, E0 + 32, M1 - 8, FIM][etapas.findLastIndex(b => p >= +b.dataset.de) + 1] // sem movimento contínuo: uma imagem por etapa
    const q = enquadrar(), r = fita.em(f)
    if (r) {
      pintar(r[0], q)
      if (r[1] && r[2] > .02) { ctx.globalAlpha = r[2]; pintar(r[1], q); ctx.globalAlpha = 1 }
      const k = lim((f - FIM + 1.6) / 1.4); if (final && k > 0) { ctx.globalAlpha = k; pintar(final, q); ctx.globalAlpha = 1 }
      pintarCeu(q); cortar(q)
    }
    svg.style.transform = `translate(${q.x}px, ${q.y}px) scale(${q.w / 2720})`
    svg.style.setProperty('--esc', (q.w / 2720).toFixed(4))
    // linhas do projeto
    const traco = lim((p - .1) / .09), nivel = lim((f - E0) / (E1 - E0)) * 7.35
    des.pav.forEach((g, n) => { g.style.setProperty('--d', (1.01 * (1 - lim(traco * 2.2 - n * .15))).toFixed(3)); g.style.opacity = traco <= 0 ? 0 : (f < E0 ? .9 : lim(1 - (nivel - n - .5) / .4)) * (n === 7 ? lim(1 - (f - E1 + 5) / 5) : 1) })
    const y0 = des.niveis[0], i = Math.min(6, Math.floor(nivel)), topo = nivel <= 0 ? y0 : des.niveis[i] + (des.niveis[i + 1] - des.niveis[i]) * lim(nivel - i)
    des.haste.setAttribute('d', `M${des.x} ${y0}V${topo.toFixed(1)}`); des.marcas.forEach((m, n) => m.style.opacity = +(topo <= des.niveis[n] + 1))
    des.cota.style.opacity = f < E0 ? 0 : lim(1 - (f - M1) / 8)
    for (const b of etapas) { const de = +b.dataset.de, ate = +b.dataset.ate, k = lim((p - de) / (ate - de)), on = p >= de && (p < ate || ate === 1) || p < de && b === etapas[0]; b.parentNode.style.setProperty('--k', k); b.classList.toggle('feito', p >= de); b.classList.toggle('atual', on && (p >= de || retrato.matches)); on && p >= de ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current') }
  }
  montar(); retrato.addEventListener('change', () => { montar(); medir() })
  new ResizeObserver(medir).observe(tela); medir()
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; sujo = true }).observe(secao)
  // começa a baixar depois da abertura pronta, ou antes se a pessoa já estiver chegando
  const ligar = () => { if (!perto) { perto = true; carregar() } }
  const vigia = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ligar(); vigia.disconnect() } }, { rootMargin: '250% 0px' }); vigia.observe(secao)
  addEventListener('load', () => setTimeout(ligar, 1200), { once: true })
  const st = ScrollTrigger.create({ trigger: secao, start: 'top top', end: 'bottom bottom', onUpdate: s => alvo = s.progress, onRefresh: s => alvo = s.progress })
  etapas.forEach(b => b.addEventListener('click', () => irPara(st.start + (st.end - st.start) * +b.dataset.ir)))
  ;(function laco() { quadro(); requestAnimationFrame(laco) })()
}
