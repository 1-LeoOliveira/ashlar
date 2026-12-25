// Cabeçalho, menu do celular, âncoras e barra de progresso
export function topo({ irPara, lenis }) {
  const el = document.querySelector('.topo'), bt = el.querySelector('.abre-menu'), menu = el.querySelector('.menu'), barra = document.querySelector('.progresso i'), secoes = [...document.querySelectorAll('[data-tom]')].filter(s => s !== el)
  const estreito = matchMedia('(max-width: 900px)')
  const abrir = on => { el.classList.toggle('aberto', on); bt.setAttribute('aria-expanded', on); on ? lenis?.stop() : lenis?.start(); document.documentElement.style.overflow = on ? 'hidden' : ''; tom() }
  let antes = scrollY, pendente = false
  function tom() {
    let t = 'escuro'
    if (!el.classList.contains('aberto')) for (const s of secoes) if (s.getBoundingClientRect().top <= 44) t = s.dataset.tom
    el.dataset.tom = t
  }
  function rolar() {
    pendente = false
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight
    barra.style.transform = `scaleX(${max > 0 ? y / max : 0})`
    if (Math.abs(y - antes) > 5) { el.classList.toggle('oculto', y > antes && y > innerHeight * .5 && !el.classList.contains('aberto')); antes = y }
    tom()
  }
  addEventListener('scroll', () => { if (!pendente) { pendente = true; requestAnimationFrame(rolar) } }, { passive: true }); rolar()
  bt.addEventListener('click', () => abrir(!el.classList.contains('aberto')))
  addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('aberto')) { abrir(false); bt.focus() } })
  estreito.addEventListener('change', () => abrir(false))
  menu.addEventListener('click', e => { if (e.target.closest('a') && estreito.matches) abrir(false) })
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'), alvo = document.querySelector(h); if (!alvo) return
    e.preventDefault(); irPara(alvo); history.replaceState(null, '', h); alvo.tabIndex = -1; alvo.focus({ preventScroll: true })
  }))
}
