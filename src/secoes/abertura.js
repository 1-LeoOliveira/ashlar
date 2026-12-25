import { canal, botao, linhas } from './util.js'
export default cfg => {
  const c = canal(cfg)
  return `
<section class="abertura" id="inicio" data-tom="escuro">
  <div class="cena" aria-hidden="true">
    <picture class="camada ceu"><source media="(max-aspect-ratio: 1/1)" srcset="/cenas/ceu-m.webp"><img src="/cenas/ceu.webp" alt="" width="2400" height="1350"></picture>
    <img class="monumento" src="/marca/nome-claro.svg" alt="" width="892" height="136">
    <picture class="camada obra-noite"><source media="(max-aspect-ratio: 1/1)" srcset="/cenas/cena-m.webp"><img src="/cenas/cena.webp" alt="" width="2400" height="1350" fetchpriority="high"></picture>
    <div class="veu"></div>
  </div>
  <div class="abertura-texto">
    <h1>${linhas(['Grandes projetos', 'começam com', 'uma base sólida.'])}</h1>
    <div class="abertura-lado">
      <p>Precisão em cada detalhe. Comprometimento em cada etapa. Solidez em cada resultado.</p>
      <div class="acoes">${botao({ href: '#significado', texto: 'Conheça a Ashlar' })}${botao({ href: c.href, texto: 'Fale com nossa equipe', tipo: 'vazado', extra: c.extra })}</div>
    </div>
  </div>
  <a class="descer" href="#significado"><span>Role para construir</span><i aria-hidden="true"></i></a>
</section>`
}
