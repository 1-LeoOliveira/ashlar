import { esc, linhas } from './util.js'
import { reservados } from '../desenhos.js'
const real = p => `<article class="projeto">
      <figure><img src="${esc(p.foto)}" alt="${esc(p.alt || p.nome)}" loading="lazy"></figure>
      <div class="ficha"><h3>${esc(p.nome)}</h3><p class="dados">${[p.categoria, p.local, p.status].filter(Boolean).map(esc).join('<i></i>')}</p>${p.descricao ? `<p>${esc(p.descricao)}</p>` : ''}</div>
    </article>`
const vago = (d, i) => `<article class="projeto vago">
      <figure>${d}<figcaption>Espaço reservado para foto</figcaption></figure>
      <div class="ficha"><h3>Nome da obra</h3><p class="dados">Categoria<i></i>Localização<i></i>Etapa ou status</p></div>
    </article>`
export default cfg => {
  const { projetos, mostrarReservados } = cfg.portfolio
  if (!projetos.length && !mostrarReservados) return ''
  return `
<section class="projetos" id="projetos" data-tom="claro">
  <div class="proj-topo"><h2>${linhas(['Projetos', 'e obras'])}</h2>${projetos.length ? '' : '<p>Portfólio em preparação. As fotografias e as fichas de cada obra entram nestes espaços.</p>'}</div>
  <div class="galeria">
    ${projetos.length ? projetos.map(real).join('\n    ') : reservados.map(vago).join('\n    ')}
  </div>
</section>`
}
