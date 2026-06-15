import { useParams, Link } from 'react-router-dom'
import { useSeguimiento } from '../../hooks/usePedidos'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { ClipboardCheck, Scale, Flame, Box, Truck, CheckCircle2, XCircle, ShoppingBag, ArrowLeft, RefreshCw, MessageSquare } from 'lucide-react'
import type { EstadoPedido } from '../../types'

// Número de WhatsApp de la carnicería (formato internacional sin signos)
const WHATSAPP_CARNICERIA = '593981799606'

const STATUS_STEPS: { estado: EstadoPedido; label: string; desc: string; icon: any }[] = [
  { estado: 'RECIBIDO', label: 'Recibido', desc: 'Tu pedido ha ingresado a nuestra cola de atención', icon: ClipboardCheck },
  { estado: 'PENDIENTE_PESAJE', label: 'Pendiente de Pesaje', desc: 'Estamos cortando y pesando tus piezas en balanza', icon: Scale },
  { estado: 'PREPARANDO', label: 'Preparando', desc: 'Tu pedido se está empacando y preparando para despacho', icon: Flame },
  { estado: 'LISTO_PARA_ENVIO', label: 'Listo para Envío', desc: 'El repartidor está recogiendo tu paquete refrigerado', icon: Box },
  { estado: 'EN_CAMINO', label: 'En Camino', desc: 'El repartidor va rumbo a tu dirección de entrega', icon: Truck },
  { estado: 'ENTREGADO', label: 'Entregado', desc: '¡Pedido entregado con éxito! Que disfrutes tu compra', icon: CheckCircle2 }
]

const STATUS_COLORS: Record<EstadoPedido, { bg: string; text: string; border: string }> = {
  RECIBIDO: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' },
  PENDIENTE_PESAJE: { bg: 'bg-amber-100/50', text: 'text-amber-800', border: 'border-amber-400' },
  PREPARANDO: { bg: 'bg-orange-100/50', text: 'text-orange-800', border: 'border-orange-400' },
  LISTO_PARA_ENVIO: { bg: 'bg-sky-100/50', text: 'text-sky-800', border: 'border-sky-400' },
  EN_CAMINO: { bg: 'bg-indigo-100/50', text: 'text-indigo-800', border: 'border-indigo-400' },
  ENTREGADO: { bg: 'bg-green-100/50', text: 'text-green-800', border: 'border-green-400' },
  CANCELADO: { bg: 'bg-red-100/50', text: 'text-red-800', border: 'border-red-400' }
}

// Abrevia la unidad para mostrarla junto a la cantidad.
const abreviarUnidad = (tipoUnidad?: string): string => {
  const u = (tipoUnidad || '').toLowerCase()
  if (u === 'libra') return 'lb'
  if (u === 'unidad') return 'u'
  if (u === 'kg') return 'kg'
  return u
}

