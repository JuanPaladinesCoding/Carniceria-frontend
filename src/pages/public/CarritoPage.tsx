import { Link, useNavigate } from 'react-router-dom'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { useCartStore } from '../../stores/cartStore'
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight, MapPin } from 'lucide-react'

export const CarritoPage = () => {
  const { items, actualizarCantidad, quitarItem, vaciarCarrito, total } = useCartStore()
  const navigate = useNavigate()

  const subtotal = total()

  const handleIncrement = (productoId: string, cantidadActual: number, tipoUnidad: string) => {
    const step = tipoUnidad === 'KG' || tipoUnidad === 'LIBRA' ? 0.5 : 1
    actualizarCantidad(productoId, cantidadActual + step)
  }

  const handleDecrement = (productoId: string, cantidadActual: number, tipoUnidad: string) => {
    const step = tipoUnidad === 'KG' || tipoUnidad === 'LIBRA' ? 0.5 : 1
    const minVal = tipoUnidad === 'KG' || tipoUnidad === 'LIBRA' ? 0.5 : 1
    if (cantidadActual - step >= minVal) {
      actualizarCantidad(productoId, cantidadActual - step)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-grow w-full">
        {/* Title */}
        <div className="mb-10 text-left">
          <h1 className="font-display font-black text-3xl text-gray-950 leading-tight mb-2">
            Tu Carrito de Compras
          </h1>
          <p className="text-gray-500 text-sm">
            Revisa los cortes y embutidos de tu pedido antes de continuar con la compra.
          </p>
        </div>

        {items.length === 0 ? (
          /* Empty Cart State */
          <div className="text-center py-20 bg-cream-50/50 border border-dashed border-gray-200 rounded-3xl max-w-2xl mx-auto flex flex-col items-center p-8">
            <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center text-primary mb-4">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="font-display font-bold text-xl text-gray-800 mb-2">
              Tu carrito está vacío
            </h2>
            <p className="text-gray-500 text-sm max-w-sm mb-8 leading-relaxed">
              Parece que aún no has agregado productos a tu compra. ¡Explora nuestro catálogo con los mejores cortes!
            </p>
            <Link
              to="/catalogo"
              className="bg-primary hover:bg-primary-700 text-white font-bold px-8 py-3 rounded-lg shadow transition-all"
            >
              Ir al Catálogo
            </Link>
          </div>
        ) : (
          /* Cart Grid Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Items List - Left Column (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white border border-primary-100 rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-100">
                {items.map((item) => (
                  <div key={`${item.productoId}-${item.grosorCorte}`} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    {/* Image & details */}
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-50 flex-shrink-0 border border-gray-100">
                        <img
                          src={item.imagenUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23f4f4f5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="%23a1a1aa">Sin Imagen</text></svg>'}
                          alt={item.nombre}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-base text-gray-950 leading-tight">
                          {item.nombre}
                        </h4>
                        <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-2">
                          <span>
                            Precio: ${item.precioVenta.toFixed(2)} / {item.tipoUnidad.toLowerCase() === 'libra' ? 'lb' : item.tipoUnidad.toLowerCase()}
                          </span>
                          {item.grosorCorte && item.tipoUnidad !== 'UNIDAD' && (
                            <span className="bg-cream-100 text-primary-900 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                              Corte: {item.grosorCorte.toLowerCase()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Stepper & Subtotal */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">

                      {/* Stepper */}
                      <div className="flex items-center border border-primary-200/50 rounded-lg bg-cream-50 h-9 px-2">
                        <button
                          onClick={() => handleDecrement(item.productoId, item.cantidad, item.tipoUnidad)}
                          disabled={item.cantidad <= (item.tipoUnidad === 'KG' || item.tipoUnidad === 'LIBRA' ? 0.5 : 1)}
                          className="p-1 text-primary-800 disabled:opacity-30"
                          aria-label="Restar"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-14 text-center text-xs font-bold text-gray-800">
                          {item.cantidad} {item.tipoUnidad.toLowerCase() === 'libra' ? 'lb' : item.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : item.tipoUnidad.toLowerCase()}
                        </span>
                        <button
                          onClick={() => handleIncrement(item.productoId, item.cantidad, item.tipoUnidad)}
                          className="p-1 text-primary-800"
                          aria-label="Sumar"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Subtotal & Delete */}
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <span className="font-display font-black text-lg text-primary-950 block">
                            ${(item.precioVenta * item.cantidad).toFixed(2)}
                          </span>
                        </div>
                        <button
                          onClick={() => quitarItem(item.productoId)}
                          className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          aria-label="Quitar producto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  </div>
                ))}
              </div>

              {/* Clear Cart trigger */}
              <div className="text-left">
                <button
                  onClick={vaciarCarrito}
                  className="text-xs font-bold uppercase tracking-wider text-red-600 hover:text-red-700 hover:underline px-4 py-2"
                >
                  Vaciar Carrito
                </button>
              </div>
            </div>

            {/* Summary Sidebar - Right Column (4 cols) */}
            <div className="lg:col-span-4 bg-cream-50/50 border border-primary-100 rounded-2xl p-6 shadow-sm">
              <h3 className="font-display font-bold text-lg text-gray-950 mb-6">
                Resumen de Compra
              </h3>

              <div className="space-y-3.5 text-sm mb-6 border-b border-primary-100/50 pb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal productos:</span>
                  <span className="font-semibold text-gray-800">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Envío:</span>
                  <span className="font-semibold text-gray-500 italic">Se calcula al finalizar</span>
                </div>
              </div>

              {/* Subtotal sin envío */}
              <div className="flex justify-between items-baseline mb-3">
                <span className="font-display font-bold text-gray-900 text-lg">Total estimado:</span>
                <span className="font-display font-black text-2xl text-primary-950">${subtotal.toFixed(2)}</span>
              </div>

              {/* Aviso zona */}
              <div className="flex items-start gap-2 bg-primary-50/60 border border-primary-100 rounded-xl px-3 py-2.5 mb-6">
                <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-xs text-primary-800 leading-snug">
                  El costo de envío se calculará según tu zona de entrega en el siguiente paso.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full flex items-center justify-center space-x-2 bg-primary hover:bg-primary-700 text-white font-bold py-3.5 px-6 rounded-lg shadow transition-all duration-200"
                >
                  <span>Proceder al Pago</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/catalogo"
                  className="w-full block text-center border border-primary-200/50 hover:bg-cream-100 text-primary font-bold py-3 rounded-lg text-sm transition-all"
                >
                  Seguir Comprando
                </Link>
              </div>
            </div>

          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}