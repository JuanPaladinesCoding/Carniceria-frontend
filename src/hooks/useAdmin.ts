import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import type { Pedido, PageResponse, Producto, Categoria } from '../types'

export const usePedidosAdmin = (estado?: string, page = 0) =>
  useQuery<PageResponse<Pedido>>({
    queryKey: ['admin', 'pedidos', estado, page],
    queryFn: () => api.get(`/api/admin/pedidos?${estado ? `estado=${estado}&` : ''}page=${page}`).then(r => r.data)
  })

export const useAvanzarEstado = () => {
  const queryClient = useQueryClient()
  return useMutation<Pedido, any, { id: string; nuevoEstado: string }>({
    mutationFn: ({ id, nuevoEstado }) =>
      api.patch(`/api/pedidos/${id}/estado`, { nuevoEstado }).then(r => r.data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'pedidos'] })
      queryClient.invalidateQueries({ queryKey: ['seguimiento', variables.id] })
    }
  })
}

export const useConfirmarPesaje = () => {
  const queryClient = useQueryClient()
  return useMutation<Pedido, any, { id: string; pesajes: { detalleId: number; cantidadReal: number }[] }>({
    mutationFn: ({ id, pesajes }) =>
      api.post(`/api/pedidos/${id}/pesaje`, pesajes).then(r => r.data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'pedidos'] })
      queryClient.invalidateQueries({ queryKey: ['seguimiento', variables.id] })
    }
  })
}

export const useVentasDashboard = (inicio: string, fin: string) =>
  useQuery<any[]>({
    queryKey: ['admin', 'ventas', inicio, fin],
    queryFn: () => api.get(`/api/admin/dashboard/ventas?inicio=${inicio}&fin=${fin}`).then(r => r.data),
    enabled: !!inicio && !!fin
  })

export const useVentasTotalesAdmin = (inicio: string, fin: string) =>
  useQuery<any>({
    queryKey: ['admin', 'ventas', 'totales', inicio, fin],
    queryFn: () => api.get(`/api/admin/dashboard/ventas/totales?inicio=${inicio}&fin=${fin}`).then(r => r.data),
    enabled: !!inicio && !!fin
  })

export const usePedidosActivosAdmin = () =>
  useQuery<Pedido[]>({
    queryKey: ['admin', 'pedidos-activos'],
    queryFn: () => api.get('/api/admin/dashboard/pedidos-activos').then(r => r.data)
  })

export const useAlertasStockAdmin = () =>
  useQuery<Producto[]>({
    queryKey: ['admin', 'alertas-stock'],
    queryFn: () => api.get('/api/admin/dashboard/alertas-stock').then(r => r.data)
  })

export const useProductosAdmin = (q = '', page = 0) =>
  useQuery<PageResponse<Producto>>({
    queryKey: ['admin', 'productos', q, page],
    queryFn: () => api.get(`/api/admin/productos?q=${q}&page=${page}`).then(r => r.data)
  })

export const useCrearProductoAdmin = () => {
  const queryClient = useQueryClient()
  return useMutation<Producto, any, any>({
    mutationFn: (data) => api.post('/api/admin/productos', data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'productos'] })
      queryClient.invalidateQueries({ queryKey: ['productos'] })
    }
  })
}

export const useActualizarProductoAdmin = () => {
  const queryClient = useQueryClient()
  return useMutation<Producto, any, { id: string; data: any }>({
    mutationFn: ({ id, data }) => api.put(`/api/admin/productos/${id}`, data).then(r => r.data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'productos'] })
      queryClient.invalidateQueries({ queryKey: ['productos'] })
      queryClient.invalidateQueries({ queryKey: ['productos', variables.id] })
    }
  })
}

export const useDesactivarProductoAdmin = () => {
  const queryClient = useQueryClient()
  return useMutation<void, any, string>({
    mutationFn: (id) => api.delete(`/api/admin/productos/${id}`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'productos'] })
      queryClient.invalidateQueries({ queryKey: ['productos'] })
    }
  })
}

export const useCategoriasAdmin = () =>
  useQuery<Categoria[]>({
    queryKey: ['admin', 'categorias'],
    queryFn: () => api.get('/api/admin/categorias').then(r => r.data)
  })

export const useCrearCategoriaAdmin = () => {
  const queryClient = useQueryClient()
  return useMutation<Categoria, any, any>({
    mutationFn: (data) => api.post('/api/admin/categorias', data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categorias'] })
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
    }
  })
}
export const useActualizarCategoriaAdmin = () => {
  const queryClient = useQueryClient()
  return useMutation<Categoria, any, { id: number; data: { nombre: string; descripcion: string } }>({
    mutationFn: ({ id, data }) => api.put(`/api/admin/categorias/${id}`, data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categorias'] })
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
    }
  })
}

export const useEliminarCategoriaAdmin = () => {
  const queryClient = useQueryClient()
  return useMutation<void, any, number>({
    mutationFn: (id) => api.delete(`/api/admin/categorias/${id}`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categorias'] })
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
    }
  })
}

export const useRegistrarMermaAdmin = () => {
  const queryClient = useQueryClient()
  return useMutation<any, any, { productoId: string; cantidad: number; motivo: string }>({
    mutationFn: ({ productoId, cantidad, motivo }) =>
      api.post(`/api/admin/inventario/${productoId}/merma`, { cantidad, motivo }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'productos'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'alertas-stock'] })
    }
  })
}

export const useAjustarStockAdmin = () => {
  const queryClient = useQueryClient()
  return useMutation<Producto, any, { productoId: string; nuevoStock: number; motivo: string }>({
    mutationFn: ({ productoId, nuevoStock, motivo }) =>
      api.patch(`/api/admin/inventario/${productoId}/ajuste`, { nuevoStock, motivo }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'productos'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'alertas-stock'] })
    }
  })
}

export const useClientesAdmin = (busqueda = '', page = 0) =>
  useQuery<PageResponse<any>>({
    queryKey: ['admin', 'clientes', busqueda, page],
    queryFn: () => api.get(`/api/admin/usuarios?busqueda=${busqueda}&page=${page}`).then(r => r.data)
  })
