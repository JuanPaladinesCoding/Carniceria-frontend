import { useState, useEffect } from 'react'
import { useProductosAdmin, useRegistrarMermaAdmin, useAjustarStockAdmin } from '../../hooks/useAdmin'
import { Scale, Calendar, AlertTriangle, RefreshCw } from 'lucide-react'
import type { Producto } from '../../types'

export const AdminInventario = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(0)
  
  // Hooks
  const { data: productsPage, isLoading, refetch } = useProductosAdmin(searchTerm, currentPage)
  const registrarMermaMutation = useRegistrarMermaAdmin()
  const ajustarStockMutation = useAjustarStockAdmin()

  // Local state for modal
  const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null)
  const [mermaQty, setMermaQty] = useState(0.5)
  const [mermaMotivo, setMermaMotivo] = useState('')
  const [history, setHistory] = useState<any[]>([])

  // Restock state
  const [selectedAdjustProduct, setSelectedAdjustProduct] = useState<Producto | null>(null)
  const [adjustAddQty, setAdjustAddQty] = useState(10)
  const [adjustMotivo, setAdjustMotivo] = useState('Ingreso de mercadería')

  const loadMermaHistory = () => {
    const data = JSON.parse(localStorage.getItem('cs_mermas') || '[]')
    setHistory(data.sort((a: any, b: any) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()))
  }

  useEffect(() => {
    loadMermaHistory()
  }, [])

  const productos = productsPage?.content || []

  const handleOpenMerma = (prod: Producto) => {
    setSelectedProduct(prod)
    setMermaQty(prod.tipoUnidad === 'UNIDAD' ? 1 : 0.5)
    setMermaMotivo('')
  }

  const handleOpenAdjust = (prod: Producto) => {
    setSelectedAdjustProduct(prod)
    setAdjustAddQty(prod.tipoUnidad === 'UNIDAD' ? 5 : 10)
    setAdjustMotivo('Ingreso de mercadería')
  }

  const handleSubmitAdjust = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedAdjustProduct) return

    if (adjustAddQty <= 0) {
      alert('La cantidad a agregar debe ser mayor a 0')
      return
    }

    try {
      const nuevoStock = Number((selectedAdjustProduct.stockActual + adjustAddQty).toFixed(3))
      await ajustarStockMutation.mutateAsync({
        productoId: selectedAdjustProduct.id,
        nuevoStock: nuevoStock,
        motivo: adjustMotivo || 'Reabastecimiento'
      })
      setSelectedAdjustProduct(null)
      refetch()
    } catch (err) {
      console.error(err)
      alert('Error al reabastecer stock.')
    }
  }

  const handleSubmitMerma = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProduct) return

    if (mermaQty <= 0) {
      alert('La cantidad debe ser mayor a 0')
      return
    }

    if (mermaQty > selectedProduct.stockActual) {
      alert('No puedes registrar una merma mayor al stock disponible')
      return
    }

    try {
      await registrarMermaMutation.mutateAsync({
        productoId: selectedProduct.id,
        cantidad: mermaQty,
        motivo: mermaMotivo || 'Producto en mal estado'
      })
      setSelectedProduct(null)
      refetch()
      loadMermaHistory()
    } catch (err) {
      console.error(err)
      alert('Error al registrar la merma.')
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-admin font-black text-2xl text-gray-900">Control de Inventario</h1>
          <p className="text-xs text-gray-500 mt-1">
            Supervisa el inventario disponible y registra mermas de carne o embutidos dañados.
          </p>
        </div>
        
        <button
          onClick={() => refetch()}
          className="flex items-center space-x-1.5 border border-gray-200 bg-cream-50 hover:bg-white text-gray-600 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refrescar</span>
        </button>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Products List (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-primary-100/50 rounded-3xl p-6 shadow-sm">
          <h2 className="font-admin font-bold text-lg text-gray-950 mb-6 flex items-center">
            <Scale className="w-5 h-5 mr-2 text-primary" />
            Stock Actual de Productos
          </h2>

          <div className="relative w-full max-w-sm mb-5">
            <input
              type="text"
              placeholder="Filtrar por nombre o SKU..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setCurrentPage(0)
              }}
              className="w-full bg-cream-50 border border-primary-200/50 rounded-lg pl-3 pr-4 py-2 text-xs focus:outline-none"
            />
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(n => <div key={n} className="h-10 bg-gray-50 rounded-xl animate-pulse"></div>)}
            </div>
          ) : productos.length === 0 ? (
            <p className="text-center py-10 text-gray-500 text-xs">No se encontraron productos.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-gray-100 font-bold text-gray-500 uppercase tracking-wider">
                    <th className="pb-3">Producto</th>
                    <th className="pb-3 text-center">SKU</th>
                    <th className="pb-3 text-center">Stock Actual</th>
                    <th className="pb-3 text-center">Mínimo</th>
                    <th className="pb-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                  {productos.map((prod) => {
                    const isLow = prod.stockActual <= prod.stockMinimo
                    const unitLabel = prod.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : prod.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : prod.tipoUnidad.toLowerCase()

                    return (
                      <tr key={prod.id}>
                        <td className="py-3.5 font-bold text-gray-900">{prod.nombre}</td>
                        <td className="py-3.5 text-center font-mono text-gray-500">{prod.sku}</td>
                        <td className="py-3.5 text-center">
                          <span className={`font-bold ${isLow ? 'text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100' : 'text-gray-900'}`}>
                            {prod.stockActual} {unitLabel}
                          </span>
                        </td>
                        <td className="py-3.5 text-center text-gray-500">{prod.stockMinimo} {unitLabel}</td>
                        <td className="py-3.5 text-right flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenAdjust(prod)}
                            className="text-[10px] font-bold bg-green-50 hover:bg-green-100 text-green-700 px-2.5 py-1.5 rounded-lg border border-green-200 transition-colors"
                          >
                            Reabastecer
                          </button>
                          <button
                            onClick={() => handleOpenMerma(prod)}
                            disabled={prod.stockActual <= 0}
                            className="text-[10px] font-bold bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1.5 rounded-lg border border-red-200 transition-colors disabled:opacity-40 disabled:hover:bg-red-50"
                          >
                            Registrar Merma
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Merma History (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-primary-100/50 rounded-3xl p-6 shadow-sm">
          <h2 className="font-admin font-bold text-lg text-gray-950 mb-6 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-primary" />
            Historial de Mermas
          </h2>

          {history.length === 0 ? (
            <p className="text-center py-8 text-gray-500 text-xs">No se han registrado mermas en este periodo.</p>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {history.map((m) => {
                const formattedDate = new Date(m.fecha).toLocaleDateString('es-ES', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })

                return (
                  <div key={m.id} className="p-3 bg-red-50/35 border border-red-100/50 rounded-xl text-xs flex flex-col space-y-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-gray-800 line-clamp-1">{m.productoNombre}</h4>
                      <span className="font-bold text-red-600 flex-shrink-0 ml-2">
                        -{m.cantidad}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-400 font-semibold">{m.sku} &bull; Motivo: {m.motivo}</div>
                    <div className="text-[9px] text-gray-400 font-medium flex items-center pt-1 border-t border-red-100/20">
                      <Calendar className="w-3 h-3 mr-1" /> {formattedDate}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>

      {/* Merma Registration Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form onSubmit={handleSubmitMerma} className="bg-white border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-xl max-w-md w-full text-xs">
            <h3 className="font-admin font-bold text-lg text-gray-900 border-b border-gray-100 pb-3 mb-5">
              Registrar Merma de Producto
            </h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <span className="text-gray-500 block mb-1">Producto Seleccionado:</span>
                <span className="font-bold text-gray-800 text-sm">{selectedProduct.nombre}</span>
                <span className="text-[10px] text-gray-400 block mt-0.5">SKU: {selectedProduct.sku} &bull; Stock Disponible: {selectedProduct.stockActual}</span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Cantidad a dar de baja
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    step={selectedProduct.tipoUnidad === 'UNIDAD' ? '1' : '0.001'}
                    min={selectedProduct.tipoUnidad === 'UNIDAD' ? '1' : '0.05'}
                    max={selectedProduct.stockActual}
                    value={mermaQty}
                    onChange={(e) => setMermaQty(parseFloat(e.target.value) || 0)}
                    className="w-28 bg-cream-50 border border-primary-200/30 rounded-lg px-3 py-1.5 text-xs font-bold focus:outline-none"
                    required
                  />
                  <span className="text-gray-500 font-bold uppercase">
                    {selectedProduct.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : selectedProduct.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : selectedProduct.tipoUnidad.toLowerCase()}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Motivo de Merma *
                </label>
                <input
                  type="text"
                  value={mermaMotivo}
                  onChange={(e) => setMermaMotivo(e.target.value)}
                  placeholder="Ej. Producto vencido / Venta cancelada"
                  className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-3 py-2 text-xs focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg font-bold text-gray-600"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-primary hover:bg-primary-700 text-white font-bold rounded-lg shadow"
              >
                Confirmar Merma
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Restock/Reabastecer Modal */}
      {selectedAdjustProduct && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form onSubmit={handleSubmitAdjust} className="bg-white border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-xl max-w-md w-full text-xs">
            <h3 className="font-admin font-bold text-lg text-gray-900 border-b border-gray-100 pb-3 mb-5">
              Reabastecer Stock / Ingreso de Mercadería
            </h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <span className="text-gray-500 block mb-1">Producto Seleccionado:</span>
                <span className="font-bold text-gray-800 text-sm">{selectedAdjustProduct.nombre}</span>
                <span className="text-[10px] text-gray-400 block mt-0.5">
                  SKU: {selectedAdjustProduct.sku} &bull; Stock Actual: {selectedAdjustProduct.stockActual} {selectedAdjustProduct.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : selectedAdjustProduct.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : selectedAdjustProduct.tipoUnidad.toLowerCase()}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Cantidad a Agregar
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    step={selectedAdjustProduct.tipoUnidad === 'UNIDAD' ? '1' : '0.5'}
                    min={selectedAdjustProduct.tipoUnidad === 'UNIDAD' ? '1' : '0.5'}
                    value={adjustAddQty}
                    onChange={(e) => setAdjustAddQty(parseFloat(e.target.value) || 0)}
                    onFocus={(e) => e.target.select()}
                    className="w-28 bg-cream-50 border border-primary-200/30 rounded-lg px-3 py-1.5 text-xs font-bold focus:outline-none"
                    required
                  />
                  <span className="text-gray-500 font-bold uppercase">
                    {selectedAdjustProduct.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : selectedAdjustProduct.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : selectedAdjustProduct.tipoUnidad.toLowerCase()}
                  </span>
                </div>
                <p className="text-[10px] text-green-700 font-semibold mt-1">
                  Nuevo stock calculado: {Number((selectedAdjustProduct.stockActual + adjustAddQty).toFixed(3))} {selectedAdjustProduct.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : selectedAdjustProduct.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : selectedAdjustProduct.tipoUnidad.toLowerCase()}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Motivo de Ajuste / Proveedor
                </label>
                <input
                  type="text"
                  value={adjustMotivo}
                  onChange={(e) => setAdjustMotivo(e.target.value)}
                  placeholder="Ej. Ingreso de proveedor Sánchez / Compra semanal"
                  className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-3 py-2 text-xs focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedAdjustProduct(null)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg font-bold text-gray-600"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={ajustarStockMutation.isPending}
                className="px-5 py-2 bg-primary hover:bg-primary-700 text-white font-bold rounded-lg shadow animate-pulse-once"
              >
                {ajustarStockMutation.isPending ? 'Guardando...' : 'Reabastecer Stock'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  )
}
