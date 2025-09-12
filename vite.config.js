import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    cors: true,
    headers: {
      // More permissive CSP for development (allows HMR)
      'Content-Security-Policy': process.env.NODE_ENV === 'development' 
        ? "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://servicereference.us-east-1.amazonaws.com ws://localhost:* http://localhost:*; img-src 'self' data:; font-src 'self'; object-src 'none';"
        : undefined
    },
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