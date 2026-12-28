import { canal, botao, linhas } from './util.js'
const raio = n => `<picture><source media="(max-aspect-ratio: 1/1)" srcset="/cenas/raio-${n}-m.webp"><img class="raio ${n}" src="/cenas/raio-${n}.webp" alt="" width="640" height="375"></picture>`
export default cfg => {
  const c = canal(cfg)
  return `
<section class="abertura" id="inicio" data-tom="escuro">
  <div class="cena" aria-hidden="true">
    <div class="camada">
      <picture><source media="(max-aspect-ratio: 1/1)" srcset="/cenas/hero-m.webp"><img class="foto" src="/cenas/hero.webp" alt="" width="2560" height="1500" fetchpriority="high"></picture>
      ${raio('a')}
      ${raio('b')}
      <canvas class="poeira"></canvas>
    </div>
    <div class="veu"></div>
  </div>
  <div class="abertura-texto">
    <h1>${linhas(['Grandes projetos', 'começam com', 'uma <em>base sólida.</em>'])}</h1>
    <div class="abertura-lado">
      <p>Precisão em cada detalhe. Comprometimento em cada etapa. Solidez em cada resultado.</p>
      <div class="acoes">${botao({ href: '#significado', texto: 'Conheça a Ashlar' })}${botao({ href: c.href, texto: 'Fale com nossa equipe', tipo: 'vazado', extra: c.extra })}</div>
    </div>
  </div>
  <a class="descer" href="#significado"><i aria-hidden="true"></i><span>Role para descobrir</span></a>
</section>`
}
