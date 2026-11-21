import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3001' } },
  // three.js is its own lazily loaded chunk (~590 kB, ~150 kB gzipped), only on case study pages.
  build: { chunkSizeWarningLimit: 650 },
})
