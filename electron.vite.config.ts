import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { tokenStyles } from './tooling/token-styles'

export default defineConfig({
  main: {},
  preload: {
    // The sandboxed preload runs as a single CommonJS entry.
    build: { rolldownOptions: { output: { format: 'cjs', entryFileNames: 'index.cjs' } } }
  },
  renderer: {
    plugins: [react(), tokenStyles()],
    build: { assetsInlineLimit: 0 }
  }
})
