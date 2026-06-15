import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'

interface ProtectedRouteProps {
  allowedRoles: ('ROLE_ADMIN' | 'ROLE_CUSTOMER' | 'ROLE_REPARTIDOR')[]
}

export const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const { token, rol } = useAuthStore()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (rol && !allowedRoles.includes(rol)) {
    // Si tiene un rol pero no está permitido, redirigir al home o dashboard respectivo
    if (rol === 'ROLE_ADMIN') return <Navigate to="/admin" replace />
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
