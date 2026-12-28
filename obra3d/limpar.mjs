// Limpa o ruído do render filtrando só a luz (cor dividida pelo albedo), guiado por normais e profundidade: a textura fica intacta
// rua(x, y) diz onde estão os blocos: ali o filtro para cedo, para não derreter as juntas
export function limpar(L, A, N, Z, w, h, rua) {
  const n = w * h, I = new Float32Array(n * 3), lum = new Float32Array(n), nn = new Float32Array(n * 3); let a = I
  const alb = (i, c) => Math.max(.03, A[i * 4 + c])
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { I[i * 3 + c] = L[i * 4 + c] / alb(i, c); nn[i * 3 + c] = N[i * 4 + c] * 2 - 1 } const l = Math.hypot(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]) || 1; for (let c = 0; c < 3; c++) nn[i * 3 + c] /= l }
  const K = [1, 2 / 3, 1 / 6]
  for (let p = 0; p < 4; p++) {
    const s = 1 << p, b = new Float32Array(n * 3), sl = [1.6, .8, .45, .3][p]
    for (let i = 0; i < n; i++) lum[i] = Math.log(.02 + a[i * 3] * .3 + a[i * 3 + 1] * .59 + a[i * 3 + 2] * .11)
    // referência de luminância suavizada (3x3), para um ponto ruidoso não proteger a si mesmo
    const m = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0, k = 0; const z = Z[(y * w + x) * 4]; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = Y * w + X; if (Math.abs(Z[q * 4] - z) > .03 * z + .05) continue; t += lum[q]; k++ } m[y * w + x] = k ? t / k : lum[y * w + x] }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, al = L[i * 4 + 3], z = Z[i * 4], agua = A[i * 4] > 0 && A[i * 4] < .013 && A[i * 4 + 2] < .009
      if (al < .02 || z <= 0 || agua && p || p && rua(x, y)) { for (let c = 0; c < 3; c++) b[i * 3 + c] = a[i * 3 + c]; continue }
      let W = 0, r = 0, g = 0, u = 0
      for (let j = -2; j <= 2; j++) { const Y = y + j * s; if (Y < 0 || Y >= h) continue
        for (let k = -2; k <= 2; k++) { const X = x + k * s; if (X < 0 || X >= w) continue; const q = Y * w + X
          if (Math.abs(L[q * 4 + 3] - al) > .25) continue
          const dz = Math.abs(Z[q * 4] - z) / (z * (.006 + .004 * s * Math.hypot(j, k)) + .02); if (dz > 3) continue
          const d = nn[i * 3] * nn[q * 3] + nn[i * 3 + 1] * nn[q * 3 + 1] + nn[i * 3 + 2] * nn[q * 3 + 2]; if (d < .8) continue
          const pd = d ** 32, v = K[Math.abs(j)] * K[Math.abs(k)] * pd * Math.exp(-dz - Math.abs(m[q] - m[i]) / sl); W += v; r += a[q * 3] * v; g += a[q * 3 + 1] * v; u += a[q * 3 + 2] * v } }
      if (W > 0) { b[i * 3] = r / W; b[i * 3 + 1] = g / W; b[i * 3 + 2] = u / W } else for (let c = 0; c < 3; c++) b[i * 3 + c] = a[i * 3 + c]
    }
    a = b
  }
  const o = new Float32Array(L); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) o[i * 4 + c] = a[i * 3 + c] * alb(i, c); return o
}
