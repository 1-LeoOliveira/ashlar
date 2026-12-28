import { canal, esc, icone } from './util.js'
import { itensMenu } from './topo.js'
export default cfg => {
  const { marca, contato, endereco: e } = cfg, c = canal(cfg)
  const local = [e.rua, e.bairro, [e.cidade, e.uf].filter(Boolean).join(', '), e.cep].filter(Boolean).join(' · ')
  const inst = [marca.razaoSocial, marca.cnpj && 'CNPJ ' + marca.cnpj, marca.registroCrea && 'CREA ' + marca.registroCrea, marca.responsavelTecnico && 'Responsável técnico: ' + marca.responsavelTecnico, local].filter(Boolean)
  return `
<footer class="rodape">
  <a class="rod-marca" href="#inicio" aria-label="${esc(marca.nome)}, voltar ao início"><img src="/marca/simbolo-claro.svg" alt="" width="628" height="534" loading="lazy"><img src="/marca/assinatura-clara.svg" alt="" width="892" height="240" loading="lazy"></a>
  <nav aria-label="Rodapé">${itensMenu(cfg).map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <div class="rod-redes">
    <a href="${esc(contato.instagram)}" target="_blank" rel="noopener" aria-label="Instagram da Ashlar">${icone('instagram')}</a>
    ${c.tipo === 'whatsapp' ? `<a href="${esc(c.href)}" ${c.extra} aria-label="WhatsApp da Ashlar">${icone('whatsapp')}</a>` : ''}
    ${contato.email ? `<a href="mailto:${esc(contato.email)}" aria-label="E-mail: ${esc(contato.email)}">${icone('email')}</a>` : ''}
  </div>
  <p class="rod-lema">${esc(marca.assinatura).replace('. ', '.<br>')}</p>
  <div class="rod-fim"><p>© ${new Date().getFullYear()} ${esc(marca.nome)}</p>${contato.telefone ? `<p><a href="tel:${contato.telefone.replace(/[^\d+]/g, '')}">${esc(contato.telefone)}</a></p>` : ''}${inst.length ? `<p>${inst.map(esc).join(' · ')}</p>` : ''}<p>As imagens de edifícios nesta página são ilustrativas.</p></div>
</footer>`
}
