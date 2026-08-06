import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Configuración de Vite para desarrollo local y producción en Railway.
 *
 * Proxy: en desarrollo, todas las peticiones /api/* son redirigidas al backend
 * en localhost:3001. Esto permite usar URLs relativas en el cliente (/api/...)
 * sin importar desde qué dispositivo se acceda (computadora, iPhone, Android).
 *
 * En producción (Railway), el backend y el frontend se sirven juntos o el
 * backend actúa como servidor estático; las rutas /api/* resuelven al mismo host.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',  // Escuchar en todas las interfaces (LAN y Railway)
    port: 5173,
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      'mantenimientos.local',
      'maintenance-production-512e.up.railway.app',
      '.railway.app',  // Wildcard para subdominios de Railway
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
