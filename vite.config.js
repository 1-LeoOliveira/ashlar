import { defineConfig, loadEnv } from 'vite'
// Monta o HTML das seções no build: o conteúdo já chega pronto para buscadores e sem depender de JavaScript
const secoes = env => {
  let srv
  return {
    name: 'ashlar-secoes',
    configureServer(s) { srv = s; s.watcher.on('change', f => /src[\\/](secoes|config|desenhos)/.test(f) && s.ws.send({ type: 'full-reload' })) },
    async transformIndexHtml(html) {
      const p = srv ? await srv.ssrLoadModule('/src/secoes/pagina.js') : await import('./src/secoes/pagina.js')
      return html.replace('<!--cabeca-->', () => p.cabeca(env)).replace('<!--pagina-->', () => p.corpo(env))
    },
  }
}
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return { plugins: [secoes(env)], build: { target: 'es2022', assetsInlineLimit: 0 }, server: { watch: { ignored: ['**/midia/**', '**/obra3d/**'] } } }
})
