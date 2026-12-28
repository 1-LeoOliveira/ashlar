// Renderiza a estrutura iluminada à noite em HDR: node obra3d/estrutura-noite.mjs [amostras] [largura] [pasta]
import fs from 'fs'; import { abrir } from './abrir.mjs'
const [spp = 2600, larg = 2400, pasta = 'midia/render'] = process.argv.slice(2), { p, close } = await abrir(); await p.evaluate(() => api.init(640, 360))
for (const [nome, n] of [['luz', +spp], ['oclusao', Math.max(60, Math.round(spp / 5))], ['prof', 1], ['albedo', 1], ['normal', 1]]) {
  const t = Date.now(), info = await p.evaluate(([nome, n, w]) => api.hdr(nome, .5, -1.02, n, w), [nome, n, +larg]), tot = info.w * info.h * 16, P = 12582912, b = []
  for (let a = 0; a < tot; a += P) b.push(Buffer.from(await p.evaluate(([a, n]) => api.pedaco(a, n), [a, P]), 'base64'))
  fs.writeFileSync(`${pasta}/abertura-${nome}.f32`, Buffer.concat(b)); if (nome === 'luz') fs.writeFileSync(`${pasta}/abertura.json`, JSON.stringify(info)); console.log(nome, info.w, info.h, Date.now() - t, 'ms, só amostras:', info.ms)
}
await close(); process.exit()
