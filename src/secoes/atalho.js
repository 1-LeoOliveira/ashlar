import { canal } from './util.js'
const ICONES = {
  email: '<path d="M3 6h18v12H3zM3.5 6.5 12 13l8.5-6.5" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  whatsapp: '<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.6 7.9c.3-.3.8-.3 1 .1l.7 1.5c.1.3 0 .6-.2.8l-.5.6c.6 1.3 1.7 2.3 3 2.9l.6-.6c.2-.2.5-.3.8-.2l1.5.7c.4.2.4.7.2 1-.6.9-1.6 1.3-2.7 1-2.7-.7-4.7-2.7-5.4-5.3-.2-1 .2-1.9 1-2.5Z" fill="currentColor"/>',
}
export default cfg => { const c = canal(cfg); return `<a class="atalho" href="${c.href}" ${c.extra} aria-label="${c.tipo === 'whatsapp' ? 'Falar com a Ashlar no WhatsApp' : 'Enviar e-mail para a Ashlar'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[c.tipo]}</svg></a>` }
