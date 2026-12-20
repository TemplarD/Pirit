import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    strictPort: true,
    host: true,
    proxy: {
      // dev-прокси на API (прод-сборка обращается напрямую по VITE_API_URL)
      '/api': {
        target: 'http://localhost:3004',
        changeOrigin: true,
      }
    }
  },
  preview: {
    port: 3001,
    strictPort: true,
    host: true,
  },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
})
