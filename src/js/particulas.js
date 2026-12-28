// Poeira de obra suspensa na abertura: acende na direção do sol
const LARG = 2560, ALT = 1500, REC = [1180, 1240], SOL = [.919, .732] // quadro da foto, recorte em pé e posição do sol (obra3d/hero.mjs)

export function particulas({ calmo }) {
  const tela = document.querySelector('.poeira'), ctx = tela?.getContext('2d'); if (!ctx || calmo) return
  const img = document.querySelector('.abertura .foto'), fino = matchMedia('(max-width: 900px)').matches
  const ale = (a, b) => a + Math.random() * (b - a), ponto = document.createElement('canvas'); ponto.width = ponto.height = 64
  const g = ponto.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgb(255 236 204)'); gr.addColorStop(.3, 'rgb(255 214 156 / .62)'); gr.addColorStop(1, 'rgb(255 184 110 / 0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64)

  // mesma conta do object-fit: cover das imagens
  let w, h, esc, ox, oy, dpr
  const medir = () => {
    const pe = innerWidth <= innerHeight, lw = pe ? REC[1] : LARG, [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100)
    w = tela.clientWidth; h = tela.clientHeight; dpr = Math.min(devicePixelRatio, 1.5); tela.width = w * dpr; tela.height = h * dpr
    esc = Math.max(w / lw, h / ALT); ox = (w - lw * esc) * px - (pe ? REC[0] * esc : 0); oy = (h - ALT * esc) * py
  }
  const nasce = p => {
    const perto = Math.random() < .62; p.x = perto ? SOL[0] - Math.random() ** 1.6 * .45 + ale(-.02, .08) : ale(.34, .9); p.y = perto ? SOL[1] + ale(-.34, .16) : ale(.4, .95)
    p.z = Math.random() ** 3; p.t = ale(2.2, 4.4) * (1 + p.z * 3); p.vx = ale(-.0035, .0075); p.vy = ale(-.006, .0022); p.f = ale(0, 6.3); p.i = 0; p.vida = ale(6, 15); return p
  }
  const P = Array.from({ length: fino ? 70 : 190 }, () => { const p = nasce({}); p.i = ale(0, p.vida); return p })
  const luz = p => Math.exp(-Math.hypot((p.x - SOL[0]) / .26, (p.y - SOL[1]) / .34))

  let ativo = false, antes = 0, id = 0
  const quadro = agora => {
    const dt = Math.min(.05, (agora - antes) / 1000); antes = agora; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter'
    for (const p of P) {
      p.i += dt; if (p.i > p.vida) nasce(p)
      const s = agora / 1000; p.x += (p.vx + Math.sin(s * .5 + p.f) * .0022) * dt * (1 + p.z); p.y += (p.vy + Math.cos(s * .37 + p.f * 2) * .003) * dt * (1 + p.z)
      const a = Math.sin(Math.PI * p.i / p.vida) * (.34 + luz(p) * .66) * (.72 + .28 * Math.sin(s * 1.7 + p.f * 3)) * (1 - p.z * .62), t = p.t * Math.max(.8, esc * 1.5)
      ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.drawImage(ponto, p.x * LARG * esc + ox - t, p.y * ALT * esc + oy - t, t * 2, t * 2)
    }
    id = ativo ? requestAnimationFrame(quadro) : 0
  }
  const liga = v => { ativo = v && !document.hidden; if (ativo && !id) { antes = performance.now(); id = requestAnimationFrame(quadro) } }
  let naTela = true; new IntersectionObserver(([e]) => { naTela = e.isIntersecting && scrollY < innerHeight * 1.2; liga(naTela) }).observe(tela)
  addEventListener('scroll', () => { const v = scrollY < innerHeight * 1.2; if (v !== naTela) { naTela = v; liga(v) } }, { passive: true }) // a abertura fica presa sob a seção seguinte
  document.addEventListener('visibilitychange', () => liga(naTela)); addEventListener('resize', medir); medir(); liga(true)
}
