import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { obra } from './obra.js'
import { animacoes } from './animacoes.js'
import { modelo } from './modelo.js'
import { comparar } from './comparar.js'
import { projetos } from './projetos.js'
import { particulas } from './particulas.js'
import { topo } from './topo.js'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches
let lenis
if (!calmo) {
  lenis = new Lenis({ lerp: .115 }) // só suaviza a roda do mouse; toque e teclado seguem nativos
  lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0)
}
const irPara = (alvo, imediato) => {
  const y = typeof alvo === 'number' ? alvo : alvo.id === 'inicio' ? 0 : alvo.id === 'contato' && !calmo ? alvo.offsetTop + alvo.offsetHeight - innerHeight : alvo.getBoundingClientRect().top + scrollY
  if (!lenis || imediato) return scrollTo(0, y)
  lenis.scrollTo(y, { duration: Math.min(2.4, 1 + Math.abs(y - scrollY) / 9000), lock: false })
}
topo({ irPara, lenis })
animacoes({ gsap, calmo })
particulas({ calmo })
obra({ calmo, irPara, ScrollTrigger })
modelo({ calmo })
comparar({ gsap, calmo })
projetos({ gsap, calmo, ScrollTrigger })
