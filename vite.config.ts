import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@liquid-glass/glass.css':
        '/cursor/stores/bc-b6edb316-aa09-49f1-ace3-4625775d22e8/internal/vendor/liquid-glass-js/glass.css',
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    fs: {
      allow: [
        '/agent/repos/WL.com',
        '/cursor/stores/bc-b6edb316-aa09-49f1-ace3-4625775d22e8/internal/vendor/liquid-glass-js',
      ],
    },
  },
  preview: { host: '0.0.0.0', port: 4173 },
})
