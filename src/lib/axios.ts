// src/lib/axios.ts
import axios from 'axios'
import { useAuthStore } from '../stores/authStore'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' }
})

// Interceptor de request: adjunta el JWT en cada petición automáticamente.
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor de response: manejo global de sesión expirada.
//
// Solo cerramos sesión ante un 401 (token inválido o expirado). Un 403 NO
// cierra sesión: significa "estás autenticado pero no tienes permiso para
// este recurso" — el token sigue siendo válido, así que mantenemos la sesión
// y dejamos que el componente maneje el error puntual.
//
// Cualquier otro error (403, 404, 500, error de red) se propaga tal cual para
// que el código que hizo la llamada lo maneje y podamos verlo en la consola.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api