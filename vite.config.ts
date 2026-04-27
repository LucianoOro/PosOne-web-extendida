import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      '/catalogo': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/articulos': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/clientes': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/cajas': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/comprobantes': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/pedidos-stock': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/whatsapp': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/webhook': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})