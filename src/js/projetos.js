// Filtros e soma da área do portfólio; atalho de contato
export function projetos({ gsap, calmo, ScrollTrigger }) {
  const bts = [...document.querySelectorAll('.filtros button')], itens = [...document.querySelectorAll('.projeto')]
  bts.forEach(b => b.addEventListener('click', () => { bts.forEach(o => o.setAttribute('aria-pressed', o === b)); itens.forEach(p => p.hidden = !!b.dataset.f && p.dataset.c !== b.dataset.f); itens[0].parentNode.append(...itens.filter(p => !p.hidden), ...itens.filter(p => p.hidden)); /* a grade recomeça do primeiro visível */ ScrollTrigger.refresh() }))
  const mais = document.querySelector('.mais-projetos'); mais?.addEventListener('click', () => { document.querySelector('.galeria').classList.add('tudo'); mais.remove(); ScrollTrigger.refresh() })
  const n = document.querySelector('.area-total span[data-total]')
  if (n && !calmo) { const o = { v: 0 }, fim = +n.dataset.total, f = v => n.textContent = v.toLocaleString('pt-BR', { maximumFractionDigits: 2 }); new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); gsap.to(o, { v: fim, duration: 1.8, ease: 'power3.out', onUpdate: () => f(Math.round(o.v)), onComplete: () => f(fim) }) } }, { threshold: .5 }).observe(n) }
  // o atalho aparece depois da abertura e some quando já há um botão de contato na tela
  const at = document.querySelector('.atalho'), fora = new Map([...document.querySelectorAll('.abertura, .obra, .contato, .rodape' + (matchMedia('(max-width: 900px)').matches ? ', .modelo' : ''))].map(s => [s, false]))
  // no celular ele só volta quando a pessoa rola para cima, para não cobrir a leitura
  const celular = matchMedia('(max-width: 900px)'); let livre = false, subindo = false, y = scrollY
  const mostrar = () => at.classList.toggle('ver', livre && (subindo || !celular.matches))
  addEventListener('scroll', () => { if (Math.abs(scrollY - y) > 6) { subindo = scrollY < y; y = scrollY; mostrar() } }, { passive: true })
  const io = new IntersectionObserver(es => { es.forEach(e => fora.set(e.target, e.isIntersecting)); livre = ![...fora.values()].some(Boolean); mostrar() }, { rootMargin: '0px 0px -25% 0px' }); fora.forEach((_, s) => io.observe(s))
}
