import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  productoId: string
  nombre: string
  precioVenta: number
  cantidad: number
  tipoUnidad: 'KG' | 'LIBRA' | 'UNIDAD'
  grosorCorte: 'FINO' | 'NORMAL' | 'GRUESO' | 'ENTERO'
  imagenUrl?: string
}

interface CartState {
  items: CartItem[]
  agregarItem: (item: CartItem) => void
  quitarItem: (productoId: string) => void
  actualizarCantidad: (productoId: string, cantidad: number) => void
  vaciarCarrito: () => void
  total: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      agregarItem: (item) => set((state) => {
        const existingIndex = state.items.findIndex((i) => i.productoId === item.productoId)
        if (existingIndex > -1) {
          const newItems = [...state.items]
          newItems[existingIndex].cantidad = Number((newItems[existingIndex].cantidad + item.cantidad).toFixed(3))
          newItems[existingIndex].grosorCorte = item.grosorCorte
          return { items: newItems }
        }
        return { items: [...state.items, item] }
      }),
      quitarItem: (productoId) => set((state) => ({
        items: state.items.filter((i) => i.productoId !== productoId)
      })),
      actualizarCantidad: (productoId, cantidad) => set((state) => ({
        items: state.items.map((i) =>
          i.productoId === productoId ? { ...i, cantidad: Number(cantidad.toFixed(3)) } : i
        ).filter(i => i.cantidad > 0)
      })),
      vaciarCarrito: () => set({ items: [] }),
      total: () => {
        return get().items.reduce((sum, item) => sum + (item.precioVenta * item.cantidad), 0)
      }
    }),
    { name: 'cart-storage' }
  )
)
