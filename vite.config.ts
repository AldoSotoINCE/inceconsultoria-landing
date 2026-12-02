import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Multi-página: la landing y cada página legal salen como HTML propio,
// así /avisodeprivacidad/ funciona en cualquier hosting estático.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        privacidad: resolve(import.meta.dirname, 'avisodeprivacidad/index.html'),
        cookies: resolve(import.meta.dirname, 'politicadecookies/index.html'),
      },
    },
  },
})
