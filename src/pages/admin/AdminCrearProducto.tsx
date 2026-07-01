import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useCategoriasAdmin, useCrearProductoAdmin, useActualizarProductoAdmin } from '../../hooks/useAdmin'
import api from '../../lib/axios'
import { ArrowLeft, Save, PlusCircle } from 'lucide-react'

export const AdminCrearProducto = () => {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const isEditMode = !!id

  // Hooks
  const { data: categorias = [] } = useCategoriasAdmin()
  const crearMutation = useCrearProductoAdmin()
  const actualizarMutation = useActualizarProductoAdmin()

  // Form states
  const [formData, setFormData] = useState({
    categoriaId: '',
    nombre: '',
    descripcion: '',
    sku: '',
    imagenUrl: '',
    tipoUnidad: 'LIBRA',
    precioCosto: '0',
    precioVenta: '0',
    stockInicial: '0',
    stockMinimo: '2.0',
    permiteCorte: true,
    tarifaIva: 0
  })

  const [loadingProduct, setLoadingProduct] = useState(false)

  // Load product if editing
  useEffect(() => {
    if (isEditMode) {
      setLoadingProduct(true)
      api.get(`/api/admin/productos/${id}`)
        .then((r) => {
          const prod = r.data
          setFormData({
            categoriaId: prod.categoria.id.toString(),
            nombre: prod.nombre,
            descripcion: prod.descripcion || '',
            sku: prod.sku,
            imagenUrl: prod.imagenUrl || '',
            tipoUnidad: prod.tipoUnidad,
            precioCosto: (prod.precioCosto ?? 0).toString(),
            precioVenta: prod.precioVenta.toString(),
            stockInicial: prod.stockActual.toString(),
            stockMinimo: prod.stockMinimo.toString(),
            permiteCorte: prod.permiteCorte !== false,
            tarifaIva: prod.tarifaIva ?? 0
          })
        })
        .catch((e) => {
          console.error(e)
          alert('Error al cargar datos del producto para edición.')
          navigate('/admin/productos')
        })
        .finally(() => setLoadingProduct(false))
    }
  }, [id, isEditMode, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.nombre || !formData.sku || !formData.categoriaId) {
      alert('Por favor completa los campos requeridos (*)')
      return
    }

    try {
      if (isEditMode) {
        await actualizarMutation.mutateAsync({
          id: id!,
          data: {
            nombre: formData.nombre,
            descripcion: formData.descripcion,
            imagenUrl: formData.imagenUrl,
            precioCosto: Number(formData.precioCosto) || 0,
            precioVenta: Number(formData.precioVenta) || 0,
            stockMinimo: Number(formData.stockMinimo) || 0,
            permiteCorte: formData.permiteCorte,
            tarifaIva: Number(formData.tarifaIva)
          }
        })
        alert('Producto actualizado con éxito')
      } else {
        await crearMutation.mutateAsync({
          categoriaId: Number(formData.categoriaId),
          nombre: formData.nombre,
          descripcion: formData.descripcion,
          sku: formData.sku,
          imagenUrl: formData.imagenUrl,
          tipoUnidad: formData.tipoUnidad,
          precioCosto: Number(formData.precioCosto) || 0,
          precioVenta: Number(formData.precioVenta) || 0,
          stockInicial: Number(formData.stockInicial) || 0,
          stockMinimo: Number(formData.stockMinimo) || 0,
          permiteCorte: formData.permiteCorte,
          tarifaIva: Number(formData.tarifaIva)
        })
        alert('Producto creado con éxito')
      }
      navigate('/admin/productos')
    } catch (err) {
      console.error(err)
      alert('Ocurrió un error al guardar el producto.')
    }
  }

  if (loadingProduct) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    )
  }

  // Embutidos (UNIDAD) normalmente no se cortan; sugerimos desmarcar pero el admin decide.
  const esUnidad = formData.tipoUnidad === 'UNIDAD'

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Back navigation */}
      <Link to="/admin/productos" className="inline-flex items-center text-sm font-semibold text-gray-600 hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Volver a Productos
      </Link>

      <div className="bg-white border border-primary-100/50 rounded-3xl p-6 sm:p-8 shadow-sm">
        <h1 className="font-admin font-black text-2xl text-gray-950 mb-6 flex items-center">
          <PlusCircle className="w-6 h-6 mr-2 text-primary" />
          {isEditMode ? 'Editar Producto' : 'Crear Nuevo Producto'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6 text-sm">
          
          {/* Nombre & SKU */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Nombre del Producto *
              </label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                placeholder="Ej. Ribeye de Res Premium"
                className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                SKU (Código Único) *
              </label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                disabled={isEditMode}
                placeholder="RES-RIB-001"
                className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>
          </div>

          {/* Categoría & Unidad */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Categoría *
              </label>
              <select
                value={formData.categoriaId}
                onChange={(e) => setFormData({ ...formData, categoriaId: e.target.value })}
                disabled={isEditMode}
                className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500 text-gray-700 disabled:opacity-50"
                required
              >
                <option value="">Selecciona una categoría</option>
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Tipo de Unidad
              </label>
              <select
                value={formData.tipoUnidad}
                onChange={(e) => setFormData({ ...formData, tipoUnidad: e.target.value })}
                disabled={isEditMode}
                className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500 text-gray-700 disabled:opacity-50"
              >
                <option value="LIBRA">LIBRA</option>
                <option value="KG">KG</option>
                <option value="UNIDAD">UNIDAD</option>
              </select>
            </div>
          </div>

          {/* Precios: Costo & Venta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Precio de Costo ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.precioCosto}
                onChange={(e) => setFormData({ ...formData, precioCosto: e.target.value })}
                onFocus={(e) => e.target.select()}
                placeholder="8.00"
                className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Precio de Venta ($) *
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.precioVenta}
                onChange={(e) => setFormData({ ...formData, precioVenta: e.target.value })}
                onFocus={(e) => e.target.select()}
                placeholder="12.50"
                className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                required
              />
            </div>
          </div>

          {/* Inventarios: Inicial & Mínimo */}
          {(() => {
            const stockStep = formData.tipoUnidad === 'UNIDAD' ? '1' : '0.5'
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    {isEditMode ? 'Stock Actual (Lectura)' : 'Stock Inicial *'}
                  </label>
                  <input
                    type="number"
                    step={stockStep}
                    value={formData.stockInicial}
                    onChange={(e) => setFormData({ ...formData, stockInicial: e.target.value })}
                    onFocus={(e) => e.target.select()}
                    disabled={isEditMode}
                    placeholder="10.0"
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    required={!isEditMode}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Stock Mínimo (Alerta)
                  </label>
                  <input
                    type="number"
                    step={stockStep}
                    value={formData.stockMinimo}
                    onChange={(e) => setFormData({ ...formData, stockMinimo: e.target.value })}
                    onFocus={(e) => e.target.select()}
                    placeholder="2.0"
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>
            )
          })()}

          {/* Permite corte — control del admin */}
          <div className={`rounded-xl border p-4 transition-colors ${
            formData.permiteCorte ? 'bg-cream-50/60 border-primary-200/50' : 'bg-gray-50 border-gray-200'
          }`}>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.permiteCorte}
                onChange={(e) => setFormData({ ...formData, permiteCorte: e.target.checked })}
                className="mt-0.5 w-4 h-4 accent-primary cursor-pointer"
              />
              <span>
                <span className="block text-sm font-bold text-gray-900">
                  Permite selección de grosor de corte
                </span>
                <span className="block text-xs text-gray-500 mt-0.5 leading-snug">
                  Si está activo, el cliente podrá elegir grosor (fino, normal, grueso, entero) al comprar.
                  Desactívalo para productos que no se cortan, como alitas, menudencias o embutidos.
                  {esUnidad && !isEditMode && (
                    <span className="block text-amber-700 font-semibold mt-1">
                      Sugerencia: este producto es por UNIDAD, normalmente no requiere corte.
                    </span>
                  )}
                </span>
              </span>
            </label>
          </div>

          {/* Tarifa de IVA — para facturación */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
              Tarifa de IVA (Facturación)
            </label>
            <select
              value={formData.tarifaIva}
              onChange={(e) => setFormData({ ...formData, tarifaIva: Number(e.target.value) })}
              className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500 text-gray-700"
            >
              <option value={0}>0% — Carnes frescas (sin IVA)</option>
              <option value={15}>15% — Embutidos y procesados</option>
            </select>
            <p className="text-xs text-gray-500 mt-1.5 leading-snug">
              Define el IVA que se aplicará a este producto al generar facturas. En Ecuador, las carnes frescas son 0% y los embutidos/procesados 15%.
            </p>
          </div>

          {/* Imagen URL */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
              URL de Imagen
            </label>
            <input
              type="text"
              value={formData.imagenUrl}
              onChange={(e) => setFormData({ ...formData, imagenUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
              Descripción del Producto
            </label>
            <textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              placeholder="Describe el origen del corte, nivel de grasa o recomendaciones de cocción..."
              rows={4}
              className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500 resize-none"
            ></textarea>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-6">
            <button
              type="button"
              onClick={() => navigate('/admin/productos')}
              className="px-5 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold rounded-lg text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-primary hover:bg-primary-700 text-white font-bold rounded-lg text-xs shadow flex items-center space-x-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Producto</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}