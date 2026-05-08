import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    proxy: {
      '/pages': {
        target: 'https://www.shipsltd.co.jp',
        changeOrigin: true,
        secure: true
      }
    }
  }
})
