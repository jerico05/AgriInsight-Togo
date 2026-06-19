import fs from 'fs'
import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function backendPort(): string {
  try {
    const portFile = path.resolve(__dirname, '../backend/.dev-port')
    const port = fs.readFileSync(portFile, 'utf8').trim()
    return port || '8000'
  } catch {
    return process.env.BACKEND_PORT || '8000'
  }
}

const apiPort = backendPort()

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: `http://localhost:${apiPort}`,
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/leaflet') || id.includes('react-leaflet')) return 'leaflet';
          if (id.includes('node_modules/recharts')) return 'charts';
        },
      },
    },
  },
})
