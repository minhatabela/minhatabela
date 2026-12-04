import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    vue(),
    ui({
      ui: {
        colors: {
          primary: 'lime',
          neutral: 'zinc'
        }
      }
    })
  ],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
      '@minhatabela/domain': resolve(import.meta.dirname, '../../packages/domain/src')
    }
  }
})
