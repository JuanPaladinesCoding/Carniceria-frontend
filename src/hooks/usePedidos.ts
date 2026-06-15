import { useMutation, useQuery } from '@tanstack/react-query'
import api from '../lib/axios'
import { useCartStore } from '../stores/cartStore'
import type { Pedido, PageResponse, CrearPedidoRequest } from '../types'

export const useCrearPedido = () =>
  useMutation<Pedido, any, CrearPedidoRequest>({
    mutationFn: (data: CrearPedidoRequest) => api.post('/api/pedidos', data).then(r => r.data),
    onSuccess: () => {
      useCartStore.getState().vaciarCarrito()
    }
  })

export const useMisPedidos = (page = 0) =>
  useQuery<PageResponse<Pedido>>({
    queryKey: ['mis-pedidos', page],
    queryFn: () => api.get(`/api/pedidos/mis-pedidos?page=${page}`).then(r => r.data)
  })

export const useSeguimiento = (codigo: string) =>
  useQuery<Pedido>({
    queryKey: ['seguimiento', codigo],
    queryFn: () => api.get(`/api/pedidos/seguimiento/${codigo}`).then(r => r.data),
    enabled: !!codigo,
    refetchInterval: 30000 // Refresca cada 30 segundos
  })
