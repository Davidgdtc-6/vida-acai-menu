import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Ruta pública en GitHub Pages: https://davidgdtc-6.github.io/vida-acai-menu/
  base: '/vida-acai-menu/',
  plugins: [react()],
  build: {
    target: 'es2020',
  },
  server: {
    host: true,
    allowedHosts: ['.trycloudflare.com'],
  },
  preview: {
    host: true,
    allowedHosts: ['.trycloudflare.com'],
  },
})
