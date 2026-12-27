import criarConfig from '../config.js'
import topo from './topo.js'; import abertura from './abertura.js'; import significado from './significado.js'; import obra from './obra.js'
import compromisso from './compromisso.js'; import projetos from './projetos.js'; import contato from './contato.js'; import rodape from './rodape.js'
import modelo from './modelo.js'; import comparar from './comparar.js'; import atalho from './atalho.js'
import { esc } from './util.js'

export function corpo(env) {
  const cfg = criarConfig(env)
  return `${topo(cfg)}\n<main>\n<div class="capitulo">${abertura(cfg)}${significado(cfg)}</div>${obra(cfg)}${modelo(cfg)}${compromisso(cfg)}${comparar(cfg)}${projetos(cfg)}${contato(cfg)}\n</main>${rodape(cfg)}${atalho(cfg)}`
}
export function cabeca(env) {
  const { seo, marca, contato, endereco: e, regioesAtendidas, servicos } = criarConfig(env), url = seo.url.replace(/\/$/, '')
  const titulo = e.cidade ? `${marca.nome} em ${e.cidade}: precisão nos detalhes, solidez nos resultados` : seo.titulo
  const dados = { '@context': 'https://schema.org', '@type': e.cidade ? 'GeneralContractor' : 'Organization', name: marca.nome, slogan: marca.assinatura, description: seo.descricao, sameAs: [contato.instagram] }
  if (url) Object.assign(dados, { url: url + '/', logo: url + '/favicon.png', image: url + '/share.jpg' })
  if (contato.email) dados.email = contato.email
  if (contato.telefone) dados.telephone = contato.telefone
  if (marca.razaoSocial) dados.legalName = marca.razaoSocial
  if (e.cidade) dados.address = { '@type': 'PostalAddress', streetAddress: e.rua || undefined, addressLocality: e.cidade, addressRegion: e.uf || undefined, postalCode: e.cep || undefined, addressCountry: 'BR' }
  if (regioesAtendidas.length) dados.areaServed = regioesAtendidas
  if (servicos.length) dados.makesOffer = servicos.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.nome, description: s.descricao } }))
  return `<title>${esc(titulo)}</title>
<meta name="description" content="${esc(seo.descricao)}" />
<meta property="og:site_name" content="${esc(marca.nome)}" />
<meta property="og:title" content="${esc(titulo)}" />
<meta property="og:description" content="${esc(seo.descricao)}" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="pt_BR" />
<meta property="og:image" content="${url}/share.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Edifício concluído ao anoitecer, com as luzes acesas" />
<meta name="twitter:card" content="summary_large_image" />
${url ? `<link rel="canonical" href="${esc(url)}/" />\n<meta property="og:url" content="${esc(url)}/" />` : ''}
<script type="application/ld+json">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>`
}
