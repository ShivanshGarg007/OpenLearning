import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Route-level lazy-loading (see App.tsx) now does the real chunk-splitting work —
    // letting Rollup group vendor deps automatically avoids the circular-chunk issue
    // the old manual react/ui buckets caused once pages became separate async chunks.
    chunkSizeWarningLimit: 600,
  },
})
