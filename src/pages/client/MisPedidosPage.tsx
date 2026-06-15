import { Link } from 'react-router-dom'
import { useMisPedidos } from '../../hooks/usePedidos'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { ClipboardList, ArrowRight, Calendar, ShoppingBag } from 'lucide-react'
import type { EstadoPedido } from '../../types'

const STATUS_BADGES: Record<EstadoPedido, string> = {
  RECIBIDO: 'bg-gray-100 text-gray-800 border-gray-200',
  PENDIENTE_PESAJE: 'bg-amber-100 text-amber-800 border-amber-200',
  PREPARANDO: 'bg-orange-100 text-orange-800 border-orange-200',
  LISTO_PARA_ENVIO: 'bg-sky-100 text-sky-800 border-sky-200',
  EN_CAMINO: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  ENTREGADO: 'bg-green-100 text-green-800 border-green-200',
  CANCELADO: 'bg-red-100 text-red-800 border-red-200'
}

export const MisPedidosPage = () => {
  const { data: orderPage, isLoading, isError } = useMisPedidos(0)
  const pedidos = orderPage?.content || []

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-grow w-full">
        {/* Title */}
        <div className="mb-10 text-left">
          <h1 className="font-serif font-black text-3xl text-gray-950 leading-tight mb-2">
            Mis Pedidos
          </h1>
          <p className="text-gray-500 text-sm">
            Consulta el estado de tus compras activas y tu historial completo de pedidos.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-2xl h-32 border border-gray-100 animate-pulse"></div>
            ))}
          </div>
        ) : isError ? (
          <div className="bg-red-50 text-red-800 p-6 rounded-lg text-center font-medium">
            Error al cargar el historial de pedidos.
          </div>
        ) : pedidos.length === 0 ? (
          <div className="text-center py-20 bg-cream-50/50 border border-dashed border-gray-200 rounded-3xl p-8 flex flex-col items-center">
            <ClipboardList className="w-14 h-14 text-gray-400 mb-4" />
            <h2 className="font-serif font-bold text-xl text-gray-800 mb-2">No tienes pedidos</h2>
            <p className="text-gray-500 text-sm max-w-sm mb-8 leading-relaxed">
              Aún no has realizado ninguna compra en nuestra tienda. ¡Explora nuestro catálogo y estrena tu saldo cashback!
            </p>
            <Link
              to="/catalogo"
              className="bg-primary hover:bg-primary-700 text-white font-bold px-8 py-3 rounded-lg shadow transition-all"
            >
              Comenzar a Comprar
            </Link>
          </div>
        ) : (
          /* Orders list */
          <div className="space-y-4">
            {pedidos.map((pedido) => {
              const totalItems = pedido.detalles.reduce((sum, d) => sum + d.cantidadSolicitada, 0)
              const formattedDate = new Date(pedido.fechaCreacion).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })

              return (
                <div
                  key={pedido.id}
                  className="bg-white border border-primary-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-serif font-black text-lg text-gray-950">
                        {pedido.codigoPedido}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border uppercase ${STATUS_BADGES[pedido.estadoPedido] || 'bg-gray-100 text-gray-800'}`}>
                        {pedido.estadoPedido.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 font-medium">
                      <span className="flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1" />
                        {formattedDate}
                      </span>
                      <span className="flex items-center">
                        <ShoppingBag className="w-3.5 h-3.5 mr-1" />
                        {totalItems} {totalItems === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <span className="text-xs text-gray-500 block font-medium">Total:</span>
                      <span className="font-serif font-black text-xl text-primary-950">
                        ${(pedido.totalReal || pedido.totalEstimado).toFixed(2)}
                      </span>
                    </div>

                    <Link
                      to={`/mis-pedidos/${pedido.id}`}
                      className="inline-flex items-center justify-center bg-cream-50 hover:bg-cream-100 border border-primary-100 text-primary font-bold text-xs py-2.5 px-4 rounded-lg transition-colors group"
                    >
                      <span>Ver Detalles</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5 transform group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>

                </div>
              )
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
