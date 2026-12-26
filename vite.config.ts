import { defineConfig, type ViteDevServer, type PreviewServer } from 'vite'
import react from '@vitejs/plugin-react'
import { plaza } from './server/plaza.mjs'

function serve(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/plaza', plaza())
}
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'posho-plaza',
      configureServer: serve,
      configurePreviewServer: serve,
    },
  ],
})
