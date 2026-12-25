// Exporta as linhas do projeto (lajes, pilares) usadas no desenho sobre o terreno: node obra3d/geo.mjs
import fs from 'fs'; import { abrir } from './abrir.mjs'
const { p, close } = await abrir()
fs.writeFileSync('src/geo.json', JSON.stringify(await p.evaluate(() => { const { L, R, TOP, TH, zc, xc, IN } = api.dims, o = { lajes: [], pilares: [] }; TOP.forEach((t, i) => { for (const y of [t, t - TH[i]]) o.lajes.push(api.proj([[0, y, -L], [0, y, 0], [R, y, 0]])); o.lajes.push(api.proj([[0, t, -L], [R, t, -L], [R, t, 0]])) }); const seg = (x, z) => TOP.forEach((t, i) => o.pilares.push(api.proj([[x, i ? TOP[i - 1] : 0, z], [x, t - TH[i], z]]))); for (const z of zc) for (const d of [-.22, .22]) seg(IN, z + d); for (const x of xc.slice(1)) for (const d of [-.22, .22]) seg(x + d, -IN); o.chao = api.proj([[0, 0, -L], [0, 0, 0], [R, 0, 0]]); o.par = api.proj([[.12, TOP[6] + 1.04, -L + .12], [.12, TOP[6] + 1.04, -.12], [R - .12, TOP[6] + 1.04, -.12]]); return o })))
await close(); process.exit()
