import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { checkoutSchema } from '../../schemas'
import { useCartStore } from '../../stores/cartStore'
import { useAuthStore } from '../../stores/authStore'
import { useCrearPedido } from '../../hooks/usePedidos'
import type { CrearPedidoRequest } from '../../types'
import api from '../../lib/axios'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { ShoppingBag, CreditCard, Gift, User, MapPin, Clock, CheckCircle, Banknote, Landmark } from 'lucide-react'

const ZONAS_ENVIO = [
  { id: 1, nombre: 'Zona Central', costo: 1.50 },
  { id: 2, nombre: 'Zona Norte', costo: 2.00 },
  { id: 3, nombre: 'Zona Sur', costo: 2.50 }
]

// Compra minima (en subtotal de productos, SIN envio) para que el envio sea
// gratis. Debe coincidir con compra_minima_envio_gratis de la tabla zonas_envio
// en la BD (actualmente 20.00 para todas las zonas). Si en el futuro cada zona
// tuviera un minimo distinto, este valor deberia venir del backend por zona.
const COMPRA_MINIMA_ENVIO_GRATIS = 20

const BLOQUES_HORARIOS = [
  'Mañana 09:00-12:00',
  'Tarde 13:00-17:00',
  'Noche 18:05-21:00'
]

// Métodos de pago disponibles. TARJETA (Payphone) queda visible pero deshabilitado
// hasta integrar la pasarela.
const METODOS_PAGO = [
  { id: 'EFECTIVO', label: 'Efectivo', desc: 'Pagas contra entrega', icon: Banknote, enabled: true },
  { id: 'TRANSFERENCIA', label: 'Transferencia', desc: 'Pago por banco', icon: Landmark, enabled: true },
  { id: 'TARJETA', label: 'Tarjeta', desc: 'Crédito o débito (pronto)', icon: CreditCard, enabled: false }
] as const

