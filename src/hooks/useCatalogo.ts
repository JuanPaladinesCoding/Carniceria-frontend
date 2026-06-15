import { useQuery } from '@tanstack/react-query'
import api from '../lib/axios'
import type { Categoria, PageResponse, Producto } from '../types'

export const useCategorias = () =>
  useQuery<Categoria[]>({
    queryKey: ['categorias'],
    queryFn: () => api.get('/api/catalogo/categorias').then(r => r.data)
  })

export const useProductos = (page = 0, size = 12) =>
  useQuery<PageResponse<Producto>>({
    queryKey: ['productos', page, size],
    queryFn: () => api.get(`/api/catalogo/productos?page=${page}&size=${size}`).then(r => r.data)
  })

export const useProductosPorCategoria = (categoriaId: number, page = 0) =>
  useQuery<PageResponse<Producto>>({
    queryKey: ['productos', 'categoria', categoriaId, page],
    queryFn: () => api.get(`/api/catalogo/productos/categoria/${categoriaId}?page=${page}`).then(r => r.data),
    enabled: !!categoriaId
  })

export const useBuscarProductos = (termino: string, page = 0) =>
  useQuery<PageResponse<Producto>>({
    queryKey: ['productos', 'buscar', termino, page],
    queryFn: () => api.get(`/api/catalogo/productos/buscar?q=${termino}&page=${page}`).then(r => r.data),
    enabled: termino.length > 2
  })
