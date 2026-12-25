import { canal, esc } from './util.js'
export default cfg => {
  const { marca, contato, endereco: e } = cfg, c = canal(cfg)
  const local = [e.rua, e.bairro, [e.cidade, e.uf].filter(Boolean).join(', '), e.cep].filter(Boolean).join(' · ')
  const inst = [marca.razaoSocial, marca.cnpj && 'CNPJ ' + marca.cnpj, marca.registroCrea && 'CREA ' + marca.registroCrea, marca.responsavelTecnico && 'Responsável técnico: ' + marca.responsavelTecnico, local].filter(Boolean)
  return `
<footer class="rodape">
  <a class="rod-marca" href="#inicio" aria-label="${esc(marca.nome)}, voltar ao início"><img src="/marca/simbolo-claro.svg" alt="" width="628" height="534" loading="lazy"><img src="/marca/assinatura-clara.svg" alt="" width="892" height="240" loading="lazy"></a>
  <nav aria-label="Rodapé"><a href="#significado">O nome</a><a href="#obra">A obra</a><a href="#compromisso">Compromisso</a>${cfg.portfolio.projetos.length || cfg.portfolio.mostrarReservados ? '<a href="#projetos">Projetos</a>' : ''}</nav>
  <div class="rod-contato">
    ${c.tipo === 'whatsapp' ? `<a href="${esc(c.href)}" ${c.extra}>WhatsApp</a>` : ''}
    <a href="${esc(contato.instagram)}" target="_blank" rel="noopener">Instagram</a>
    ${contato.telefone ? `<a href="tel:${contato.telefone.replace(/[^\d+]/g, '')}">${esc(contato.telefone)}</a>` : ''}
    ${contato.email ? `<a href="mailto:${esc(contato.email)}">${esc(contato.email)}</a>` : ''}
  </div>
  <div class="rod-fim"><p>© ${new Date().getFullYear()} ${esc(marca.nome)}. ${esc(marca.assinatura)}</p>${inst.length ? `<p>${inst.map(esc).join(' · ')}</p>` : ''}<p>O edifício mostrado nesta página é uma ilustração.</p></div>
</footer>`
}
