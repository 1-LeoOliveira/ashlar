import { canal, botao, linhas } from './util.js'
export default cfg => {
  const c = canal(cfg)
  return `
<section class="contato" id="contato" data-tom="escuro">
  <div class="contato-palco">
    <div class="contato-fotos">
      <picture><source media="(max-aspect-ratio: 1/1)" srcset="/cenas/dia-m.webp"><img class="dia" src="/cenas/dia.webp" alt="Edifício concluído, com fachada em concreto, brises terracota e base de pedra" width="2400" height="1350" loading="lazy"></picture>
      <picture><source media="(max-aspect-ratio: 1/1)" srcset="/cenas/noite-m.webp"><img class="noite" src="/cenas/noite.webp" alt="" width="2400" height="1350" loading="lazy"></picture>
      <div class="veu"></div>
    </div>
    <div class="contato-texto">
      <h2>${linhas(['Grandes resultados', 'são construídos com', '<em>comprometimento.</em>'])}</h2>
      <p>Na Ashlar Engenharia, acreditamos que a excelência está presente em cada detalhe. Vamos transformar seu próximo projeto em realidade.</p>
      ${botao({ href: c.href, texto: 'Fale com a Ashlar', tipo: 'cheio grande', extra: c.extra, antes: c.tipo })}
    </div>
  </div>
</section>`
}
