import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node'
  },
  resolve: {
    alias: {
      '@minhatabela/domain': import.meta.dirname + '/../../packages/domain/src'
    }
  }
})
