import { useState } from 'react'
import type { Producto, GrosorCorte } from '../types'
import { useCartStore } from '../stores/cartStore'
import { ShoppingCart, Plus, Minus, AlertTriangle } from 'lucide-react'

interface ProductCardProps {
  producto: Producto
}

// Mapeo de slug de categoría a tipo legible para el badge
const getTipoBadge = (slug: string): string => {
  const embutidos = ['embutidos', 'embutido', 'salchicha', 'jamon', 'mortadela', 'pepperoni']
  const aves = ['pollo', 'aves', 'pavo', 'pato']
  const cerdo = ['cerdo', 'puerco', 'chancho']
  const res = ['res', 'vaca', 'ternera', 'novillo']
  const mariscos = ['mariscos', 'pescado', 'camaron']
  const cordero = ['cordero', 'oveja']

  const s = slug.toLowerCase()
  if (embutidos.some(e => s.includes(e))) return 'Embutido'
  if (aves.some(e => s.includes(e))) return 'Ave'
  if (cerdo.some(e => s.includes(e))) return 'Cerdo'
  if (res.some(e => s.includes(e))) return 'Res'
  if (mariscos.some(e => s.includes(e))) return 'Marisco'
  if (cordero.some(e => s.includes(e))) return 'Cordero'
  return 'Carne' // fallback genérico
}

