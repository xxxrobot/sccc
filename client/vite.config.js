import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // Build frontend into server's public directory for embedded serving
  base: '',
  build: {
    outDir: '../server/public/app',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/images': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/qrcodes': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
