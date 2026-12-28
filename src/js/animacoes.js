// Animações ligadas à rolagem, fora a sequência da obra
export function animacoes({ gsap, calmo }) {
  // entrada de títulos e desenhos
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ver'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -14% 0px', threshold: .08 })
  document.querySelectorAll('h1, h2, .pilares, .projeto').forEach(el => { el.querySelectorAll('.linha > span').forEach((s, i) => s.style.setProperty('--i', i)); io.observe(el) })
  if (calmo) return

  const scrub = (trigger, start, end, s = true) => ({ scrollTrigger: { trigger, start, end, scrub: s }, defaults: { ease: 'none' } })

  // abertura: a câmera avança em direção ao sol
  const ab = document.querySelector('.abertura')
  gsap.timeline({ scrollTrigger: { trigger: ab, start: 0, end: () => innerHeight, scrub: true }, defaults: { ease: 'none' } })
    .to('.camada', { scale: 1.1 }, 0)
    .to('.abertura-texto', { y: () => -innerHeight * .12, opacity: 0, duration: .7 }, 0).to('.descer', { opacity: 0, duration: .25 }, 0)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const mover = [['.poeira', -13], ['.raio', 7]].map(([s, k]) => [gsap.quickTo(s, 'x', { duration: 1.4, ease: 'power3' }), k])
    ab.addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5; mover.forEach(([f, k]) => f(x * k * 2)) }, { passive: true })
  }

  // símbolo: primeiro as linhas de construção, depois as fiadas, da base para o topo
  const tr = gsap.utils.toArray('.traco [pathLength]'), fi = gsap.utils.toArray('.fiada').reverse()
  gsap.set(tr, { strokeDasharray: 1.01, strokeDashoffset: 1.01 })
  const pequeno = matchMedia('(max-width: 900px)').matches
  const ts = gsap.timeline(pequeno ? scrub('.sig-simbolo', 'top 78%', 'bottom 48%', .5) : scrub('.significado', 'top 78%', 'top 2%', .5))
  ts.to(tr, { strokeDashoffset: 0, duration: 1, stagger: .09 }, 0)
  fi.forEach((g, i) => ts.fromTo(g, { y: -110 - i * 16, x: i % 2 ? 34 : -34, opacity: 0 }, { y: 0, x: 0, opacity: 1, duration: .85, ease: 'power3.out' }, .7 + i * .34))
  ts.to('.traco', { opacity: .35, duration: .6 })

  // leitura: as palavras ganham tinta conforme a página avança
  gsap.utils.toArray('.acende').forEach(p => gsap.fromTo(p.querySelectorAll('.p'), { opacity: .2 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 92%', end: 'bottom 72%', scrub: true } }))
  gsap.set('.prancha path', { strokeDasharray: 1.001, strokeDashoffset: 1.001 })
  gsap.to('.prancha path', { strokeDashoffset: 0, ease: 'none', stagger: .15, scrollTrigger: { trigger: '.significado', start: 'top 70%', end: 'top top', scrub: .6 } })

  // encerramento: o dia vira noite e o prédio acende
  gsap.set('.contato .noite, .contato .veu', { opacity: 0 }); gsap.set('.contato-texto', { opacity: 0, y: 40 })
  gsap.timeline(scrub('.contato', 'top top', 'bottom bottom', .3))
    .fromTo('.contato-fotos', { scale: 1.1, transformOrigin: '72% 100%' }, { scale: 1, duration: 1 }, 0)
    .to('.contato .noite', { opacity: 1, duration: .5 }, .06).to('.contato .veu', { opacity: 1, duration: .4 }, .14)
    .to('.contato-texto', { opacity: 1, y: 0, duration: .22, ease: 'power2.out' }, .42)
}
