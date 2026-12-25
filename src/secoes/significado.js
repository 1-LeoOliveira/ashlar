import { palavras, linhas } from './util.js'
import { meandro } from '../desenhos.js'
// O símbolo é montado em fiadas, como blocos de cantaria
const FIADAS = [[106, 180], [180, 262], [262, 304], [304, 383], [383, 487], [487, 576], [576, 641]]
export default () => `
<section class="significado" id="significado" data-tom="claro">
  <div class="sig-grade">
    <div class="sig-simbolo">
      <svg viewBox="84 66 750 624" role="img" aria-label="Símbolo da Ashlar Engenharia: a letra A formada por fiadas de padrões geométricos">
        <defs>${FIADAS.map(([a, b], i) => `<clipPath id="fi${i}"><rect x="140" y="${a}" width="640" height="${b - a + 1.5}"/></clipPath>`).join('')}</defs>
        <g class="traco" aria-hidden="true">
          <path pathLength="1" d="M60 633H860"/><path pathLength="1" d="M60 113H860"/><path pathLength="1" d="M459 70V690"/>
          <path pathLength="1" d="M128 690L412 60"/><path pathLength="1" d="M792 690L506 60"/><path pathLength="1" d="M230 690L459 168L700 690"/>
          <path pathLength="1" d="M152 655V675M767 655V675M152 665H767"/><circle pathLength="1" cx="459" cy="113" r="26"/><circle pathLength="1" cx="152" cy="633" r="14"/><circle pathLength="1" cx="767" cy="633" r="14"/>
        </g>
        ${FIADAS.map((_, i) => `<g class="fiada" data-i="${i}"><g clip-path="url(#fi${i})"><image href="/marca/simbolo.svg" x="146" y="106" width="628" height="534"/></g></g>`).join('')}
      </svg>
    </div>
    <div class="sig-texto">
      <h2>${linhas(['Você conhece', 'o significado', 'por trás do', 'nome Ashlar?'])}</h2>
      <p class="acende abre">${palavras('Mais do que uma escolha, nosso nome carrega um conceito que representa solidez, precisão e cuidado em cada detalhe.')}</p>
      <p class="acende">${palavras('Na construção, cada elemento tem sua importância. É o trabalho bem executado, o planejamento e a dedicação em cada etapa que dão forma a grandes projetos.')}</p>
      <p class="acende">${palavras('Na Ashlar Engenharia, acreditamos que construir vai além de erguer estruturas: é transformar projetos em realidade, com responsabilidade, técnica e compromisso com cada resultado.')}</p>
    </div>
  </div>
  ${meandro()}
</section>
<section class="lema" data-tom="escuro" aria-label="Lema da Ashlar">
  <div class="lema-palco">
    <img class="lema-foto" src="/cenas/escoras.webp" alt="Interior de um pavimento em obra, com pilares de concreto e escoras metálicas sob a laje" width="2000" height="1500" loading="lazy">
    <p><span class="so-leitor">Ashlar: </span><span class="lema-a">Precisão <br>nos detalhes.</span> <span class="lema-b">Solidez <br>nos resultados.</span></p>
  </div>
</section>`
