import axios from "axios";

/**
 * Cliente HTTP de la aplicación.
 *
 * En desarrollo: Vite proxea /api → http://localhost:3001
 * En producción (Railway): el frontend y el backend comparten el mismo
 * servidor/dominio, por lo que se usan rutas relativas (/api/...).
 *
 * NO usar baseURL absoluta como "http://localhost:3001" porque:
 * - En iPhone/móvil, localhost apunta al propio teléfono (no al servidor).
 * - En producción, el hostname cambia y la URL quedaría incorrecta.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
});

// Reenviar el token JWT almacenado en cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Manejo global de errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      // Solo redirigir si no estamos ya en /login
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
