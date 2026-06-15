import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePedidosAdmin } from '../../hooks/useAdmin'
import { ClipboardList, ArrowRight, Calendar, User, ChevronLeft, ChevronRight } from 'lucide-react'
import type { EstadoPedido } from '../../types'

const ESTADOS_SELECCION: (EstadoPedido | 'TODOS')[] = [
  'TODOS',
  'RECIBIDO',
  'PENDIENTE_PESAJE',
  'PREPARANDO',
  'LISTO_PARA_ENVIO',
  'EN_CAMINO',
  'ENTREGADO',
  'CANCELADO'
]

const STATUS_BADGES: Record<EstadoPedido, string> = {
  RECIBIDO: 'bg-gray-100 text-gray-800 border-gray-300',
  PENDIENTE_PESAJE: 'bg-amber-100 text-amber-800 border-amber-300',
  PREPARANDO: 'bg-orange-100 text-orange-800 border-orange-300',
  LISTO_PARA_ENVIO: 'bg-sky-100 text-sky-800 border-sky-300',
  EN_CAMINO: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  ENTREGADO: 'bg-green-100 text-green-800 border-green-300',
  CANCELADO: 'bg-red-100 text-red-800 border-red-300'
}

export const AdminPedidos = () => {
  const [selectedEstado, setSelectedEstado] = useState<EstadoPedido | 'TODOS'>('TODOS')
  const [currentPage, setCurrentPage] = useState(0)

  const estadoQueryParam = selectedEstado === 'TODOS' ? undefined : selectedEstado
  const { data: pedidosPage, isLoading, isError } = usePedidosAdmin(estadoQueryParam, currentPage)

  const handleEstadoFilterChange = (est: EstadoPedido | 'TODOS') => {
    setSelectedEstado(est)
    setCurrentPage(0)
  }

  const totalPages = pedidosPage?.totalPages || 1
  const pedidos = pedidosPage?.content || []

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="font-admin font-black text-2xl text-gray-900">Gestión de Pedidos</h1>
        <p className="text-xs text-gray-500 mt-1">
          Revisa y procesa pedidos, confirma pesajes en balanza y actualiza estados de despacho.
        </p>
      </div>

      {/* State Filter Tabs */}
      <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-none border-b border-gray-200">
        {ESTADOS_SELECCION.map((est) => (
          <button
            key={est}
            onClick={() => handleEstadoFilterChange(est)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border flex-shrink-0 ${
              selectedEstado === est
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-cream-100/50'
            }`}
          >
            {est === 'TODOS' ? 'Todos' : est.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Loading, Error and list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-16 bg-white border border-gray-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-red-50 text-red-800 p-6 rounded-lg text-center font-medium">
          Ocurrió un error consultando los pedidos.
        </div>
      ) : pedidos.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-200 rounded-3xl p-8 flex flex-col items-center">
          <ClipboardList className="w-14 h-14 text-gray-400 mb-4" />
          <h2 className="font-admin font-bold text-xl text-gray-800 mb-2">No hay pedidos</h2>
          <p className="text-gray-500 text-sm max-w-sm">
            No encontramos ningún pedido registrado {selectedEstado !== 'TODOS' ? `con estado "${selectedEstado.replace('_', ' ')}"` : ''}.
          </p>
        </div>
      ) : (
        <>
          {/* List of orders */}
          <div className="space-y-3">
            {pedidos.map((pedido) => {
              const formattedDate = new Date(pedido.fechaCreacion).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })

              return (
                <div
                  key={pedido.id}
                  className="bg-white border border-primary-100/40 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-gray-900 text-base">{pedido.codigoPedido}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase ${STATUS_BADGES[pedido.estadoPedido] || 'bg-gray-100 text-gray-800'}`}>
                        {pedido.estadoPedido.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 font-semibold">
                      <span className="flex items-center">
                        <User className="w-3.5 h-3.5 mr-1" />
                        {pedido.nombreCliente}
                      </span>
                      <span className="flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1" />
                        {formattedDate}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] text-gray-400 font-bold block uppercase">Monto Total:</span>
                      <span className="font-admin font-black text-lg text-primary-950">
                        ${(pedido.totalReal || pedido.totalEstimado).toFixed(2)}
                      </span>
                    </div>

                    <Link
                      to={`/admin/pedidos/${pedido.id}`}
                      className="inline-flex items-center justify-center bg-cream-50 hover:bg-cream-100 border border-primary-200 text-primary font-bold text-xs py-2.5 px-4.5 rounded-xl transition-all group shadow-sm"
                    >
                      <span>Gestionar</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5 transform group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>

                </div>
              )
            })}
          </div>

          {/* Pagination controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-8">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
                disabled={currentPage === 0}
                className="p-2 border border-gray-200 rounded-lg bg-white disabled:opacity-40 disabled:hover:bg-white hover:bg-cream-50"
              >
                <ChevronLeft className="w-4 h-4 text-gray-700" />
              </button>
              <span className="text-xs font-bold text-gray-600 px-4">
                Página {currentPage + 1} de {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))}
                disabled={currentPage === totalPages - 1}
                className="p-2 border border-gray-200 rounded-lg bg-white disabled:opacity-40 disabled:hover:bg-white hover:bg-cream-50"
              >
                <ChevronRight className="w-4 h-4 text-gray-700" />
              </button>
            </div>
          )}
        </>
      )}

    </div>
  )
}
