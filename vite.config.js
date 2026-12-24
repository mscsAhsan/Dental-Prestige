import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Dev: Vite on 5173 proxies API + WebSocket to the Node server on 8787.
// On Vercel the same /api routes are serverless functions (api/*.js).
export default defineConfig({
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900 },
  server: { proxy: {
    '/api': 'http://localhost:8787',
    '/ws': { target: 'ws://localhost:8787', ws: true },
  } },
})
