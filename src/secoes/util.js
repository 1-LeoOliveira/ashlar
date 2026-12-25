export const esc = (s = '') => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
// Canal principal: WhatsApp quando o número existir; até lá, o e-mail publicado pela empresa
export function canal(cfg) {
  const { whatsapp, mensagemWhatsapp, email } = cfg.contato, n = whatsapp.replace(/\D/g, '')
  if (n) return { tipo: 'whatsapp', href: `https://wa.me/${n}?text=${encodeURIComponent(mensagemWhatsapp)}`, extra: 'target="_blank" rel="noopener"' }
  return { tipo: 'email', href: `mailto:${email}?subject=${encodeURIComponent('Contato pelo site')}`, extra: '' }
}
export const botao = ({ href, texto, tipo = 'cheio', extra = '' }) => `<a class="botao ${tipo}" href="${esc(href)}" ${extra}><span>${esc(texto)}</span></a>`
// Título em linhas que sobem por trás de uma máscara
export const linhas = l => l.map(t => `<span class="linha"><span>${t}</span></span>`).join(' ')
export const palavras = t => t.split(' ').map(p => `<span class="p">${p}</span>`).join(' ')
