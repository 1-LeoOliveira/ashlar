// Quadros da sequência: g terreno e fundação, e estrutura, m alvenaria. Os 30 finais saem da foto (finalizar.mjs)
export const G = 56, E = 56, M = 28, F = 30
const n3 = n => String(n).padStart(3, '0')
export const quadros = [
  ...Array.from({ length: G }, (_, i) => ({ n: 'g' + n3(i), g: i / G, s: 0, m: 0 })),
  ...Array.from({ length: E }, (_, i) => ({ n: 'e' + n3(i), g: 1, s: i / (E - 1), m: 0 })),
  ...Array.from({ length: M }, (_, i) => ({ n: 'm' + n3(i + 1), g: 1, s: 1, m: (i + 1) / M })),
]
