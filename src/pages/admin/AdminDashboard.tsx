import { Link } from 'react-router-dom'
import { usePedidosActivosAdmin, useAlertasStockAdmin } from '../../hooks/useAdmin'
import { ShoppingBag, AlertTriangle, TrendingUp, ArrowRight, Eye, RefreshCw, Beef } from 'lucide-react'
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

export const AdminDashboard = () => {
  const { data: pedidosActivos = [], isLoading: loadingPedidos, refetch: refetchPedidos } = usePedidosActivosAdmin()
  const { data: alertasStock = [], isLoading: loadingAlertas, refetch: refetchAlertas } = useAlertasStockAdmin()

  const handleRefresh = () => {
    refetchPedidos()
    refetchAlertas()
  }

  // Calculate stats summaries
  const totalActivos = pedidosActivos.length
  const totalAlertas = alertasStock.length
  const totalHoyEstimado = pedidosActivos.reduce((sum, p) => sum + (p.totalReal || p.totalEstimado), 0)

  return (
    <div className="space-y-6">
      
      {/* Title & Refresh */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif font-black text-2xl text-gray-900">Resumen Diario</h1>
          <p className="text-xs text-gray-500 mt-1">Monitorea el flujo de pedidos y stock crítico en tiempo real.</p>
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center space-x-2 border border-gray-200 hover:bg-white bg-cream-50 text-gray-600 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Actualizar</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Card 1 */}
        <div className="bg-white border border-primary-100/50 rounded-2xl p-5 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary flex items-center justify-center flex-shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block">Pedidos Activos</span>
            <span className="font-serif font-black text-2xl text-gray-900 block mt-0.5">{totalActivos}</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-primary-100/50 rounded-2xl p-5 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block">Alertas de Stock</span>
            <span className="font-serif font-black text-2xl text-gray-900 block mt-0.5">{totalAlertas}</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-primary-100/50 rounded-2xl p-5 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block">Ventas en Cola</span>
            <span className="font-serif font-black text-2xl text-gray-900 block mt-0.5">${totalHoyEstimado.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Active orders list (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-primary-100/50 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-serif font-bold text-lg text-gray-950 flex items-center">
              <ShoppingBag className="w-5 h-5 mr-2 text-primary" />
              Pedidos Activos
            </h2>
            <Link to="/admin/pedidos" className="text-xs font-bold text-primary hover:underline flex items-center">
              Ver todos <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          {loadingPedidos ? (
            <div className="space-y-3">
              {[1, 2].map(n => <div key={n} className="h-14 bg-gray-50 rounded-xl animate-pulse"></div>)}
            </div>
          ) : pedidosActivos.length === 0 ? (
            <p className="text-center py-10 text-gray-500 text-sm">No hay pedidos activos por procesar hoy.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {pedidosActivos.map((pedido) => {
                const totalItems = pedido.detalles.reduce((sum, d) => sum + d.cantidadSolicitada, 0)
                return (
                  <div key={pedido.id} className="py-3.5 flex justify-between items-center text-sm gap-4 first:pt-0 last:pb-0">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2.5">
                        <span className="font-bold text-gray-900">{pedido.codigoPedido}</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase ${STATUS_BADGES[pedido.estadoPedido] || 'bg-gray-100'}`}>
                          {pedido.estadoPedido.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {pedido.nombreCliente} &bull; {totalItems} {totalItems === 1 ? 'item' : 'items'}
                      </p>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <span className="font-bold text-gray-800">${(pedido.totalReal || pedido.totalEstimado).toFixed(2)}</span>
                      </div>
                      <Link
                        to={`/admin/pedidos/${pedido.id}`}
                        className="p-2 border border-gray-100 rounded-lg hover:bg-cream-100 text-gray-500 hover:text-primary transition-all"
                        title="Ver detalle del pedido"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Low stock list (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-primary-100/50 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-serif font-bold text-lg text-gray-950 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-amber-500" />
              Alertas de Stock
            </h2>
            <Link to="/admin/inventario" className="text-xs font-bold text-primary hover:underline flex items-center">
              Reabastecer <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          {loadingAlertas ? (
            <div className="space-y-3">
              {[1, 2].map(n => <div key={n} className="h-14 bg-gray-50 rounded-xl animate-pulse"></div>)}
            </div>
          ) : alertasStock.length === 0 ? (
            <p className="text-center py-10 text-gray-500 text-sm">Todos los productos tienen niveles de stock saludables.</p>
          ) : (
            <div className="space-y-3">
              {alertasStock.map((producto) => (
                <div key={producto.id} className="flex justify-between items-center p-3 bg-red-50/40 border border-red-100/50 rounded-xl text-xs">
                  <div className="space-y-0.5">
                    <h4 className="font-bold text-gray-800 flex items-center">
                      <Beef className="w-3.5 h-3.5 text-primary mr-1 flex-shrink-0" />
                      {producto.nombre}
                    </h4>
                    <span className="text-[10px] text-gray-400 font-semibold font-mono">{producto.sku}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-red-700 font-bold block">
                      {producto.stockActual} {producto.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : producto.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : producto.tipoUnidad.toLowerCase()}
                    </span>
                    <span className="text-[10px] text-gray-400">Min: {producto.stockMinimo}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  )
}
