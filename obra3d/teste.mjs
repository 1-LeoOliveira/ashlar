// Provas rápidas: node obra3d/teste.mjs saida.jpg g,s,m[,n] ...
import sharp from 'sharp'; import { abrir } from './abrir.mjs'; import { compor } from './compor.mjs'
const [out, ...ls] = process.argv.slice(2), { p, close } = await abrir(); await p.evaluate(() => api.init(1600, 900)); const t = []
for (const l of ls) { const [g, s, m, n] = l.split(',').map(Number), a = Date.now(), u = await p.evaluate(([g, s, m, n]) => api.frame(s, m, n ? 700 : 80, g, { noite: !!n }), [g, s, m, n]); const b = Buffer.from(u.split(',')[1], 'base64'); t.push(await (n ? sharp(b).flatten({ background: '#1b2233' }) : await compor(b)).resize(960).png().toBuffer()); console.log(l, Date.now() - a) }
const R = Math.ceil(t.length / 2); await sharp({ create: { width: 1920, height: 540 * R, channels: 3, background: '#000' } }).composite(t.map((input, i) => ({ input, left: i % 2 * 960, top: (i >> 1) * 540 }))).jpeg({ quality: 88 }).toFile(out); await close(); process.exit()
