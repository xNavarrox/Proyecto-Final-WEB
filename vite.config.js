import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { apiProxyPattern } from './server/libraryRoutes.js'

export default defineConfig(({ mode }) => {
  const { VITE_API_URL, API_TOKEN } = loadEnv(mode, process.cwd(), ['VITE_API_URL', 'API_TOKEN'])
  const apiUrl = new URL(VITE_API_URL || 'https://proyecto-idgs9-v1.onrender.com')
  const proxy = {
    [apiProxyPattern]: {
      target: apiUrl.origin,
      changeOrigin: true,
      proxyTimeout: 55_000,
      configure(server) {
        server.on('proxyReq', (request) => {
          request.removeHeader('x-api-token')
          if (API_TOKEN) request.setHeader('x-api-token', API_TOKEN)
        })
      },
    },
  }

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  }
})
