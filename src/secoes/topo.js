import { canal, botao } from './util.js'
export const itensMenu = cfg => [['#significado', 'Sobre'], ...(cfg.portfolio.projetos.length || cfg.portfolio.mostrarReservados ? [['#projetos', 'Projetos']] : []), ['#compromisso', 'Compromisso'], ['#contato', 'Contato']]
export default cfg => {
  const c = canal(cfg)
  return `
<a class="pular" href="#significado">Pular para o conteúdo</a>
<div class="progresso" aria-hidden="true"><i></i></div>
<header class="topo" data-tom="escuro">
  <a class="marca" href="#inicio" aria-label="${cfg.marca.nome}, início">
    <span class="marca-simbolo"><img class="no-claro" src="/marca/simbolo.svg" alt="" width="628" height="534"><img class="no-escuro" src="/marca/simbolo-claro.svg" alt="" width="628" height="534"></span>
    <span class="marca-nome"><img class="no-claro" src="/marca/assinatura.svg" alt="" width="892" height="240"><img class="no-escuro" src="/marca/assinatura-clara.svg" alt="" width="892" height="240"></span>
  </a>
  <nav class="menu" id="menu" aria-label="Principal">
    ${itensMenu(cfg).map(([h, t]) => `<a href="${h}">${t}</a>`).join('\n    ')}
    ${botao({ href: c.href, texto: 'Fale Conosco', tipo: 'pequeno', extra: c.extra, antes: c.tipo, seta: false })}
  </nav>
  <button class="abre-menu" type="button" aria-expanded="false" aria-controls="menu"><span class="so-leitor">Menu</span><i></i><i></i></button>
</header>`
}
