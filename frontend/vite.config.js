import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',  // Escuchar en todas las interfaces (requerido en Railway)
    port: 80,          // Puerto en Railway
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      'maintenance-production-512e.up.railway.app',
      '*.railway.app',  // Wildcard para cualquier subdominio de Railway
    ],
    hmr: {
      host: 'maintenance-production-512e.up.railway.app',
      port: 443,
      protocol: 'wss',
    }
  }
})
