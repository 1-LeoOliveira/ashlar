import { esc, linhas } from './util.js'
import { reservados } from '../desenhos.js'
const m2 = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
const ficha = l => { const v = l.filter(([, x]) => x); return v.length ? `<dl>${v.map(([t, x]) => `<div><dt>${t}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>` : '' }
const real = p => `<article class="projeto" data-c="${esc(p.categoria)}">
      <figure><img src="${esc(p.foto)}" alt="${esc(p.alt || p.nome)}" loading="lazy"></figure>
      <div class="ficha"><h3>${esc(p.nome)}</h3>${p.descricao ? `<p>${esc(p.descricao)}</p>` : ''}${ficha([['Categoria', p.categoria], ['Local', p.local], ['Área', p.area ? m2(p.area) + ' m²' : ''], ['Etapa', p.status]])}</div>
    </article>`
const vago = (d, i) => `<article class="projeto vago">
      <figure>${d}<figcaption>Espaço reservado para foto</figcaption></figure>
      <div class="ficha"><h3>Nome da obra</h3>${ficha([['Categoria', 'A definir'], ['Local', 'A definir'], ['Área', 'A definir'], ['Etapa', 'A definir']])}</div>
    </article>`
export default cfg => {
  const { projetos, mostrarReservados } = cfg.portfolio
  if (!projetos.length && !mostrarReservados) return ''
  const area = projetos.reduce((s, p) => s + (+p.area || 0), 0), cats = [...new Set(projetos.map(p => p.categoria).filter(Boolean))]
  return `
<section class="projetos" id="projetos" data-tom="claro">
  <div class="proj-topo"><h2>${linhas(['Projetos', 'e obras'])}</h2>${area ? `<p class="area-total"><strong><span data-total="${area}">${m2(area)}</span> m²</strong>em projetos e obras</p>` : ''}${projetos.length ? '' : '<p>Portfólio em preparação. As fotografias e as fichas de cada obra entram nestes espaços.</p>'}</div>
  ${cats.length > 1 ? `<div class="fases filtros" role="group" aria-label="Filtrar por categoria"><button type="button" data-f="" aria-pressed="true">Todos</button>${cats.map(c => `<button type="button" data-f="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>` : ''}
  <div class="galeria">
    ${projetos.length ? projetos.map(real).join('\n    ') : reservados.map(vago).join('\n    ')}
  </div>
</section>`
}
