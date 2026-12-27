// Comparador de arrastar: um controle deslizante nativo sobre as duas imagens
export function comparar({ gsap, calmo }) {
  const sec = document.querySelector('.comparar'); if (!sec) return
  const q = sec.querySelector('.comp-quadro'), r = q.querySelector('input'), por = v => q.style.setProperty('--x', v + '%')
  let ani
  r.addEventListener('input', () => { ani?.kill(); por(r.value) })
  sec.querySelectorAll('.fases button').forEach(b => b.addEventListener('click', () => { sec.querySelectorAll('.fases button').forEach(o => o.setAttribute('aria-pressed', o === b)); q.querySelectorAll('.fase').forEach(f => f.classList.toggle('ativa', f.dataset.f === b.dataset.f)) }))
  if (calmo) return
  // na chegada, a divisa atravessa o prédio e para no meio
  const o = { v: 96 }; por(96); r.value = 96
  new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); if (+r.value !== 96) return; ani = gsap.to(o, { v: matchMedia('(max-aspect-ratio: 1/1)').matches ? 50 : 66, duration: 2.2, ease: 'power3.inOut', onUpdate: () => { por(o.v); r.value = o.v } }) }, { threshold: .4 }).observe(q)
}
