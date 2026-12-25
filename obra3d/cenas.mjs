// Quadros da sequência: g terreno e fundação, e estrutura, m alvenaria. Os 30 finais saem da foto (finalizar.mjs)
export const G = 56, E = 56, M = 28, F = 30
const n3 = n => String(n).padStart(3, '0')
export const quadros = [
  ...Array.from({ length: G }, (_, i) => ({ n: 'g' + n3(i), g: i / G, s: 0, m: 0 })),
  ...Array.from({ length: E }, (_, i) => ({ n: 'e' + n3(i), g: 1, s: i / (E - 1), m: 0 })),
  ...Array.from({ length: M }, (_, i) => ({ n: 'm' + n3(i + 1), g: 1, s: 1, m: (i + 1) / M })),
]
// Vistas avulsas, com câmera própria ou luz noturna
export const vistas = [
  { n: 'v-noite', w: 2400, h: 1350, spp: 1000, g: 1, s: .5, m: 0, o: { noite: true, giro: -1.02 } },
  { n: 'v-escoras', w: 1600, h: 1200, spp: 300, g: 1, s: .44, m: 0, o: { giro: -.2, cam: { de: [32, 8.5, -2.6], para: [4, 8.1, -15], fov: 50 } } },
  { n: 'v-baixo', w: 1200, h: 1600, spp: 260, g: 1, s: 1, m: .16, o: { giro: -.2, cam: { de: [-7, 1.5, 5], para: [5, 13, -7], fov: 58 } } },
]
