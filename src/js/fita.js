// Fita de quadros: baixa do espaçado ao completo e mantém decodificados só os quadros perto da posição atual
export class Fita {
  constructor({ total, url, passo = 1, aoMudar }) {
    this.passo = passo; this.n = Math.ceil(total / passo); this.total = total; this.url = url; this.aoMudar = aoMudar
    this.blobs = new Array(this.n); this.bmps = new Map(); this.abrindo = new Set(); this.centro = 0; this.iniciada = false
  }
  fixo(i) { return i % 12 === 0 || i === this.n - 1 }
  async iniciar() {
    if (this.iniciada) return; this.iniciada = true
    const ordem = [0, this.n - 1]; for (const k of [12, 6, 3, 1]) for (let i = 0; i < this.n; i += k) if (!ordem.includes(i)) ordem.push(i)
    let c = 0
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (c < ordem.length) { const i = ordem[c++]
        for (let t = 0; t < 2 && !this.blobs[i]; t++) try { const r = await fetch(this.url(i * this.passo)); if (r.ok) this.blobs[i] = await r.blob() } catch { /* tenta de novo */ }
        if (this.fixo(i) || Math.abs(i - this.centro) < 8) this.abrir(i) }
    }))
  }
  async abrir(i) {
    if (i < 0 || i >= this.n || !this.blobs[i] || this.bmps.has(i) || this.abrindo.has(i)) return
    this.abrindo.add(i)
    try { const b = await createImageBitmap(this.blobs[i]); if (this.fixo(i) || Math.abs(i - this.centro) <= 20) { this.bmps.set(i, b); this.aoMudar() } else b.close() } catch { /* quadro ilegível: usa o vizinho */ }
    this.abrindo.delete(i)
  }
  // devolve os dois quadros que cercam a posição e o peso do segundo
  em(quadro) {
    const f = Math.min(this.n - 1, quadro / this.passo), c = Math.round(f), dir = c >= this.centro ? 1 : -1
    this.centro = c
    for (let d = 0; d <= 9 && this.abrindo.size < 4; d++) { this.abrir(c + d * dir); if (d < 5) this.abrir(c - d * dir) }
    for (const [i, b] of this.bmps) if (!this.fixo(i) && Math.abs(i - c) > 22) { b.close(); this.bmps.delete(i) }
    let a = Math.floor(f), z = Math.ceil(f)
    while (a >= 0 && !this.bmps.has(a)) a--
    while (z < this.n && !this.bmps.has(z)) z++
    const A = this.bmps.get(a), Z = this.bmps.get(z)
    if (!A && !Z) return null
    if (!A || !Z || a === z) return [A || Z, null, 0]
    const t = (f - a) / (z - a), k = t * t * (3 - 2 * t)
    return z - a <= 3 ? [A, Z, k] : [k < .5 ? A : Z, null, 0]
  }
}
