import { palavras, titulo } from './util.js'
import { prancha } from '../desenhos.js'
// O símbolo é montado em fiadas, como blocos de cantaria
const FIADAS = [[106, 180], [180, 262], [262, 304], [304, 383], [383, 487], [487, 576], [576, 641]]
export default () => `
<section class="significado" id="significado" data-tom="escuro">
  ${prancha()}
  <div class="sig-simbolo">
    <svg viewBox="140 100 640 541" role="img" aria-label="Símbolo da Ashlar Engenharia: a letra A formada por fiadas de padrões geométricos">
      <defs>${FIADAS.map(([a, b], i) => `<clipPath id="fi${i}"><rect x="140" y="${a}" width="640" height="${b - a + 1.5}"/></clipPath>`).join('')}</defs>
      <g class="traco" aria-hidden="true">
        <path pathLength="1" d="M60 633H860"/><path pathLength="1" d="M60 113H860"/><path pathLength="1" d="M459 70V690"/>
        <path pathLength="1" d="M128 690L412 60"/><path pathLength="1" d="M792 690L506 60"/><path pathLength="1" d="M230 690L459 168L700 690"/>
        <circle pathLength="1" cx="459" cy="113" r="26"/><circle pathLength="1" cx="152" cy="633" r="14"/><circle pathLength="1" cx="767" cy="633" r="14"/>
      </g>
      ${FIADAS.map((_, i) => `<g class="fiada" data-i="${i}"><g clip-path="url(#fi${i})"><image href="/marca/simbolo-claro.svg" x="146" y="106" width="628" height="534"/></g></g>`).join('')}
    </svg>
  </div>
  <div class="sig-texto">
    ${titulo('O significado', 'de Ashlar')}
    <p class="abre">Você conhece o significado por trás do nome Ashlar?</p>
    <p class="acende">${palavras('Mais do que uma escolha, nosso nome carrega um conceito que representa solidez, precisão e cuidado em cada detalhe.')}</p>
    <p class="acende">${palavras('Na Ashlar Engenharia, acreditamos que construir vai além de erguer estruturas: é transformar projetos em realidade, com responsabilidade, técnica e compromisso com cada resultado.')}</p>
    <p class="lema">Ashlar: precisão nos detalhes. Solidez nos resultados.</p>
  </div>
</section>`
