import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { tokenStyles } from './token-styles'

// Serves the renderer in a browser so a module can be checked by itself, for
// example at /viewer/dev.html. The Electron build never includes these pages.
export default defineConfig({
  root: 'src/renderer',
  plugins: [react(), tokenStyles()],
  server: { strictPort: true }
})
