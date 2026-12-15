import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' permite publicar em qualquer endereço do GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { chunkSizeWarningLimit: 3000 },
})
