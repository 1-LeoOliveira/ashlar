// Gera os arquivos do logotipo a partir do traçado em src/marca/tracos.js: node obra3d/marca.mjs
import fs from 'fs'; import sharp from 'sharp'; import t from '../src/marca/tracos.js'
const R = '#a13e27', P = '#14151a', C = '#faf0de', B = '#f9f8f4'
const simbolo = claro => (claro ? `<path d="${t.fundo}${t.black}" fill="none" stroke="${C}" stroke-width="8" stroke-linejoin="round"/>` : '') + `<path d="${t.fundo}" fill="${C}"/><g fill-rule="evenodd"><path d="${t.red}" fill="${R}" stroke="${R}" stroke-width=".6"/><path d="${t.pessego}" fill="#e9b492"/><path d="${t.black}" fill="${P}"/></g>`
const svg = (vb, c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${c}</svg>`
const nome = cor => `<path fill-rule="evenodd" d="${t.nome}" fill="${cor}"/>`, eng = cor => `<path fill-rule="evenodd" d="${t.eng}" fill="${cor}"/>`
fs.mkdirSync('public/marca', { recursive: true }); const g = (f, s) => fs.writeFileSync('public/marca/' + f, s)
g('simbolo.svg', svg('146 106 628 534', simbolo())); g('simbolo-claro.svg', svg('146 106 628 534', simbolo(true)))
g('nome.svg', svg('10 710 892 136', nome(P))); g('nome-claro.svg', svg('10 710 892 136', nome(B)))
g('assinatura.svg', svg('10 710 892 240', nome(P) + eng(R))); g('assinatura-clara.svg', svg('10 710 892 240', nome(B) + eng('#d9785c')))
const ic = Buffer.from(svg('106 20 708 708', `<rect x="106" y="20" width="708" height="708" fill="${B}"/>` + simbolo()))
await sharp(ic, { density: 200 }).resize(192).png({ palette: true }).toFile('public/favicon.png'); await sharp(ic, { density: 200 }).resize(180).png().toFile('public/apple-touch-icon.png')