export const ProductCard = ({ producto }: ProductCardProps) => {
  const agregarItem = useCartStore((state) => state.agregarItem)
  const [grosor, setGrosor] = useState<GrosorCorte>('NORMAL')

  // Si es KG o LIBRA, inicia en 0.5; si es UNIDAD, inicia en 1
  const isWeighed = producto.tipoUnidad === 'KG' || producto.tipoUnidad === 'LIBRA'
  const [cantidad, setCantidad] = useState<number>(isWeighed ? 0.5 : 1)

  const slug = producto.categoria.slug || ''
  const isEmbutido = slug.toLowerCase().includes('embutido')
  // Mostrar selector de grosor solo si el producto lo admite (lo define el admin) y no es embutido
  const mostrarGrosor = producto.permiteCorte !== false && !isEmbutido

  const handleIncrement = () => {
    const step = isWeighed ? 0.5 : 1
    const nextVal = Number((cantidad + step).toFixed(2))
    if (nextVal <= producto.stockActual) {
      setCantidad(nextVal)
    }
  }

  const handleDecrement = () => {
    const step = isWeighed ? 0.5 : 1
    const nextVal = Number((cantidad - step).toFixed(2))
    const minVal = isWeighed ? 0.5 : 1
    if (nextVal >= minVal) {
      setCantidad(nextVal)
    }
  }

  const handleAddToCart = () => {
    agregarItem({
      productoId: producto.id,
      nombre: producto.nombre,
      precioVenta: producto.precioVenta,
      cantidad: cantidad,
      tipoUnidad: producto.tipoUnidad,
      grosorCorte: mostrarGrosor ? grosor : 'ENTERO',
      imagenUrl: producto.imagenUrl
    })
    const alertBox = document.createElement('div')
    alertBox.className = 'fixed bottom-4 right-4 bg-green-600 text-white px-4 py-3 rounded-md shadow-lg z-50 animate-bounce'
    alertBox.textContent = `¡${producto.nombre} agregado al carrito!`
    document.body.appendChild(alertBox)
    setTimeout(() => alertBox.remove(), 2000)
  }

  const isLowStock = producto.stockActual > 0 && producto.stockActual <= producto.stockMinimo
  const isOutOfStock = producto.stockActual <= 0

  return (
    <div className="bg-white rounded-2xl border border-primary-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col h-full">
      {/* Product Image */}
      <div className="relative h-48 bg-cream-50 overflow-hidden">
        <img
          src={producto.imagenUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23f4f4f5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="%23a1a1aa">Sin Imagen</text></svg>'}
          alt={producto.nombre}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
        />
        {/* Badge categoría */}
        <div className="absolute top-3 left-3 bg-primary text-white text-xs font-bold px-2.5 py-1 rounded">
          {producto.categoria.nombre}
        </div>
        {/* Badge tipo — derivado del slug real */}
        <div className="absolute top-3 right-3 bg-red-800 text-white text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
          {getTipoBadge(slug)}
        </div>
      </div>

      {/* Body content */}
      <div className="p-5 flex flex-col flex-grow">
        <h4 className="font-serif font-bold text-lg text-gray-900 leading-tight mb-2">
          {producto.nombre}
        </h4>
        <p className="text-gray-500 text-xs leading-relaxed mb-4 flex-grow line-clamp-3">
          {producto.descripcion}
        </p>

        {/* Pricing */}
        <div className="flex items-baseline space-x-1 mb-3">
          <span className="font-serif font-black text-2xl text-primary-900">
            ${producto.precioVenta.toFixed(2)}
          </span>
          <span className="text-gray-500 text-xs">
            / {producto.tipoUnidad.toLowerCase() === 'libra' ? 'lb' : producto.tipoUnidad.toLowerCase()}
          </span>
        </div>

        {/* Stock status */}
        <div className="flex items-center text-xs mb-4">
          {isOutOfStock ? (
            <span className="flex items-center text-red-600 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 mr-2 inline-block"></span>
              Agotado
            </span>
          ) : isLowStock ? (
            <span className="flex items-center text-amber-600 font-medium">
              <AlertTriangle className="w-4 h-4 mr-1 text-amber-500" />
              Poco stock: {producto.stockActual} {producto.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : producto.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : producto.tipoUnidad.toLowerCase()}
            </span>
          ) : (
            <span className="flex items-center text-green-600 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 mr-2 inline-block"></span>
              {producto.stockActual} {producto.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : producto.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : producto.tipoUnidad.toLowerCase()} disponibles
            </span>
          )}
        </div>

        {/* Grosor de Corte — solo si el producto lo admite */}
        {mostrarGrosor && (
          <div className="mb-4">
            <span className="block text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">
              Grosor de corte:
            </span>
            <div className="grid grid-cols-4 gap-1">
              {(['FINO', 'NORMAL', 'GRUESO', 'ENTERO'] as GrosorCorte[]).map((g) => (
                <button
                  key={g}
                  disabled={isOutOfStock}
                  onClick={() => setGrosor(g)}
                  className={`text-[10px] font-bold py-1.5 rounded transition-all duration-200 uppercase ${
                    grosor === g
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-cream-100 text-primary hover:bg-cream-200 border border-primary-200/40'
                  }`}
                >
                  {g === 'NORMAL' ? 'Normal' : g === 'FINO' ? 'Fino' : g === 'GRUESO' ? 'Grueso' : 'Entero'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Selector de cantidad & Agregar */}
        <div className="flex items-center space-x-2 mt-auto pt-2">
          <div className="flex items-center border border-primary-200/50 rounded-lg bg-cream-50 h-10">
            <button
              onClick={handleDecrement}
              disabled={isOutOfStock || cantidad <= (isWeighed ? 0.5 : 1)}
              className="px-2 text-primary-800 hover:text-primary-900 disabled:opacity-30"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-16 text-center text-sm font-semibold text-gray-800">
              {cantidad} {producto.tipoUnidad.toLowerCase() === 'libra' ? 'lb' : producto.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : producto.tipoUnidad.toLowerCase()}
            </span>
            <button
              onClick={handleIncrement}
              disabled={isOutOfStock || cantidad >= producto.stockActual}
              className="px-2 text-primary-800 hover:text-primary-900 disabled:opacity-30"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="flex-grow flex items-center justify-center space-x-1 bg-primary hover:bg-primary-700 disabled:bg-gray-300 text-white font-medium h-10 px-3 rounded-lg shadow-sm hover:shadow transition-all duration-200"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="text-sm">Agregar</span>
          </button>
        </div>
      </div>
    </div>
  )
}