export const CheckoutPage = () => {
  const navigate = useNavigate()
  const { items, total } = useCartStore()
  const { token, rol } = useAuthStore()
  const crearPedidoMutation = useCrearPedido()

  const [availableCashback, setAvailableCashback] = useState(0)
  const [selectedZonaId, setSelectedZonaId] = useState(1)
  const [useCashbackChecked, setUseCashbackChecked] = useState(false)
  const [metodoSeleccionado, setMetodoSeleccionado] = useState<'EFECTIVO' | 'TRANSFERENCIA' | 'TARJETA'>('EFECTIVO')
  const [perfilCargado, setPerfilCargado] = useState(false)

  const cartTotal = total()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      nombreCliente: '',
      telefonoCliente: '',
      direccionEntrega: '',
      zonaEnvioId: 1,
      bloqueHorario: '',
      metodoPago: 'EFECTIVO' as any,
      cashbackAUtilizar: 0
    }
  })

  // Cargar perfil y cashback reales del backend si hay sesión de cliente
  useEffect(() => {
    if (token && rol === 'ROLE_CUSTOMER') {
      api.get('/api/usuarios/perfil')
        .then((r) => {
          const p = r.data
          if (p.nombreCompleto) setValue('nombreCliente', p.nombreCompleto)
          if (p.telefono) setValue('telefonoCliente', p.telefono)
          setAvailableCashback(Number(p.cashback) || 0)
          setPerfilCargado(true)
        })
        .catch((e) => {
          console.error('No se pudo cargar el perfil:', e)
          setPerfilCargado(true)
        })
    } else {
      setPerfilCargado(true)
    }
  }, [token, rol, setValue])

  const watchCashbackAUtilizar = watch('cashbackAUtilizar') || 0

  const currentZona = ZONAS_ENVIO.find(z => z.id === selectedZonaId) || ZONAS_ENVIO[0]
  // Envio gratis: si el subtotal de productos alcanza la compra minima, el envio
  // es 0. Esta es la misma regla que aplica el backend en resolverCostoEnvio,
  // por lo que el total mostrado aqui coincide con el que se persiste.
  const aplicaEnvioGratis = cartTotal >= COMPRA_MINIMA_ENVIO_GRATIS
  const currentCostoEnvio = aplicaEnvioGratis ? 0 : currentZona.costo
  const totalConEnvio = cartTotal + currentCostoEnvio
  const finalTotal = Math.max(0, totalConEnvio - watchCashbackAUtilizar)

  // Cashback: al activar, redime el máximo posible
  const handleCashbackToggle = (checked: boolean) => {
    setUseCashbackChecked(checked)
    if (checked) {
      const maxCashback = Math.min(totalConEnvio, availableCashback)
      setValue('cashbackAUtilizar', Number(maxCashback.toFixed(2)))
    } else {
      setValue('cashbackAUtilizar', 0)
    }
  }

  const handleManualCashbackChange = (val: number) => {
    const cleanVal = Math.min(Math.max(0, val), availableCashback, totalConEnvio)
    setValue('cashbackAUtilizar', Number(cleanVal.toFixed(2)))
  }

  // Determina el metodoPago final que se envía al backend, considerando cashback
  const resolverMetodoPagoFinal = (): 'TARJETA' | 'EFECTIVO' | 'TRANSFERENCIA' | 'CASHBACK' | 'MIXTO' => {
    const cb = watchCashbackAUtilizar
    if (cb > 0) {
      // Si el cashback cubre todo el total, es pago CASHBACK puro
      if (cb >= totalConEnvio) return 'CASHBACK'
      // Si cubre parte, es MIXTO (el resto se paga con el método elegido)
      return 'MIXTO'
    }
    return metodoSeleccionado
  }

  const onSubmit = async (data: any) => {
    if (items.length === 0) {
      alert('Tu carrito está vacío')
      return
    }

    const metodoPagoFinal = resolverMetodoPagoFinal()

    const requestData: CrearPedidoRequest = {
      nombreCliente: data.nombreCliente,
      telefonoCliente: data.telefonoCliente,
      direccionEntrega: data.direccionEntrega,
      zonaEnvioId: selectedZonaId,
      bloqueHorario: data.bloqueHorario,
      metodoPago: metodoPagoFinal,
      cashbackAUtilizar: data.cashbackAUtilizar || 0,
      items: items.map((i: any) => ({
        productoId: i.productoId,
        cantidad: i.cantidad,
        grosorCorte: i.grosorCorte
      }))
    }

    try {
      const order = await crearPedidoMutation.mutateAsync(requestData)
      // Guardamos el método "visible" elegido (efectivo/transferencia) para que
      // la pantalla de seguimiento sepa qué flujo de WhatsApp mostrar.
      sessionStorage.setItem('ultimo_metodo_pago', metodoSeleccionado)
      navigate(`/seguimiento/${order.codigoPedido}`)
    } catch (err: any) {
      console.error(err)
      alert('Hubo un error al procesar tu pedido. Intenta de nuevo.')
    }
  }

  useEffect(() => {
    if (items.length === 0) {
      navigate('/carrito')
    }
  }, [items, navigate])

  const esInvitado = !token || rol !== 'ROLE_CUSTOMER'

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-grow w-full">
        <div className="mb-10 text-left">
          <h1 className="font-serif font-black text-3xl text-gray-950 leading-tight mb-2">
            Finalizar Compra
          </h1>
          <p className="text-gray-500 text-sm">
            Ingresa tus datos de envío y elige tu forma de pago para confirmar tu pedido.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Columna izquierda */}
          <div className="lg:col-span-7 space-y-6">

            {/* 1. Datos del Cliente */}
            <div className="bg-white border border-primary-100 rounded-2xl p-6 shadow-sm">
              <h2 className="font-serif font-bold text-lg text-gray-950 mb-4 flex items-center">
                <User className="w-5 h-5 mr-2 text-primary" />
                Datos del Cliente
              </h2>

              {!esInvitado && perfilCargado && (
                <p className="text-xs text-gray-500 mb-4 -mt-1">
                  Usamos los datos de tu cuenta. Puedes ajustarlos si esta entrega es para otra persona.
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    {...register('nombreCliente')}
                    placeholder="Ej. Juan Pérez"
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                  />
                  {errors.nombreCliente && (
                    <p className="text-red-600 text-xs mt-1.5 font-medium">{errors.nombreCliente.message as string}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Teléfono de Contacto *
                  </label>
                  <input
                    type="text"
                    {...register('telefonoCliente')}
                    placeholder="Ej. 0991234567"
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                  />
                  {errors.telefonoCliente && (
                    <p className="text-red-600 text-xs mt-1.5 font-medium">{errors.telefonoCliente.message as string}</p>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Entrega y Horario */}
            <div className="bg-white border border-primary-100 rounded-2xl p-6 shadow-sm">
              <h2 className="font-serif font-bold text-lg text-gray-950 mb-4 flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-primary" />
                Entrega y Horario
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Zona de Envío
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {ZONAS_ENVIO.map((zona) => (
                      <button
                        key={zona.id}
                        type="button"
                        onClick={() => setSelectedZonaId(zona.id)}
                        className={`py-2 px-3 border rounded-lg text-xs font-bold transition-all duration-200 ${
                          selectedZonaId === zona.id
                            ? 'bg-primary text-white border-primary shadow-sm'
                            : 'bg-cream-50 text-primary border-primary-200/40 hover:bg-cream-100'
                        }`}
                      >
                        <div>{zona.nombre}</div>
                        <div className="text-[10px] opacity-80">
                          {aplicaEnvioGratis ? 'Gratis' : `+$${zona.costo.toFixed(2)}`}
                        </div>
                      </button>
                    ))}
                  </div>
                  {aplicaEnvioGratis && (
                    <p className="text-[11px] text-green-700 font-semibold mt-2">
                      ¡Tu compra supera ${COMPRA_MINIMA_ENVIO_GRATIS.toFixed(2)}! El envío es gratis.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Dirección de Entrega *
                  </label>
                  <input
                    type="text"
                    {...register('direccionEntrega')}
                    placeholder="Calle, número, apartamento y referencias"
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2 flex items-center">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    Bloque Horario de Entrega *
                  </label>
                  <select
                    {...register('bloqueHorario')}
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500 text-gray-700"
                  >
                    <option value="">Seleccionar horario</option>
                    {BLOQUES_HORARIOS.map((bloque) => (
                      <option key={bloque} value={bloque}>{bloque}</option>
                    ))}
                  </select>
                  {errors.bloqueHorario && (
                    <p className="text-red-600 text-xs mt-1.5 font-medium">{errors.bloqueHorario.message as string}</p>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Método de Pago */}
            <div className="bg-white border border-primary-100 rounded-2xl p-6 shadow-sm">
              <h2 className="font-serif font-bold text-lg text-gray-950 mb-4 flex items-center">
                <CreditCard className="w-5 h-5 mr-2 text-primary" />
                Método de Pago
              </h2>

              {/* Cashback real, solo si hay saldo */}
              {!esInvitado && availableCashback > 0 && (
                <div className="mb-6 bg-cream-50 border border-primary-200/40 rounded-xl p-4 flex flex-col space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center text-sm font-semibold text-primary-950">
                      <Gift className="w-5 h-5 mr-2 text-primary" />
                      Tienes ${availableCashback.toFixed(2)} de Cashback
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useCashbackChecked}
                        onChange={(e) => handleCashbackToggle(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>

                  {useCashbackChecked && (
                    <div className="pt-2 border-t border-primary-100/50 flex flex-col space-y-1.5">
                      <label className="text-xs font-semibold text-gray-600">
                        Monto de Cashback a redimir:
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max={Math.min(availableCashback, totalConEnvio)}
                          value={watchCashbackAUtilizar}
                          onChange={(e) => handleManualCashbackChange(parseFloat(e.target.value) || 0)}
                          className="w-32 bg-white border border-primary-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none"
                        />
                        <span className="text-xs text-gray-500 font-medium">
                          de ${availableCashback.toFixed(2)} disponibles
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Selector de método de pago — solo si el cashback no cubre el total */}
              {watchCashbackAUtilizar < totalConEnvio ? (
                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">
                    {watchCashbackAUtilizar > 0 ? 'Pagar el resto con' : 'Forma de Pago'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {METODOS_PAGO.map((m) => {
                      const Icon = m.icon
                      const activo = metodoSeleccionado === m.id
                      return (
                        <button
                          key={m.id}
                          type="button"
                          disabled={!m.enabled}
                          onClick={() => m.enabled && setMetodoSeleccionado(m.id as any)}
                          className={`p-4 border rounded-xl text-left transition-all duration-200 ${
                            !m.enabled
                              ? 'bg-gray-50 border-gray-200 opacity-50 cursor-not-allowed'
                              : activo
                              ? 'bg-primary-50 border-primary shadow-sm ring-1 ring-primary'
                              : 'bg-cream-50 border-primary-200/40 hover:bg-cream-100'
                          }`}
                        >
                          <Icon className={`w-5 h-5 mb-2 ${activo ? 'text-primary' : 'text-gray-500'}`} />
                          <div className={`text-sm font-bold ${activo ? 'text-primary-950' : 'text-gray-800'}`}>
                            {m.label}
                          </div>
                          <div className="text-[10px] text-gray-500 mt-0.5">{m.desc}</div>
                        </button>
                      )
                    })}
                  </div>

                  {/* Info de transferencia: cuentas bancarias */}
                  {metodoSeleccionado === 'TRANSFERENCIA' && (
                    <div className="mt-3 bg-sky-50/60 border border-sky-200/60 rounded-xl p-4 space-y-3">
                      <p className="text-xs font-bold text-sky-900 uppercase tracking-wider">
                        Cuenta para transferencia
                      </p>
                      <div className="text-sm text-gray-700 space-y-0.5">
                        <p><span className="font-semibold">Banco:</span> Pichincha</p>
                        <p><span className="font-semibold">Tipo:</span> Cuenta de Ahorros</p>
                        <p><span className="font-semibold">N° Cuenta:</span> 2210932109</p>
                        <p><span className="font-semibold">Titular:</span> Daniel Sánchez</p>
                        <p><span className="font-semibold">Cédula:</span> 0707280319</p>
                      </div>
                      <p className="text-[11px] text-sky-800/80 leading-snug">
                        Tras confirmar el pedido podrás enviar tu comprobante por WhatsApp.
                      </p>
                    </div>
                  )}

                  {metodoSeleccionado === 'EFECTIVO' && (
                    <div className="mt-3 bg-green-50/60 border border-green-200/60 rounded-xl p-4">
                      <p className="text-[11px] text-green-800/90 leading-snug">
                        Pagarás en efectivo al recibir tu pedido. Tras confirmar podrás coordinar la entrega por WhatsApp.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-800 font-medium">
                  Tu cashback cubre el total del pedido. No necesitas otro método de pago.
                </div>
              )}
            </div>

          </div>

          {/* Columna derecha: Resumen */}
          <div className="lg:col-span-5 bg-cream-50/50 border border-primary-100 rounded-2xl p-6 shadow-sm">
            <h3 className="font-serif font-bold text-lg text-gray-950 mb-6 flex items-center">
              <ShoppingBag className="w-5 h-5 mr-2 text-primary" />
              Detalle del Pedido
            </h3>

            <div className="space-y-3 mb-6 border-b border-primary-100/50 pb-6 max-h-60 overflow-y-auto pr-1">
              {items.map((item: any) => (
                <div key={item.productoId} className="flex justify-between items-start text-sm">
                  <div className="max-w-[75%]">
                    <span className="font-bold text-gray-800">{item.cantidad} {item.tipoUnidad.toLowerCase() === 'libra' ? 'lb' : item.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : item.tipoUnidad.toLowerCase()}</span>
                    <span className="text-gray-600"> x {item.nombre}</span>
                    {item.grosorCorte && item.tipoUnidad !== 'UNIDAD' && (
                      <span className="block text-[10px] text-gray-400 font-semibold uppercase">Corte: {item.grosorCorte.toLowerCase()}</span>
                    )}
                  </div>
                  <span className="font-bold text-gray-900">${(item.precioVenta * item.cantidad).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-sm border-b border-primary-100/50 pb-6 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal productos:</span>
                <span className="font-semibold text-gray-800">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Costo de envío ({currentZona.nombre}):</span>
                {aplicaEnvioGratis ? (
                  <span className="font-semibold text-green-700">Gratis</span>
                ) : (
                  <span className="font-semibold text-gray-800">${currentCostoEnvio.toFixed(2)}</span>
                )}
              </div>
              {watchCashbackAUtilizar > 0 && (
                <div className="flex justify-between text-green-700 font-medium">
                  <span>Cashback utilizado:</span>
                  <span>-${watchCashbackAUtilizar.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-baseline mb-8">
              <span className="font-serif font-bold text-gray-900 text-lg">Total a pagar:</span>
              <span className="font-serif font-black text-2xl text-primary-950">${finalTotal.toFixed(2)}</span>
            </div>

            <button
              type="submit"
              disabled={crearPedidoMutation.isPending}
              className="w-full flex items-center justify-center space-x-2 bg-primary hover:bg-primary-700 disabled:bg-gray-400 text-white font-bold py-4 rounded-xl shadow-md transition-all duration-200"
            >
              <CheckCircle className="w-5 h-5" />
              <span>{crearPedidoMutation.isPending ? 'Procesando...' : 'Confirmar Pedido'}</span>
            </button>
          </div>

        </form>
      </main>

      <Footer />
    </div>
  )
}