export const SeguimientoPage = () => {
  const { codigo } = useParams<{ codigo: string }>()
  const { data: pedido, isLoading, isError, refetch, isRefetching } = useSeguimiento(codigo || '')

  // Método de pago elegido en el checkout (guardado al confirmar)
  const metodoPago = sessionStorage.getItem('ultimo_metodo_pago')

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
          <h2 className="text-xl font-bold text-gray-800 mb-2">Código de seguimiento no válido</h2>
          <p className="text-gray-500 mb-6 text-sm">No encontramos ningún pedido registrado bajo el código "{codigo}".</p>
          <Link to="/" className="text-primary hover:underline flex items-center font-bold">
            <ArrowLeft className="w-4 h-4 mr-2" /> Ir al Inicio
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  const currentStatus = pedido.estadoPedido
  const colors = STATUS_COLORS[currentStatus] || STATUS_COLORS.RECIBIDO
  const activeIndex = STATUS_STEPS.findIndex(s => s.estado === currentStatus)
  const isCancelled = currentStatus === 'CANCELADO'

  // Construye el mensaje de WhatsApp pre-armado según el método de pago
  const construirMensajeWhatsApp = (): string => {
    const totalAPagar = pedido.totalReal !== undefined && pedido.totalReal !== null
      ? pedido.totalReal
      : pedido.totalEstimado
    const lineasItems = pedido.detalles
      .map((d) => `- ${d.cantidadSolicitada} x ${d.productoNombre}`)
      .join('\n')

    let encabezado = ''
    if (metodoPago === 'TRANSFERENCIA') {
      encabezado = `Hola Carnicería Sánchez, acabo de hacer una transferencia por mi pedido ${pedido.codigoPedido}. Adjunto el comprobante.`
    } else if (metodoPago === 'EFECTIVO') {
      encabezado = `Hola Carnicería Sánchez, quiero coordinar la entrega de mi pedido ${pedido.codigoPedido} (pago en efectivo).`
    } else {
      encabezado = `Hola Carnicería Sánchez, consulto por mi pedido ${pedido.codigoPedido}.`
    }

    const cuerpo =
      `\n\nCliente: ${pedido.nombreCliente}` +
      `\nTeléfono: ${pedido.telefonoCliente}` +
      `\nDirección: ${pedido.direccionEntrega || 'Retiro en local'}` +
      `\n\nProductos:\n${lineasItems}` +
      `\n\nTotal: $${totalAPagar.toFixed(2)}`

    return encodeURIComponent(encabezado + cuerpo)
  }

  const urlWhatsApp = `https://wa.me/${WHATSAPP_CARNICERIA}?text=${construirMensajeWhatsApp()}`

  // Texto del botón según el método
  const textoBotonWhatsApp =
    metodoPago === 'TRANSFERENCIA'
      ? 'Enviar comprobante por WhatsApp'
      : metodoPago === 'EFECTIVO'
      ? 'Coordinar entrega por WhatsApp'
      : 'Contactar por WhatsApp'

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-grow w-full">

        {/* Confirmación + acción WhatsApp (solo si no está cancelado) */}
        {!isCancelled && (
          <div className="bg-green-50 border border-green-200 rounded-3xl p-6 sm:p-8 shadow-sm mb-8">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="w-10 h-10 text-green-600 flex-shrink-0" />
              <div className="flex-grow">
                <h2 className="font-serif font-black text-xl text-green-900">¡Pedido confirmado!</h2>
                <p className="text-sm text-green-800/80 mt-1">
                  {metodoPago === 'TRANSFERENCIA'
                    ? 'Para completar tu compra, realiza la transferencia y envíanos el comprobante por WhatsApp.'
                    : metodoPago === 'EFECTIVO'
                    ? 'Tu pedido fue registrado. Coordina la entrega y el pago en efectivo por WhatsApp.'
                    : 'Tu pedido fue registrado correctamente.'}
                </p>

                {/* Datos bancarios recordatorio si fue transferencia */}
                {metodoPago === 'TRANSFERENCIA' && (
                  <div className="mt-4 bg-white border border-sky-200/60 rounded-xl p-4 text-sm text-gray-700 space-y-0.5">
                    <p className="text-xs font-bold text-sky-900 uppercase tracking-wider mb-1">Datos de la cuenta</p>
                    <p><span className="font-semibold">Banco:</span> Pichincha — Ahorros</p>
                    <p><span className="font-semibold">N° Cuenta:</span> 2210932109</p>
                    <p><span className="font-semibold">Titular:</span> Daniel Sánchez · CI 0707280319</p>
                  </div>
                )}

                <a
                  href={urlWhatsApp}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold text-sm px-5 py-3 rounded-xl shadow transition-colors"
                >
                  <MessageSquare className="w-4 h-4 fill-current" />
                  {textoBotonWhatsApp}
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Tarjeta resumen del pedido */}
        <div className="bg-white border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-6 mb-6">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">Código de Pedido</span>
              <h1 className="font-serif font-black text-2xl text-gray-950 mt-1">{pedido.codigoPedido}</h1>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`px-4 py-2 rounded-lg border text-sm font-bold uppercase tracking-wider ${colors.bg} ${colors.text} ${colors.border}`}>
                {currentStatus.replace('_', ' ')}
              </span>
              <button
                onClick={() => refetch()}
                disabled={isRefetching}
                className="p-2 border border-gray-200 rounded-lg hover:bg-cream-100 transition-colors text-gray-500 hover:text-primary disabled:opacity-40"
                title="Actualizar estado"
              >
                <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-sm">
            <div>
              <span className="text-gray-500 font-semibold block mb-1">Cliente:</span>
              <span className="font-bold text-gray-800">{pedido.nombreCliente}</span>
            </div>
            <div>
              <span className="text-gray-500 font-semibold block mb-1">Teléfono:</span>
              <span className="font-bold text-gray-800">{pedido.telefonoCliente}</span>
            </div>
            <div>
              <span className="text-gray-500 font-semibold block mb-1">Dirección de Entrega:</span>
              <span className="font-bold text-gray-800">{pedido.direccionEntrega || 'Retiro en local'}</span>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-sm mb-8">
          <h2 className="font-serif font-bold text-lg text-gray-950 mb-8">Estado del Despacho</h2>

          {isCancelled ? (
            <div className="flex items-start p-5 bg-red-50 border border-red-200 rounded-2xl">
              <XCircle className="w-8 h-8 text-red-600 mr-4 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-red-800 text-base">Pedido Cancelado</h3>
                <p className="text-red-700/80 text-sm mt-0.5">Este pedido ha sido cancelado. Ponte en contacto con nuestro equipo si necesitas soporte.</p>
              </div>
            </div>
          ) : (
            <div className="relative pl-8 sm:pl-0 sm:grid sm:grid-cols-6 gap-2">
              {STATUS_STEPS.map((step, idx) => {
                const IconComponent = step.icon
                const isCompleted = idx < activeIndex
                const isActive = idx === activeIndex
                return (
                  <div key={step.estado} className="relative flex sm:flex-col items-start sm:items-center text-left sm:text-center pb-8 sm:pb-0 group">
                    {idx < STATUS_STEPS.length - 1 && (
                      <>
                        <div className={`absolute left-[-18px] top-10 bottom-0 w-0.5 sm:hidden ${idx < activeIndex ? 'bg-primary' : 'bg-gray-200'}`} />
                        <div className={`absolute top-5 left-[calc(50%+20px)] w-[calc(100%-40px)] h-0.5 hidden sm:block ${idx < activeIndex ? 'bg-primary' : 'bg-gray-200'}`} />
                      </>
                    )}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-300 ${
                      isCompleted ? 'bg-primary text-white scale-100'
                        : isActive ? 'bg-primary ring-4 ring-primary-100 text-white scale-110 shadow-md'
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div className="ml-4 sm:ml-0 sm:mt-3 pr-2">
                      <h4 className={`text-xs font-bold uppercase tracking-wider transition-colors ${
                        isActive ? 'text-primary' : isCompleted ? 'text-gray-800' : 'text-gray-400'
                      }`}>
                        {step.label}
                      </h4>
                      <p className="text-[10px] text-gray-500 mt-1 leading-normal hidden sm:block">{step.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Resumen de productos */}
        <div className="bg-white border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-sm">
          <h2 className="font-serif font-bold text-lg text-gray-950 mb-6 flex items-center">
            <ShoppingBag className="w-5 h-5 mr-2 text-primary" />
            Resumen de Productos
          </h2>

          <div className="divide-y divide-gray-100 mb-6">
            {pedido.detalles.map((det) => (
              <div key={det.id} className="py-4 flex justify-between items-center text-sm gap-4">
                <div>
                  <h4 className="font-bold text-gray-800">{det.productoNombre}</h4>
                  <div className="text-xs text-gray-500 mt-1">
                    <span>
                      Solicitado: {det.cantidadSolicitada} {abreviarUnidad(det.tipoUnidad)}
                    </span>
                    {det.grosorCorte && det.tipoUnidad !== 'UNIDAD' && (
                      <span className="bg-cream-100 text-primary-900 font-bold px-1.5 py-0.5 rounded text-[9px] uppercase ml-2">
                        Corte: {det.grosorCorte.toLowerCase()}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-gray-900">${det.subtotal.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3.5 text-sm border-t border-gray-100 pt-6 max-w-sm ml-auto">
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

            {pedido.totalReal !== undefined && pedido.totalReal !== null ? (
              <>
                <div className="flex justify-between text-gray-600 text-xs line-through">
                  <span>Total Estimado Inicial:</span>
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

            {pedido.cashbackGenerado !== undefined && pedido.cashbackGenerado !== null && pedido.cashbackGenerado > 0 && (
              <div className="bg-green-50 border border-green-200 text-green-800 text-xs font-semibold p-3 rounded-lg text-center mt-4">
                Has ganado ${pedido.cashbackGenerado.toFixed(2)} de cashback por esta compra.
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}