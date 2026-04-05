import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/renderer/src/__tests__/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/renderer/src/stores/**', 'src/renderer/src/hooks/**'],
    },
  },
})
