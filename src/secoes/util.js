export const esc = (s = '') => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
// Canal principal: WhatsApp quando o número existir; até lá, o e-mail publicado pela empresa
export function canal(cfg) {
  const { whatsapp, mensagemWhatsapp, email } = cfg.contato, n = whatsapp.replace(/\D/g, '')
  if (n) return { tipo: 'whatsapp', href: `https://wa.me/${n}?text=${encodeURIComponent(mensagemWhatsapp)}`, extra: 'target="_blank" rel="noopener"' }
  return { tipo: 'email', href: `mailto:${email}?subject=${encodeURIComponent('Contato pelo site')}`, extra: '' }
}
const ICONES = {
  email: '<path d="M3 6h18v12H3zM3.5 6.5 12 13l8.5-6.5"/>',
  whatsapp: '<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z"/><path fill="currentColor" stroke="none" d="M8.6 7.9c.3-.3.8-.3 1 .1l.7 1.5c.1.3 0 .6-.2.8l-.5.6c.6 1.3 1.7 2.3 3 2.9l.6-.6c.2-.2.5-.3.8-.2l1.5.7c.4.2.4.7.2 1-.6.9-1.6 1.3-2.7 1-2.7-.7-4.7-2.7-5.4-5.3-.2-1 .2-1.9 1-2.5Z"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="16.9" cy="7.1" r="1.1" fill="currentColor" stroke="none"/>',
  seta: '<path d="M4 12h15M13 6l6 6-6 6"/>',
}
export const icone = n => `<svg class="icone ${n}" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>`
export const botao = ({ href, texto, tipo = 'cheio', extra = '', antes = '', seta = true }) => `<a class="botao ${tipo}" href="${esc(href)}" ${extra}>${antes ? icone(antes) : ''}<span>${esc(texto)}</span>${seta ? icone('seta') : ''}</a>`
// Título em linhas que sobem por trás de uma máscara; <em> marca o trecho em terracota
export const linhas = l => l.map(t => `<span class="linha"><span>${t}</span></span>`).join(' ')
// Título em dois níveis: a primeira linha, menor, em terracota
export const titulo = (peq, ...gr) => `<h2 class="titulo"><span class="linha peq"><span>${peq}</span></span> ${linhas(gr)}</h2>`
export const palavras = t => t.split(' ').map(p => `<span class="p">${p}</span>`).join(' ')
