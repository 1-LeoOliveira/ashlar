import { linhas } from './util.js'
// O título usa a frase que a empresa publica no Instagram
const SISTEMAS = [
  ['completo', 'Completo', 'Arraste o prédio para girar e ver todos os lados.'],
  ['estrutura', 'Estrutura', 'Fundação, pilares, lajes e o núcleo da escada.'],
  ['alvenaria', 'Alvenaria', 'Paredes externas e divisórias de cada andar.'],
  ['instalacoes', 'Instalações', '<i class="agua"></i>Água <i class="esgoto"></i>Esgoto <i class="eletrica"></i>Elétrica'],
  ['fachada', 'Fachada', 'Esquadrias, brises, guarda-corpos e a base de pedra.'],
]
export default () => `
<section class="modelo" id="maquete" data-tom="claro">
  <canvas tabindex="0" role="img" aria-label="Maquete 3D ilustrativa de um edifício. Use as setas do teclado para girar."></canvas>
  <img class="maquete-foto" src="/cenas/maquete.webp" alt="" width="900" height="675" loading="lazy">
  <div class="modelo-texto">
    <h2>${linhas(['Do modelo', 'BIM ao', 'canteiro', 'de obras.'])}</h2>
    <p>Construa o edifício, separe os andares e veja como cada sistema se encaixa.</p>
  </div>
  <div class="painel">
    <div class="sistemas" role="group" aria-label="Sistema em destaque">
      ${SISTEMAS.map(([s, t], i) => `<button type="button" data-s="${s}" aria-pressed="${!i}">${t}</button>`).join('')}
    </div>
    <div class="notas" aria-live="polite">${SISTEMAS.map(([s, , d], i) => `<p class="nota${i ? '' : ' ativa'}" data-s="${s}">${d}</p>`).join('')}</div>
    <div class="linha-obra">
      <label for="etapa-obra">Etapa da obra <strong class="etapa-nome">Obra concluída</strong></label>
      <input id="etapa-obra" type="range" min="0" max="1000" value="1000" step="1">
    </div>
    <div class="acoes">
      <button class="botao pequeno construir" type="button"><span>Construir</span></button>
      <button class="botao pequeno contorno separar" type="button" aria-pressed="false"><span>Separar andares</span></button>
    </div>
  </div>
</section>`
