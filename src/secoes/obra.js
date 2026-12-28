import { titulo } from './util.js'
// Cada cena ocupa um trecho [de, até] do progresso da seção
export const CENAS = [
  { id: 'inicio', nome: 'O início', de: .1, ate: .205, ir: .16, texto: 'Toda grande obra começa com uma visão.' },
  { id: 'base', nome: 'A base', de: .205, ate: .38, ir: .33, texto: 'A solidez de um resultado começa naquilo que não se vê.' },
  { id: 'estrutura', nome: 'A estrutura', de: .38, ate: .575, ir: .5, texto: 'Precisão técnica e atenção aos detalhes em cada etapa.' },
  { id: 'evolucao', nome: 'A evolução', de: .575, ate: .775, ir: .7, texto: 'Planejamento e comprometimento transformam projetos em realidade.' },
  { id: 'finalizacao', nome: 'A finalização', de: .775, ate: 1, ir: .96, texto: 'Cada detalhe importa. Cada etapa constrói o resultado.' },
]
export default () => `
<section class="obra" id="obra" data-tom="escuro">
  <div class="palco">
    <canvas id="tela" role="img" aria-label="O mesmo edifício sendo construído: terreno vazio, fundação, estrutura de concreto, alvenaria com andaimes e fachada concluída"></canvas>
    <svg id="modelo" viewBox="0 0 2720 1530" aria-hidden="true"></svg>
    <div class="obra-veu" aria-hidden="true"></div>
    <div class="obra-textos">
      ${titulo('A construção acontece', 'em cada detalhe.')}
      <p>Do primeiro traço à obra concluída, acompanhamos cada etapa com rigor técnico, para entregar o melhor resultado.</p>
      <ol class="etapas">
        ${CENAS.map(c => `<li><button type="button" data-ir="${c.ir}" data-de="${c.de}" data-ate="${c.ate}"><span class="so-leitor">${c.nome}: </span>${c.texto}</button></li>`).join('\n        ')}
      </ol>
    </div>
  </div>
</section>`
