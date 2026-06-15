import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useCartStore } from './cartStore'

interface AuthState {
  token: string | null
  rol: 'ROLE_ADMIN' | 'ROLE_CUSTOMER' | 'ROLE_REPARTIDOR' | null
  login: (token: string, rol: 'ROLE_ADMIN' | 'ROLE_CUSTOMER' | 'ROLE_REPARTIDOR') => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      rol: null,
      login: (token, rol) => {
        // Al iniciar sesión también se vacía el carrito: el carrito que pudiera
        // haber quedado de un usuario anterior (o de navegación anónima) no debe
        // arrastrarse a la nueva sesión.
        useCartStore.getState().vaciarCarrito()
        set({ token, rol })
      },
      logout: () => {
        // Al cerrar sesión se vacía el carrito para que no quede accesible
        // a quien use el navegador después (otra cuenta u otra persona).
        useCartStore.getState().vaciarCarrito()
        set({ token: null, rol: null })
      }
    }),
    { name: 'auth-storage' }
  )
)