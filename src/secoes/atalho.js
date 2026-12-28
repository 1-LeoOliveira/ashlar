import { canal, icone } from './util.js'
export default cfg => { const c = canal(cfg); return `<a class="atalho" href="${c.href}" ${c.extra} aria-label="${c.tipo === 'whatsapp' ? 'Falar com a Ashlar no WhatsApp' : 'Enviar e-mail para a Ashlar'}">${icone(c.tipo)}</a>` }
