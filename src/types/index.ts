// src/types/index.ts

export type TipoUnidad = 'KG' | 'LIBRA' | 'UNIDAD'
export type EstadoPedido = 'RECIBIDO' | 'PENDIENTE_PESAJE' | 'PREPARANDO' | 'LISTO_PARA_ENVIO' | 'EN_CAMINO' | 'ENTREGADO' | 'CANCELADO'
export type MetodoPago = 'TARJETA' | 'EFECTIVO' | 'TRANSFERENCIA' | 'CASHBACK' | 'MIXTO'
export type GrosorCorte = 'FINO' | 'NORMAL' | 'GRUESO' | 'ENTERO'
export type NombreRol = 'ROLE_ADMIN' | 'ROLE_CUSTOMER' | 'ROLE_REPARTIDOR'
export type EstadoPago = 'PENDIENTE' | 'APROBADO' | 'FALLIDO' | 'REEMBOLSADO'

export interface Categoria {
  id: number
  nombre: string
  slug: string
  descripcion?: string
  activo: boolean
}

export interface Producto {
  id: string
  nombre: string
  descripcion?: string
  sku: string
  imagenUrl?: string
  tipoUnidad: TipoUnidad
  precioVenta: number
  stockActual: number
  stockMinimo: number
  activo: boolean
  permiteCorte: boolean   
  categoria: Categoria
}

export interface DetallePedido {
  id: number
  producto: Producto
  cantidadSolicitada: number
  cantidadReal?: number 
  grosorCorte?: GrosorCorte
  precioUnitarioMomentoCompra: number
  subtotal: number
}

export interface Pedido {
  id: string
  codigoPedido: string
  nombreCliente: string
  telefonoCliente: string
  direccionEntrega?: string
  estadoPedido: EstadoPedido
  metodoPago?: MetodoPago
  totalEstimado: number
  totalReal?: number
  costoEnvio: number
  cashbackUtilizado: number
  cashbackGenerado?: number
  fechaCreacion: string
  detalles: DetallePedido[]
}

export interface PageResponse<T> {
  content: T[]
  totalPages: number
  totalElements: number
  number: number
  size: number
}

export interface ApiError {
  timestamp: string
  status: number
  error: string
  mensaje: string
  campos?: Record<string, string>
}

export interface CrearPedidoRequest {
  nombreCliente: string
  telefonoCliente: string
  direccionEntrega?: string
  zonaEnvioId?: number
  bloqueHorario?: string
  metodoPago: MetodoPago
  cashbackAUtilizar: number
  items: {
    productoId: string
    cantidad: number
    grosorCorte: GrosorCorte
  }[]
}