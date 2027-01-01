import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3001' } },
  // Only the palette test reads CSS; other imports stay empty in tests.
  test: { css: { include: [/tokens/] } },
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      // The app, and the renderer-only 3D bench the mobile app shows in a WebView (src/embed/labBenchEmbed.ts).
      input: {
        index: fileURLToPath(new URL('./index.html', import.meta.url)),
        embed: fileURLToPath(new URL('./embed.html', import.meta.url)),
      },
    },
  },
})
