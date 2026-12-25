// Cada cena ocupa um trecho [de, até] do progresso da seção
export const CENAS = [
  { id: 'inicio', nome: 'O início', de: .075, ate: .205, ir: .15, texto: 'Toda grande obra começa com uma visão.' },
  { id: 'base', nome: 'A base', de: .225, ate: .37, ir: .33, texto: 'A solidez de um resultado começa naquilo que não se vê.' },
  { id: 'estrutura', nome: 'A estrutura', de: .39, ate: .565, ir: .5, texto: 'Precisão técnica e atenção aos detalhes em cada etapa.' },
  { id: 'evolucao', nome: 'A evolução', de: .585, ate: .765, ir: .7, texto: 'Planejamento e comprometimento transformam projetos em realidade.' },
  { id: 'finalizacao', nome: 'A finalização', de: .785, ate: 2, ir: .96, texto: 'Cada detalhe importa. Cada etapa constrói o resultado.' },
]
export default () => `
<section class="obra" id="obra" data-tom="claro">
  <div class="palco">
    <canvas id="tela" role="img" aria-label="O mesmo edifício sendo construído: terreno vazio, fundação, estrutura de concreto, alvenaria com andaimes e fachada concluída"></canvas>
    <svg id="modelo" viewBox="0 0 2720 1530" aria-hidden="true"></svg>
    <div class="obra-textos">
      <div class="quadro ativo" data-de="-1" data-ate="0.055"><h2>A&nbsp;construção acontece&nbsp;em cada&nbsp;detalhe</h2></div>
      ${CENAS.map(c => `<div class="quadro" data-de="${c.de}" data-ate="${c.ate}"><h3>${c.nome}</h3><p>${c.texto}</p></div>`).join('\n      ')}
    </div>
    <ol class="etapas" aria-label="Etapas da construção">
      ${CENAS.map(c => `<li><button type="button" data-ir="${c.ir}" data-de="${c.de}" data-ate="${Math.min(1, c.ate)}"><span>${c.nome}</span></button></li>`).join('')}
    </ol>
  </div>
</section>`
