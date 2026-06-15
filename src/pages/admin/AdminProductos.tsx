import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useProductosAdmin, useDesactivarProductoAdmin } from '../../hooks/useAdmin'
import { Search, Plus, Trash2, Edit, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react'

export const AdminProductos = () => {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(0)

  const { data: productsPage, isLoading, isError } = useProductosAdmin(searchTerm, currentPage)
  const deactivateMutation = useDesactivarProductoAdmin()

  const productos = (productsPage?.content || []).filter(p => p.activo)
  const totalPages = productsPage?.totalPages || 1

  const handleDeactivate = async (id: string, name: string) => {
    if (confirm(`¿Estás seguro de que deseas desactivar el producto "${name}"?`)) {
      try {
        await deactivateMutation.mutateAsync(id)
        // invalidateQueries en useDesactivarProductoAdmin ya se encarga de refrescar
      } catch (err) {
        console.error(err)
        alert('Error al desactivar el producto.')
      }
    }
  }

  return (
    <div className="space-y-6">

      {/* Header Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-black text-2xl text-gray-900">Gestión de Productos</h1>
          <p className="text-xs text-gray-500 mt-1">Crea, edita y desactiva productos del catálogo de la carnicería.</p>
        </div>

        <Link
          to="/admin/productos/nuevo"
          className="bg-primary hover:bg-primary-700 text-white font-bold text-xs py-3 px-5 rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Producto</span>
        </Link>
      </div>

      {/* Filter and Search */}
      <div className="relative w-full max-w-md">
        <input
          type="text"
          placeholder="Buscar producto por nombre o SKU..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setCurrentPage(0)
          }}
          className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-primary-500"
        />
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map(n => <div key={n} className="h-64 bg-white rounded-2xl animate-pulse border border-gray-100"></div>)}
        </div>
      ) : isError ? (
        <div className="bg-red-50 text-red-800 p-6 rounded-lg text-center font-medium">
          Error al consultar la lista de productos.
        </div>
      ) : productos.length === 0 ? (
        <p className="text-center py-12 text-gray-500 text-sm">No se encontraron productos.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {productos.map((prod) => {
              const isLowStock = prod.stockActual <= prod.stockMinimo
              return (
                <div
                  key={prod.id}
                  className="bg-white border border-primary-100/50 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between h-full relative transition-all duration-200 hover:shadow-md"
                >
                  {/* Product image */}
                  <div className="relative h-40 bg-cream-50 overflow-hidden">
                    <img
                      src={prod.imagenUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23f4f4f5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="%23a1a1aa">Sin Imagen</text></svg>'}
                      alt={prod.nombre}
                      className="w-full h-full object-cover"
                    />

                    {/* Low stock badge */}
                    {isLowStock && prod.activo && (
                      <div className="absolute top-2.5 right-2.5 bg-amber-500 text-white p-1 rounded-full animate-pulse" title="Stock Bajo">
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-4 flex-grow flex flex-col justify-between space-y-3">
                    <div>
                      <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none">
                        {prod.categoria.nombre} &bull; SKU: {prod.sku}
                      </div>
                      <h3 className="font-serif font-bold text-base text-gray-900 mt-1 leading-tight line-clamp-2">
                        {prod.nombre}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs border-t border-gray-100 pt-3">
                      <div>
                        <span className="text-gray-400 font-semibold block uppercase text-[9px]">Precio Venta:</span>
                        <span className="font-bold text-gray-900">
                          ${prod.precioVenta.toFixed(2)} / {prod.tipoUnidad.toLowerCase() === 'libra' ? 'lb' : prod.tipoUnidad.toLowerCase()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 font-semibold block uppercase text-[9px]">Inventario:</span>
                        <span className={`font-bold ${isLowStock && prod.activo ? 'text-amber-600' : 'text-gray-800'}`}>
                          {prod.stockActual} {prod.tipoUnidad.toLowerCase() === 'libra' ? 'lbs' : prod.tipoUnidad.toLowerCase() === 'unidad' ? 'u' : prod.tipoUnidad.toLowerCase()}
                        </span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
                      <button
                        onClick={() => navigate(`/admin/productos/editar/${prod.id}`)}
                        className="p-1.5 border border-gray-200 hover:bg-cream-100 text-gray-600 rounded-lg transition-colors"
                        title="Editar producto"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeactivate(prod.id, prod.nombre)}
                        disabled={deactivateMutation.isPending}
                        className="p-1.5 border border-red-100 hover:bg-red-50 text-red-600 rounded-lg transition-colors disabled:opacity-40"
                        title="Eliminar producto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-8">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
                disabled={currentPage === 0}
                className="p-2 border border-gray-200 rounded-lg bg-white disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4 text-gray-700" />
              </button>
              <span className="text-xs font-bold text-gray-600 px-4">
                Página {currentPage + 1} de {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))}
                disabled={currentPage === totalPages - 1}
                className="p-2 border border-gray-200 rounded-lg bg-white disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4 text-gray-700" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}