import { titulo, esc } from './util.js'
import { pilares } from '../desenhos.js'
const ITENS = [
  ['Precisão', 'A atenção aos detalhes como parte essencial de cada projeto.'],
  ['Planejamento', 'Cada etapa exige organização, critério e visão de conjunto.'],
  ['Responsabilidade', 'Compromisso com a execução e com os resultados.'],
  ['Solidez', 'Construir com uma base consistente, pensando na qualidade do resultado.'],
]
export default cfg => `
<section class="compromisso" id="compromisso" data-tom="escuro">
  <div class="comp-topo">
    ${titulo('Nosso', 'compromisso')}
    <p>Construir é um compromisso com cada detalhe.</p>
  </div>
  <div class="pilares">
    ${ITENS.map(([t, d], i) => `<article class="pilar">${pilares[i]}<h3>${t}</h3><p>${d}</p></article>`).join('\n    ')}
  </div>
  ${cfg.servicos.length ? `<div class="servicos"><h3>Serviços</h3><ul>${cfg.servicos.map(s => `<li><strong>${esc(s.nome)}</strong><span>${esc(s.descricao)}</span></li>`).join('')}</ul></div>` : ''}
</section>`
