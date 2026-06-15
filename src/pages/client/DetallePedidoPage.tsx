import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/axios'
import type { Pedido } from '../../types'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { ArrowLeft, Clock, MapPin, CreditCard, ShoppingBag, Eye } from 'lucide-react'

const STATUS_BADGES: Record<string, string> = {
  RECIBIDO: 'bg-gray-100 text-gray-800 border-gray-200',
  PENDIENTE_PESAJE: 'bg-amber-100 text-amber-800 border-amber-200',
  PREPARANDO: 'bg-orange-100 text-orange-800 border-orange-200',
  LISTO_PARA_ENVIO: 'bg-sky-100 text-sky-800 border-sky-200',
  EN_CAMINO: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  ENTREGADO: 'bg-green-100 text-green-800 border-green-200',
  CANCELADO: 'bg-red-100 text-red-800 border-red-200'
}

export const DetallePedidoPage = () => {
  const { id } = useParams<{ id: string }>()

  const { data: pedido, isLoading, isError } = useQuery<Pedido>({
    queryKey: ['mis-pedidos', id],
    queryFn: () => api.get(`/api/pedidos/${id}`).then(r => r.data),
    enabled: !!id
  })

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <div className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        </div>
        <Footer />
      </div>
    )
  }

  if (isError || !pedido) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <div className="flex-grow flex flex-col items-center justify-center p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Pedido no encontrado</h2>
          <Link to="/mis-pedidos" className="text-primary hover:underline flex items-center">
            <ArrowLeft className="w-4 h-4 mr-2" /> Volver a mis pedidos
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  const formattedDate = new Date(pedido.fechaCreacion).toLocaleString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-grow w-full">
        {/* Back Navigation */}
        <Link to="/mis-pedidos" className="inline-flex items-center text-sm font-semibold text-gray-600 hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a mis pedidos
        </Link>

        {/* Heading */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-6 mb-8">
          <div>
            <h1 className="font-serif font-black text-2xl text-gray-950">
              Detalle del Pedido {pedido.codigoPedido}
            </h1>
            <p className="text-xs text-gray-500 mt-1 flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1" />
              Realizado el {formattedDate}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <span className={`px-3 py-1 rounded text-xs font-bold border uppercase ${STATUS_BADGES[pedido.estadoPedido] || 'bg-gray-100 text-gray-800'}`}>
              {pedido.estadoPedido.replace('_', ' ')}
            </span>
            <Link
              to={`/seguimiento/${pedido.codigoPedido}`}
              className="inline-flex items-center justify-center bg-primary hover:bg-primary-700 text-white font-bold text-xs py-2 px-3 rounded-lg shadow-sm transition-colors"
            >
              <Eye className="w-3.5 h-3.5 mr-1.5" />
              Seguimiento en Vivo
            </Link>
          </div>
        </div>

        {/* Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Entrega */}
          <div className="bg-cream-50/50 border border-primary-100 rounded-2xl p-6">
            <h3 className="font-serif font-bold text-base text-gray-950 mb-3.5 flex items-center">
              <MapPin className="w-4 h-4 mr-2 text-primary" />
              Dirección de Despacho
            </h3>
            <p className="text-sm text-gray-700 font-medium">
              {pedido.nombreCliente}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Teléfono: {pedido.telefonoCliente}
            </p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              Dirección: {pedido.direccionEntrega || 'Retiro en Tienda'}
            </p>
          </div>

          {/* Pago */}
          <div className="bg-cream-50/50 border border-primary-100 rounded-2xl p-6">
            <h3 className="font-serif font-bold text-base text-gray-950 mb-3.5 flex items-center">
              <CreditCard className="w-4 h-4 mr-2 text-primary" />
              Método de Pago
            </h3>
            <p className="text-sm font-bold text-primary-950 uppercase">
              {pedido.metodoPago || 'TARJETA'}
            </p>
            {pedido.cashbackUtilizado > 0 && (
              <p className="text-xs text-green-700 mt-1 font-medium">
                Cashback aplicado: -${pedido.cashbackUtilizado.toFixed(2)}
              </p>
            )}
            {pedido.estadoPedido === 'ENTREGADO' && pedido.cashbackGenerado && (
              <p className="text-xs text-green-800 mt-1 bg-green-50 px-2 py-1 rounded inline-block font-semibold">
                🎉 Has ganado +${pedido.cashbackGenerado.toFixed(2)} de cashback por este pedido
              </p>
            )}
          </div>
        </div>

        {/* Products Table Card */}
        <div className="bg-white border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-sm">
          <h2 className="font-serif font-bold text-lg text-gray-950 mb-6 flex items-center">
            <ShoppingBag className="w-5 h-5 mr-2 text-primary" />
            Detalle de Productos
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gray-100 text-xs font-bold uppercase tracking-wider text-gray-500">
                  <th className="pb-3">Producto</th>
                  <th className="pb-3 text-center">Corte</th>
                  <th className="pb-3 text-center">Solicitado</th>
                  <th className="pb-3 text-center">Real Pesado</th>
                  <th className="pb-3 text-right">Precio</th>
                  <th className="pb-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pedido.detalles.map((det) => (
                  <tr key={det.id} className="align-middle">
                    <td className="py-4 font-bold text-gray-800">{det.producto.nombre}</td>
                    <td className="py-4 text-center">
                      {det.grosorCorte && det.producto.tipoUnidad !== 'UNIDAD' ? (
                        <span className="bg-cream-100 text-primary-900 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                          {det.grosorCorte.toLowerCase()}
                        </span>
                      ) : (
                        <span className="text-gray-400">&mdash;</span>
                      )}
                    </td>
                    <td className="py-4 text-center">
                      {det.cantidadSolicitada} {det.producto.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : det.producto.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : det.producto.tipoUnidad.toLowerCase()}
                    </td>
                    <td className="py-4 text-center font-semibold">
                      {det.cantidadReal !== undefined ? (
                        <span className="text-primary-900 font-bold">
                          {det.cantidadReal} {det.producto.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : det.producto.tipoUnidad.toLowerCase()}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic text-xs">Pendiente de balanza</span>
                      )}
                    </td>
                    <td className="py-4 text-right">${det.precioUnitarioMomentoCompra.toFixed(2)}</td>
                    <td className="py-4 text-right font-serif font-bold">${det.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="space-y-3.5 text-sm border-t border-gray-100 pt-6 max-w-xs ml-auto mt-6">
            <div className="flex justify-between text-gray-600">
              <span>Costo Envío:</span>
              <span className="font-semibold text-gray-800">${pedido.costoEnvio.toFixed(2)}</span>
            </div>
            {pedido.cashbackUtilizado > 0 && (
              <div className="flex justify-between text-green-700 font-medium">
                <span>Cashback Utilizado:</span>
                <span>-${pedido.cashbackUtilizado.toFixed(2)}</span>
              </div>
            )}
            
            {pedido.totalReal !== undefined ? (
              <>
                <div className="flex justify-between text-gray-600 text-xs line-through">
                  <span>Total Estimado:</span>
                  <span>${pedido.totalEstimado.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-gray-200">
                  <span className="font-serif font-black text-gray-900 text-base">Total Real Final:</span>
                  <span className="font-serif font-black text-2xl text-primary-900">${pedido.totalReal.toFixed(2)}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-gray-200">
                <span className="font-serif font-black text-gray-900 text-base">Total Estimado:</span>
                <span className="font-serif font-black text-2xl text-primary-950">${pedido.totalEstimado.toFixed(2)}</span>
              </div>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
