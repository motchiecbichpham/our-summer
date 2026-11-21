import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    setupFiles: ['src/test/setup.ts'],
    // Integration tests share one database, so run files one at a time.
    fileParallelism: false,
  },
})
