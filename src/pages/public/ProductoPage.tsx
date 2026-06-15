import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/axios'
import type { Producto, GrosorCorte } from '../../types'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { useCartStore } from '../../stores/cartStore'
import { Minus, Plus, ShoppingCart, ArrowLeft, AlertTriangle, ShieldCheck, Truck, Sparkles } from 'lucide-react'

export const ProductoPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const agregarItem = useCartStore((state) => state.agregarItem)
  const [grosor, setGrosor] = useState<GrosorCorte>('NORMAL')

  // Fetch product detail
  const { data: producto, isLoading, isError } = useQuery<Producto>({
    queryKey: ['productos', id],
    queryFn: () => api.get(`/api/catalogo/productos/${id}`).then(r => r.data),
    enabled: !!id
  })

  // Weighed items (KG or LIBRA) start at 0.5, else 1
  const isWeighed = producto ? (producto.tipoUnidad === 'KG' || producto.tipoUnidad === 'LIBRA') : false
  const [cantidad, setCantidad] = useState<number>(isWeighed ? 0.5 : 1)

  // Wait, once product is loaded, if isWeighed, update quantity state
  // We can do this in useEffect, but it's simpler to set it dynamically or check
  const [qtyInitialized, setQtyInitialized] = useState(false)
  if (producto && !qtyInitialized) {
    setCantidad(isWeighed ? 0.5 : 1)
    setQtyInitialized(true)
  }

  const handleIncrement = () => {
    if (!producto) return
    const step = isWeighed ? 0.5 : 1
    const nextVal = Number((cantidad + step).toFixed(2))
    if (nextVal <= producto.stockActual) {
      setCantidad(nextVal)
    }
  }

  const handleDecrement = () => {
    if (!producto) return
    const step = isWeighed ? 0.5 : 1
    const nextVal = Number((cantidad - step).toFixed(2))
    const minVal = isWeighed ? 0.5 : 1
    if (nextVal >= minVal) {
      setCantidad(nextVal)
    }
  }

  const handleAddToCart = () => {
    if (!producto) return
    agregarItem({
      productoId: producto.id,
      nombre: producto.nombre,
      precioVenta: producto.precioVenta,
      cantidad: cantidad,
      tipoUnidad: producto.tipoUnidad,
      grosorCorte: grosor,
      imagenUrl: producto.imagenUrl
    })

    // Add alert
    const alertBox = document.createElement('div')
    alertBox.className = 'fixed bottom-4 right-4 bg-green-600 text-white px-4 py-3 rounded-md shadow-lg z-50 animate-bounce'
    alertBox.textContent = `¡${producto.nombre} agregado al carrito!`
    document.body.appendChild(alertBox)
    setTimeout(() => alertBox.remove(), 2000)
  }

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

  if (isError || !producto) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <div className="flex-grow flex flex-col items-center justify-center p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Producto no encontrado</h2>
          <button onClick={() => navigate('/catalogo')} className="text-primary hover:underline flex items-center">
            <ArrowLeft className="w-4 h-4 mr-2" /> Volver al catálogo
          </button>
        </div>
        <Footer />
      </div>
    )
  }

  const isLowStock = producto.stockActual > 0 && producto.stockActual <= producto.stockMinimo
  const isOutOfStock = producto.stockActual <= 0

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow w-full">
        {/* Back navigation */}
        <Link to="/catalogo" className="inline-flex items-center text-sm font-semibold text-gray-600 hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver al catálogo
        </Link>

        {/* Product Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Left Column: Image (5 cols) */}
          <div className="md:col-span-5 bg-white border border-primary-100 rounded-3xl overflow-hidden shadow-sm h-[320px] md:h-[450px]">
            <img
              src={producto.imagenUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23f4f4f5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="%23a1a1aa">Sin Imagen</text></svg>'}
              alt={producto.nombre}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right Column: Info & Purchase Form (7 cols) */}
          <div className="md:col-span-7 flex flex-col justify-between">
            <div>
              {/* Category Breadcrumb */}
              <div className="text-xs font-bold text-primary uppercase tracking-widest mb-2">
                {producto.categoria.nombre} &middot; SKU: {producto.sku}
              </div>

              {/* Title */}
              <h1 className="font-serif font-black text-3xl md:text-4xl text-gray-950 mb-4 leading-tight">
                {producto.nombre}
              </h1>

              {/* Price */}
              <div className="flex items-baseline space-x-1.5 mb-6">
                <span className="font-serif font-black text-3xl md:text-4xl text-primary-950">
                  ${producto.precioVenta.toFixed(2)}
                </span>
                <span className="text-gray-500 text-sm">
                  / {producto.tipoUnidad.toLowerCase() === 'libra' ? 'libra' : producto.tipoUnidad.toLowerCase() === 'kg' ? 'kilogramo' : 'unidad'}
                </span>
              </div>

              {/* Stock status */}
              <div className="flex items-center text-sm mb-6">
                {isOutOfStock ? (
                  <span className="flex items-center text-red-600 font-bold bg-red-50 border border-red-100 px-3 py-1 rounded-full">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 mr-2 inline-block"></span>
                    Producto Agotado
                  </span>
                ) : isLowStock ? (
                  <span className="flex items-center text-amber-700 font-semibold bg-amber-50 border border-amber-100 px-3 py-1 rounded-full">
                    <AlertTriangle className="w-4 h-4 mr-2 text-amber-500" />
                    Poco stock: {producto.stockActual} {producto.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : producto.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : producto.tipoUnidad.toLowerCase()} disponibles
                  </span>
                ) : (
                  <span className="flex items-center text-green-700 font-semibold bg-green-50 border border-green-100 px-3 py-1 rounded-full">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 mr-2 inline-block"></span>
                    {producto.stockActual} {producto.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : producto.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : producto.tipoUnidad.toLowerCase()} disponibles en inventario
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="border-t border-gray-100 pt-6 mb-6">
                <h3 className="font-serif font-bold text-lg text-gray-950 mb-2">Descripción del Producto</h3>
                <p className="text-gray-600 text-sm leading-relaxed font-sans">
                  {producto.descripcion || 'Este producto no cuenta con descripción detallada en este momento. Todos nuestros productos son frescos y seleccionados bajo estándares rigurosos de higiene.'}
                </p>
              </div>

              {/* Grosor de corte selector (if not embutido) */}
              {producto.categoria.slug !== 'embutidos' && (
                <div className="mb-6">
                  <span className="block text-gray-500 text-xs font-bold uppercase tracking-wider mb-2.5">
                    Selecciona el Grosor de Corte
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(['FINO', 'NORMAL', 'GRUESO', 'ENTERO'] as GrosorCorte[]).map((g) => (
                      <button
                        key={g}
                        disabled={isOutOfStock}
                        onClick={() => setGrosor(g)}
                        className={`font-sans font-bold py-2.5 rounded-lg text-xs uppercase transition-all duration-200 border ${
                          grosor === g
                            ? 'bg-primary text-white border-primary shadow-sm'
                            : 'bg-cream-50 text-primary border-primary-200/50 hover:bg-cream-100'
                        }`}
                      >
                        {g === 'NORMAL' ? 'Normal' : g === 'FINO' ? 'Fino' : g === 'GRUESO' ? 'Grueso' : 'Entero'}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Stepper and Add Button */}
            <div className="flex flex-col sm:flex-row items-stretch gap-3 border-t border-gray-100 pt-6 mt-6">
              
              {/* Stepper */}
              <div className="flex items-center justify-between border border-primary-200/50 rounded-xl bg-cream-50 h-14 px-4 sm:w-44 flex-shrink-0">
                <button
                  onClick={handleDecrement}
                  disabled={isOutOfStock || cantidad <= (isWeighed ? 0.5 : 1)}
                  className="p-1 text-primary-800 hover:text-primary-900 disabled:opacity-30"
                  aria-label="Disminuir cantidad"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-base font-bold text-gray-800">
                  {cantidad} {producto.tipoUnidad.toLowerCase() === 'libra' ? 'lb' : producto.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : producto.tipoUnidad.toLowerCase()}
                </span>
                <button
                  onClick={handleIncrement}
                  disabled={isOutOfStock || cantidad >= producto.stockActual}
                  className="p-1 text-primary-800 hover:text-primary-900 disabled:opacity-30"
                  aria-label="Incrementar cantidad"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add Button */}
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-grow flex items-center justify-center space-x-2 bg-primary hover:bg-primary-700 disabled:bg-gray-300 text-white font-bold h-14 rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Agregar al Carrito &bull; ${(producto.precioVenta * cantidad).toFixed(2)}</span>
              </button>

            </div>

            {/* Quality items bullets */}
            <div className="grid grid-cols-3 gap-2 mt-8 pt-6 border-t border-gray-100 text-[10px] sm:text-xs text-gray-500 font-medium">
              <div className="flex items-center">
                <ShieldCheck className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                Calidad Garantizada
              </div>
              <div className="flex items-center">
                <Truck className="w-4 h-4 text-primary-600 mr-2 flex-shrink-0" />
                Envío Refrigerado
              </div>
              <div className="flex items-center">
                <Sparkles className="w-4 h-4 text-amber-500 mr-2 flex-shrink-0" />
                Corte a la Medida
              </div>
            </div>

          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
