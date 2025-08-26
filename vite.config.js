import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    cors: true,
    proxy: {
      '/api/servicereference': {
        target: 'https://servicereference.us-east-1.amazonaws.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/servicereference/, ''),
        secure: true
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: undefined,
      }
    },
    assetsDir: 'assets',
    outDir: 'dist'
  },
  base: './'
})