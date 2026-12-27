// Controles da maquete. O 3D só é baixado quando a seção se aproxima.
const ETAPAS = [[.09, 'Fundação'], [.45, 'Estrutura'], [.63, 'Alvenaria'], [.7, 'Instalações'], [.92, 'Fachada'], [.999, 'Paisagismo'], [2, 'Obra concluída']]
export function modelo({ calmo }) {
  const sec = document.querySelector('.modelo'); if (!sec) return
  const tela = sec.querySelector('canvas'), faixa = sec.querySelector('.linha-obra input'), nome = sec.querySelector('.etapa-nome'), play = sec.querySelector('.construir'), abrir = sec.querySelector('.separar'), sis = [...sec.querySelectorAll('.sistemas button')], notas = [...sec.querySelectorAll('.nota')]
  let mq, est, visivel = false, sujo = true, tocando = false, alvo = calmo ? 1 : 0, abre = 0, vg = 0, va = 0, mostrada = false, antes = 0
  const etapa = t => ETAPAS.find(e => t < e[0])[1]
  function rotulos() { faixa.value = Math.round(alvo * 1000); faixa.style.setProperty('--v', alvo); const e = etapa(alvo); if (nome.textContent !== e) { nome.textContent = e; faixa.setAttribute('aria-valuetext', e) } }
  function tocar(on) { tocando = on; play.classList.toggle('tocando', on); play.querySelector('span').textContent = on ? 'Pausar' : 'Construir'; sujo = true }
  function medir() { const w = tela.clientWidth, h = tela.clientHeight; if (!mq || !w) return; mq.medir(w, h, matchMedia('(min-width: 901px)').matches ? w * .195 : 0); sujo = true }
  function laco(agora) {
    requestAnimationFrame(laco)
    const dt = Math.min(.05, (agora - antes) / 1000); antes = agora
    if (!visivel) return
    if (tocando) { alvo = Math.min(1, alvo + dt / 9); if (!arrasta) est.giro += dt * .13; rotulos(); if (alvo >= 1) tocar(false); sujo = true }
    let muda = false
    if (est.t !== alvo) { est.t = calmo || tocando ? alvo : Math.abs(alvo - est.t) < .0006 ? alvo : est.t + (alvo - est.t) * .16; muda = true }
    if (est.abre !== abre) { est.abre = calmo || Math.abs(abre - est.abre) < .001 ? abre : est.abre + (abre - est.abre) * .085; muda = true }
    if (Math.abs(vg) + Math.abs(va) > .00005) { est.giro += vg; est.alto = Math.min(1.15, Math.max(.05, est.alto + va)); vg *= arrasta ? 0 : .92; va *= arrasta ? 0 : .92; sujo = true }
    if (muda) mq.montar()
    if (muda || sujo) sujo = mq.desenhar()
  }
  // arrastar gira; no celular o gesto vertical continua rolando a página
  let arrasta = false, px = 0, py = 0
  tela.addEventListener('pointerdown', e => { if (e.button) return; arrasta = true; px = e.clientX; py = e.clientY; tela.setPointerCapture(e.pointerId); sec.classList.add('girou') })
  tela.addEventListener('pointermove', e => { if (!arrasta) return; vg = -(e.clientX - px) * .0062; va = e.pointerType === 'mouse' ? (e.clientY - py) * .004 : 0; px = e.clientX; py = e.clientY })
  for (const ev of ['pointerup', 'pointercancel']) tela.addEventListener(ev, () => arrasta = false)
  tela.addEventListener('keydown', e => { const k = { ArrowLeft: [.035, 0], ArrowRight: [-.035, 0], ArrowUp: [0, .025], ArrowDown: [0, -.025] }[e.key]; if (k) { e.preventDefault(); vg = k[0]; va = k[1] } })

  faixa.addEventListener('input', () => { tocar(false); alvo = faixa.value / 1000; rotulos() })
  play.addEventListener('click', () => { if (tocando) return tocar(false); if (calmo) { alvo = 1; rotulos(); return } if (alvo >= 1) { alvo = 0; est.t = 0 } tocar(true) })
  abrir.addEventListener('click', () => { abre = abre ? 0 : 1; abrir.setAttribute('aria-pressed', !!abre); abrir.querySelector('span').textContent = abre ? 'Juntar andares' : 'Separar andares'; if (abre && alvo < 1 && !tocando) { alvo = 1; rotulos() } })
  sis.forEach(b => b.addEventListener('click', () => { est.foco = b.dataset.s; sis.forEach(o => o.setAttribute('aria-pressed', o === b)); notas.forEach(n => n.classList.toggle('ativa', n.dataset.s === b.dataset.s)); if (est.foco !== 'completo' && alvo < 1) { tocar(false); alvo = 1; rotulos() } sujo = true }))

  async function ligar() {
    try {
      const { criarMaquete } = await import('./maquete.js'); mq = criarMaquete(tela); est = mq.est; est.t = alvo
      medir(); mq.montar(); rotulos(); sec.classList.add('pronto'); new ResizeObserver(medir).observe(tela)
      new IntersectionObserver(([e]) => { visivel = e.isIntersecting; sujo = true }).observe(tela)
      new IntersectionObserver(([e], o) => { if (e.isIntersecting && !mostrada) { mostrada = true; o.disconnect(); if (!calmo && alvo === 0) tocar(true) } }, { threshold: .45 }).observe(tela)
      requestAnimationFrame(laco)
    } catch { sec.classList.add('sem3d') } // sem WebGL: fica a imagem da maquete
  }
  const vigia = new IntersectionObserver(([e]) => { if (e.isIntersecting) { vigia.disconnect(); ligar() } }, { rootMargin: '120% 0px' }); vigia.observe(sec)
}
