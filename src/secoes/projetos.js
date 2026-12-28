import { esc, titulo, icone } from './util.js'
import { reservados } from '../desenhos.js'
const m2 = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
const ficha = l => { const v = l.filter(([, x]) => x); return v.length ? `<dl>${v.map(([t, x]) => `<div><dt>${t}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>` : '' }
const VISTOS = 3 // o restante aparece em "Ver mais projetos"
const real = (p, i) => `<article class="projeto${i >= VISTOS ? ' extra' : ''}" data-c="${esc(p.categoria)}">
      <figure><img src="${esc(p.foto)}" alt="${esc(p.alt || p.nome)}" loading="lazy"></figure>
      <div class="ficha"><h3>${esc(p.nome)}</h3>${p.descricao ? `<p>${esc(p.descricao)}</p>` : ''}${ficha([['Categoria', p.categoria], ['Local', p.local], ['Área', p.area ? m2(p.area) + ' m²' : ''], ['Etapa', p.status]])}</div>
    </article>`
const vago = d => `<article class="projeto vago"><figure>${d}<figcaption>Espaço reservado para foto</figcaption></figure></article>`
export default cfg => {
  const { projetos, mostrarReservados } = cfg.portfolio
  if (!projetos.length && !mostrarReservados) return ''
  const area = projetos.reduce((s, p) => s + (+p.area || 0), 0), cats = [...new Set(projetos.map(p => p.categoria).filter(Boolean))]
  return `
<section class="projetos" id="projetos" data-tom="claro">
  <div class="proj-topo">
    ${titulo('Nossos', 'projetos')}
    <p>Soluções em engenharia civil com qualidade e propósito.</p>
    ${area ? `<p class="area-total"><strong><span data-total="${area}">${m2(area)}</span> m²</strong>em projetos e obras</p>` : ''}
    ${cats.length > 1 ? `<div class="fases filtros" role="group" aria-label="Filtrar por categoria"><button type="button" data-f="" aria-pressed="true">Todos</button>${cats.map(c => `<button type="button" data-f="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>` : ''}
    ${projetos.length > VISTOS ? `<button class="botao contorno mais-projetos" type="button" aria-expanded="false"><span>Ver mais projetos</span>${icone('seta')}</button>` : ''}
  </div>
  <div class="galeria">
    ${projetos.length ? projetos.map(real).join('\n    ') : reservados.map(vago).join('\n    ')}
  </div>
</section>`
}
