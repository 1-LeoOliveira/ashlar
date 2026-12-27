import { linhas } from './util.js'
const img = (d, m, cls, alt, extra = '') => `<picture class="${cls}" ${extra}><source media="(max-aspect-ratio: 1/1)" srcset="${m}"><img src="${d}" alt="${alt}" width="1920" height="1080" loading="lazy" draggable="false"></picture>`
export default () => `
<section class="comparar" id="comparar" data-tom="claro">
  <div class="comp-quadro" style="--x: 50%">
    ${img('/cenas/dia.webp', '/cenas/dia-m.webp', 'depois', 'Edifício concluído, com fachada em concreto e brises terracota')}
    <div class="antes">
      ${img('/obra/d/100.webp', '/obra/m/100.webp', 'fase', 'O mesmo edifício só com a estrutura de concreto', 'data-f="estrutura"')}
      ${img('/obra/d/130.webp', '/obra/m/130.webp', 'fase ativa', 'O mesmo edifício com as paredes de tijolo e os andaimes', 'data-f="alvenaria"')}
    </div>
    <div class="puxador" aria-hidden="true"><i></i></div>
    <label class="so-leitor" for="comparador">Comparar a obra com o prédio pronto</label>
    <input id="comparador" type="range" min="0" max="100" step="0.5" value="50">
  </div>
  <div class="comp-legenda">
    <h2>${linhas(['Da obra', 'ao resultado.'])}</h2>
    <p>Arraste para comparar o mesmo edifício durante a construção e depois de pronto.</p>
    <div class="fases" role="group" aria-label="Fase da obra na comparação"><button type="button" data-f="estrutura" aria-pressed="false">Estrutura</button><button type="button" data-f="alvenaria" aria-pressed="true">Alvenaria</button></div>
  </div>
</section>`
