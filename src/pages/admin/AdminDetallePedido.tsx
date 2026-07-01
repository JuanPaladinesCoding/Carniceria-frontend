import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/axios'

import type { Pedido, EstadoPedido } from '../../types'
import { useAvanzarEstado, useConfirmarPesaje } from '../../hooks/useAdmin'
import { ArrowLeft, Clock, Scale, Check, X, MapPin, CreditCard, ShoppingBag } from 'lucide-react'

const STATUS_BADGES: Record<string, string> = {
  RECIBIDO: 'bg-gray-100 text-gray-800 border-gray-300',
  PENDIENTE_PESAJE: 'bg-amber-100 text-amber-800 border-amber-300',
  PREPARANDO: 'bg-orange-100 text-orange-800 border-orange-300',
  LISTO_PARA_ENVIO: 'bg-sky-100 text-sky-800 border-sky-300',
  EN_CAMINO: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  ENTREGADO: 'bg-green-100 text-green-800 border-green-300',
  CANCELADO: 'bg-red-100 text-red-800 border-red-300'
}

export const AdminDetallePedido = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  // Hooks
  const avanzarEstadoMutation = useAvanzarEstado()
  const confirmarPesajeMutation = useConfirmarPesaje()

  // Local state for weights form
  const [pesajes, setPesajes] = useState<Record<number, number>>({})
  const [showWeighingForm, setShowWeighingForm] = useState(false)

  // Estado del modal de factura con datos (cliente no registrado)
  const [showFacturaModal, setShowFacturaModal] = useState(false)
  const [facturaForm, setFacturaForm] = useState({
    tipoIdentificacion: 'CEDULA' as 'CEDULA' | 'RUC',
    numeroIdentificacion: '',
    razonSocial: '',
    direccion: '',
    correo: ''
  })
  const [facturaError, setFacturaError] = useState<string | null>(null)
  const [facturaLoading, setFacturaLoading] = useState(false)

  const { data: pedido, isLoading, isError, refetch } = useQuery<Pedido>({
    queryKey: ['admin', 'pedidos', id],
    queryFn: () => api.get(`/api/pedidos/${id}`).then(r => r.data),
    enabled: !!id
  })

  // Pre-fill weights inputs when form becomes active
  useEffect(() => {
    if (pedido) {
      const initialWeights: Record<number, number> = {}
      pedido.detalles.forEach((det) => {
        initialWeights[det.id] = det.cantidadSolicitada
      })
      setPesajes(initialWeights)
    }
  }, [pedido])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (isError || !pedido) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-bold text-gray-800 mb-2">Pedido no encontrado</h2>
        <Link to="/admin/pedidos" className="text-primary hover:underline flex items-center justify-center font-bold">
          <ArrowLeft className="w-4 h-4 mr-2" /> Volver a pedidos
        </Link>
      </div>
    )
  }

  const handleWeightChange = (detId: number, value: number) => {
    setPesajes((prev) => ({
      ...prev,
      [detId]: value
    }))
  }

  const submitPesaje = async () => {
    const payload = Object.entries(pesajes).map(([detId, weight]) => ({
      detalleId: parseInt(detId),
      cantidadReal: weight
    }))

    try {
      await confirmarPesajeMutation.mutateAsync({
        id: pedido.id,
        pesajes: payload
      })
      setShowWeighingForm(false)
      refetch()
    } catch (err) {
      console.error(err)
      alert('Error al confirmar pesaje. Intenta de nuevo.')
    }
  }

  const submitFacturaConDatos = async () => {
    setFacturaError(null)

    // Validación: cédula = 10 dígitos, RUC = 13 dígitos
    const num = facturaForm.numeroIdentificacion.trim()
    const largoEsperado = facturaForm.tipoIdentificacion === 'CEDULA' ? 10 : 13
    if (!/^\d+$/.test(num) || num.length !== largoEsperado) {
      setFacturaError(`La ${facturaForm.tipoIdentificacion} debe tener ${largoEsperado} dígitos numéricos.`)
      return
    }
    if (!facturaForm.razonSocial.trim()) {
      setFacturaError('El nombre / razón social es obligatorio.')
      return
    }

    setFacturaLoading(true)
    try {
      const { data } = await api.post(`/api/admin/facturas/regenerar/${pedido.id}`, {
        tipoIdentificacion: facturaForm.tipoIdentificacion,
        numeroIdentificacion: num,
        razonSocial: facturaForm.razonSocial.trim(),
        direccion: facturaForm.direccion.trim(),
        correo: facturaForm.correo.trim()
      })
      setShowFacturaModal(false)
      navigate(`/admin/facturas/${data.id}`)
    } catch (err: any) {
      console.error(err)
      setFacturaError(err.response?.data?.mensaje || 'Error al generar la factura. Intenta de nuevo.')
    } finally {
      setFacturaLoading(false)
    }
  }

  const changeStatus = async (nuevoEstado: EstadoPedido) => {
    try {
      await avanzarEstadoMutation.mutateAsync({
        id: pedido.id,
        nuevoEstado
      })
      refetch()
    } catch (err) {
      console.error(err)
      alert('Error al cambiar el estado del pedido.')
    }
  }

  const formattedDate = new Date(pedido.fechaCreacion).toLocaleString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link to="/admin/pedidos" className="inline-flex items-center text-sm font-semibold text-gray-600 hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Volver a Pedidos
      </Link>

      {/* Main card */}
      <div className="bg-white border border-primary-100/50 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-6 mb-6">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Código Interno</span>
            <h1 className="font-admin font-black text-2xl text-gray-950 mt-1">{pedido.codigoPedido}</h1>
            <p className="text-xs text-gray-500 mt-1 flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1" /> Creación: {formattedDate}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <span className={`px-3 py-1 rounded text-xs font-bold border uppercase ${STATUS_BADGES[pedido.estadoPedido] || 'bg-gray-100 text-gray-800'}`}>
              {pedido.estadoPedido.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Dispatch Controls (Action Center) */}
        <div className="mb-8 p-6 bg-cream-50/50 border border-primary-100/70 rounded-2xl">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
            <Scale className="w-4 h-4 mr-2 text-primary" />
            Acciones de Gestión de Despacho
          </h3>

          <div className="flex flex-wrap gap-3">
            {pedido.estadoPedido === 'RECIBIDO' && (
              <button
                onClick={() => changeStatus('PENDIENTE_PESAJE')}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-3 px-5 rounded-xl transition-all shadow-sm"
              >
                Comenzar Preparación (Marcar Pesaje)
              </button>
            )}

            {pedido.estadoPedido === 'PENDIENTE_PESAJE' && (
              <button
                onClick={() => setShowWeighingForm(true)}
                className="bg-primary hover:bg-primary-700 text-white font-bold text-xs py-3 px-5 rounded-xl transition-all shadow-sm flex items-center space-x-1.5"
              >
                <Scale className="w-4 h-4" />
                <span>Registrar Pesajes de Balanza</span>
              </button>
            )}

            {pedido.estadoPedido === 'PREPARANDO' && (
              <button
                onClick={() => changeStatus('LISTO_PARA_ENVIO')}
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs py-3 px-5 rounded-xl transition-all shadow-sm"
              >
                Marcar como Listo para Envío
              </button>
            )}

            {pedido.estadoPedido === 'LISTO_PARA_ENVIO' && (
              <button
                onClick={() => changeStatus('EN_CAMINO')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 px-5 rounded-xl transition-all shadow-sm"
              >
                Despachar / Asignar Repartidor
              </button>
            )}

            {pedido.estadoPedido === 'EN_CAMINO' && (
              <button
                onClick={() => changeStatus('ENTREGADO')}
                className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-3 px-5 rounded-xl transition-all shadow-sm"
              >
                Confirmar Entrega Exitosa
              </button>
            )}

            {pedido.estadoPedido !== 'ENTREGADO' && pedido.estadoPedido !== 'CANCELADO' && (
              <button
                onClick={() => changeStatus('CANCELADO')}
                className="border border-red-200 hover:bg-red-50 text-red-600 font-bold text-xs py-3 px-5 rounded-xl transition-all"
              >
                Cancelar Pedido
              </button>
            )}

            {pedido.estadoPedido === 'ENTREGADO' && (
              <span className="text-sm font-semibold text-green-700 bg-green-50 px-4 py-2.5 rounded-xl border border-green-200 flex items-center">
                <Check className="w-4 h-4 mr-2" />
                Pedido completado con éxito. Cashback emitido.
              </span>
            )}

            {pedido.estadoPedido === 'CANCELADO' && (
              <span className="text-sm font-semibold text-red-700 bg-red-50 px-4 py-2.5 rounded-xl border border-red-200 flex items-center">
                <X className="w-4 h-4 mr-2" />
                Pedido cancelado.
              </span>
            )}

            {/* Botón: generar factura con datos (cliente no registrado pide factura) */}
            <button
              onClick={() => setShowFacturaModal(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 px-5 rounded-xl transition-all shadow-sm"
            >
              Generar Factura con Datos (Cédula/RUC)
            </button>
          </div>
        </div>

        {/* Modal: registrar pesajes */}
        {showWeighingForm && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center space-x-2 border-b border-gray-100 pb-4 mb-5">
                <Scale className="w-6 h-6 text-primary animate-pulse" />
                <h3 className="font-admin font-bold text-lg text-gray-900">Registrar Pesajes Reales</h3>
              </div>

              <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                Ingresa el peso exacto registrado por la balanza para cada pieza. El backend calculará el total real y avanzará el estado del pedido automáticamente.
              </p>

              <div className="space-y-4 mb-6">
                {pedido.detalles.map((det) => {
                  const isWeighedItem = det.tipoUnidad === 'KG' || det.tipoUnidad === 'LIBRA'
                  return (
                    <div key={det.id} className="flex justify-between items-center p-3 bg-cream-50/50 border border-primary-100/30 rounded-xl">
                      <div className="max-w-[60%]">
                        <h4 className="font-bold text-xs text-gray-800 leading-snug">{det.productoNombre}</h4>
                        <span className="text-[10px] text-gray-400 block uppercase font-semibold">Solicitado: {det.cantidadSolicitada} {det.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : det.tipoUnidad.toLowerCase()}</span>
                      </div>

                      <div className="flex items-center space-x-2">
                        {isWeighedItem ? (
                          <div className="flex items-center space-x-1.5">
                            <input
                              type="number"
                              step="0.001"
                              min="0.05"
                              value={pesajes[det.id] || 0}
                              onChange={(e) => handleWeightChange(det.id, parseFloat(e.target.value) || 0)}
                              className="w-24 bg-white border border-primary-200 rounded-lg px-2 py-1 text-xs font-bold focus:outline-none"
                            />
                            <span className="text-xs text-gray-600 font-bold uppercase">
                              {det.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : 'kg'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500 font-bold">
                            {det.cantidadSolicitada} Unidades (Fijo)
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="flex space-x-3 justify-end">
                <button
                  onClick={() => setShowWeighingForm(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-xs font-bold text-gray-600"
                >
                  Cancelar
                </button>
                <button
                  onClick={submitPesaje}
                  className="px-5 py-2 bg-primary hover:bg-primary-700 rounded-lg text-xs font-bold text-white shadow"
                >
                  Confirmar Pesajes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: generar factura con datos (cliente no registrado pide factura) */}
        {showFacturaModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <h3 className="font-admin font-bold text-lg text-gray-900 mb-1">Generar Factura con Datos</h3>
              <p className="text-xs text-gray-500 mb-5 leading-relaxed">
                Reemplaza la factura de Consumidor Final por una con los datos que el cliente proporcionó.
              </p>

              {facturaError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs">
                  {facturaError}
                </div>
              )}

              <div className="space-y-4">
                {/* Tipo de identificación */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Tipo de Identificación</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['CEDULA', 'RUC'] as const).map((tipo) => (
                      <button
                        key={tipo}
                        type="button"
                        onClick={() => setFacturaForm((f) => ({ ...f, tipoIdentificacion: tipo }))}
                        className={`py-2 px-3 border rounded-lg text-xs font-bold transition-all ${
                          facturaForm.tipoIdentificacion === tipo
                            ? 'bg-primary text-white border-primary'
                            : 'bg-cream-50 text-primary border-primary-200/40 hover:bg-cream-100'
                        }`}
                      >
                        {tipo}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Número */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Número ({facturaForm.tipoIdentificacion === 'CEDULA' ? '10 dígitos' : '13 dígitos'})
                  </label>
                  <input
                    type="text"
                    value={facturaForm.numeroIdentificacion}
                    onChange={(e) => setFacturaForm((f) => ({ ...f, numeroIdentificacion: e.target.value }))}
                    maxLength={facturaForm.tipoIdentificacion === 'CEDULA' ? 10 : 13}
                    placeholder={facturaForm.tipoIdentificacion === 'CEDULA' ? '0123456789' : '0123456789001'}
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>

                {/* Razón social / Nombre */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Nombre / Razón Social</label>
                  <input
                    type="text"
                    value={facturaForm.razonSocial}
                    onChange={(e) => setFacturaForm((f) => ({ ...f, razonSocial: e.target.value }))}
                    placeholder="Nombre completo o razón social"
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>

                {/* Dirección (opcional) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Dirección (opcional)</label>
                  <input
                    type="text"
                    value={facturaForm.direccion}
                    onChange={(e) => setFacturaForm((f) => ({ ...f, direccion: e.target.value }))}
                    placeholder="Dirección del cliente"
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>

                {/* Correo (opcional) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Correo (opcional)</label>
                  <input
                    type="email"
                    value={facturaForm.correo}
                    onChange={(e) => setFacturaForm((f) => ({ ...f, correo: e.target.value }))}
                    placeholder="correo@ejemplo.com"
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="flex space-x-3 justify-end mt-6">
                <button
                  onClick={() => setShowFacturaModal(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-xs font-bold text-gray-600"
                >
                  Cancelar
                </button>
                <button
                  onClick={submitFacturaConDatos}
                  disabled={facturaLoading}
                  className="px-5 py-2 bg-primary hover:bg-primary-700 disabled:bg-gray-400 rounded-lg text-xs font-bold text-white shadow"
                >
                  {facturaLoading ? 'Generando...' : 'Generar Factura'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Customer & address details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="border border-primary-100 rounded-2xl p-5 bg-cream-50/20">
            <h3 className="font-admin font-bold text-base text-gray-950 mb-3 flex items-center">
              <MapPin className="w-4 h-4 mr-2 text-primary" />
              Destinatario y Envío
            </h3>
            <p className="text-sm font-semibold text-gray-800">{pedido.nombreCliente}</p>
            <p className="text-xs text-gray-500 mt-1">Teléfono: {pedido.telefonoCliente}</p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              Dirección: {pedido.direccionEntrega || 'Retiro en Tienda'}
            </p>
          </div>

          <div className="border border-primary-100 rounded-2xl p-5 bg-cream-50/20">
            <h3 className="font-admin font-bold text-base text-gray-950 mb-3 flex items-center">
              <CreditCard className="w-4 h-4 mr-2 text-primary" />
              Transacción & Pago
            </h3>
            <p className="text-sm font-bold text-primary-900 uppercase">{pedido.metodoPago || 'TARJETA'}</p>
            {pedido.cashbackUtilizado > 0 && (
              <p className="text-xs text-green-700 mt-1 font-semibold">
                Cashback Redimido: -${pedido.cashbackUtilizado.toFixed(2)}
              </p>
            )}
            {pedido.cashbackGenerado && (
              <p className="text-xs text-green-800 mt-1 font-semibold">
                Cashback Emitido: +${pedido.cashbackGenerado.toFixed(2)}
              </p>
            )}
          </div>
        </div>

        {/* Items list table */}
        <div className="border border-primary-100 rounded-3xl p-6 bg-white">
          <h2 className="font-admin font-bold text-base text-gray-950 mb-4 flex items-center">
            <ShoppingBag className="w-4 h-4 mr-2 text-primary" />
            Productos Comprados
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-gray-100 font-bold text-gray-500 uppercase tracking-wider">
                  <th className="pb-3">Producto</th>
                  <th className="pb-3 text-center">Corte</th>
                  <th className="pb-3 text-center">Solicitado</th>
                  <th className="pb-3 text-right">Precio Unitario</th>
                  <th className="pb-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                {pedido.detalles.map((det) => (
                  <tr key={det.id}>
                    <td className="py-3.5 font-bold text-gray-900">{det.productoNombre}</td>
                    <td className="py-3.5 text-center">
                      {det.grosorCorte && det.tipoUnidad !== 'UNIDAD' ? (
                        <span className="bg-cream-100 text-primary font-bold px-1.5 py-0.5 rounded text-[9px] uppercase">
                          {det.grosorCorte.toLowerCase()}
                        </span>
                      ) : (
                        <span className="text-gray-400">&mdash;</span>
                      )}
                    </td>
                    <td className="py-3.5 text-center">
                      {det.cantidadSolicitada} {det.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : det.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : det.tipoUnidad.toLowerCase()}
                    </td>
                    <td className="py-3.5 text-right">${det.precioUnitarioMomentoCompra.toFixed(2)}</td>
                    <td className="py-3.5 text-right font-admin font-bold">${det.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pricing totals */}
          <div className="space-y-3.5 text-xs border-t border-gray-100 pt-5 max-w-xs ml-auto mt-4">
            <div className="flex justify-between text-gray-600">
              <span>Costo Envío:</span>
              <span className="font-semibold text-gray-800">${pedido.costoEnvio.toFixed(2)}</span>
            </div>
            {pedido.cashbackUtilizado > 0 && (
              <div className="flex justify-between text-green-700 font-semibold">
                <span>Cashback Deducido:</span>
                <span>-${pedido.cashbackUtilizado.toFixed(2)}</span>
              </div>
            )}

            {pedido.totalReal !== undefined ? (
              <>
                <div className="flex justify-between text-gray-600 text-[10px] line-through">
                  <span>Estimado Inicial:</span>
                  <span>${pedido.totalEstimado.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-gray-200">
                  <span className="font-admin font-bold text-gray-900 text-sm">Total Real Final:</span>
                  <span className="font-admin font-black text-xl text-primary-900">${pedido.totalReal.toFixed(2)}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-gray-200">
                <span className="font-admin font-bold text-gray-900 text-sm">Total Estimado:</span>
                <span className="font-admin font-black text-xl text-primary-950">${pedido.totalEstimado.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}