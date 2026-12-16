import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // three.js (about 170 KB gzipped) lives in its own chunk that only desktop visitors with
  // WebGL download, after the page has loaded. It is expected to be large, so the default
  // 500 KB warning is raised just above it rather than splitting three further.
  build: { chunkSizeWarningLimit: 700 },
})
