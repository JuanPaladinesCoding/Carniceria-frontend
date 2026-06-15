import { useState } from 'react'
import {
  useCategoriasAdmin,
  useCrearCategoriaAdmin,
  useActualizarCategoriaAdmin,
  useEliminarCategoriaAdmin,
} from '../../hooks/useAdmin'
import { FolderTree, Plus, CheckCircle2, AlertCircle, Pencil, Trash2, X } from 'lucide-react'
import type { Categoria } from '../../types'

export const AdminCategorias = () => {
  const { data: categorias = [], isLoading, isError } = useCategoriasAdmin()
  const crearMutation = useCrearCategoriaAdmin()
  const actualizarMutation = useActualizarCategoriaAdmin()
  const eliminarMutation = useEliminarCategoriaAdmin()

  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [formSuccess, setFormSuccess] = useState(false)

  // Estado del modal de edición. Si editando !== null, el modal está abierto.
  const [editando, setEditando] = useState<Categoria | null>(null)
  const [editNombre, setEditNombre] = useState('')
  const [editDescripcion, setEditDescripcion] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nombre) {
      alert('El nombre es requerido')
      return
    }

    try {
      await crearMutation.mutateAsync({ nombre, descripcion })
      setNombre('')
      setDescripcion('')
      setFormSuccess(true)
      setTimeout(() => setFormSuccess(false), 3000)
    } catch (err) {
      console.error(err)
      alert('Error al crear la categoría.')
    }
  }

  // Abre el modal con los datos de la categoría seleccionada.
  const abrirEdicion = (cat: Categoria) => {
    setEditando(cat)
    setEditNombre(cat.nombre)
    setEditDescripcion(cat.descripcion || '')
  }

  const cerrarEdicion = () => {
    setEditando(null)
    setEditNombre('')
    setEditDescripcion('')
  }

  const handleActualizar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editando) return
    if (!editNombre.trim()) {
      alert('El nombre es requerido')
      return
    }

    try {
      await actualizarMutation.mutateAsync({
        id: editando.id,
        data: { nombre: editNombre.trim(), descripcion: editDescripcion.trim() },
      })
      cerrarEdicion()
    } catch (err: any) {
      console.error(err)
      alert(err?.response?.data?.mensaje || 'Error al actualizar la categoría.')
    }
  }

  const handleEliminar = async (cat: Categoria) => {
    const ok = window.confirm(
      `¿Eliminar la categoría "${cat.nombre}"?\n\n` +
      `Se desactivará del catálogo. Si tiene productos asociados, ` +
      `reasígnalos a otra categoría antes para evitar productos sin categoría visible.`
    )
    if (!ok) return

    try {
      await eliminarMutation.mutateAsync(cat.id)
    } catch (err: any) {
      console.error(err)
      alert(err?.response?.data?.mensaje || 'Error al eliminar la categoría.')
    }
  }

  return (
    <div className="space-y-6">

      {/* Title */}
      <div>
        <h1 className="font-admin font-black text-2xl text-gray-900">Categorías del Catálogo</h1>
        <p className="text-xs text-gray-500 mt-1">
          Administra las clasificaciones de carnes y embutidos para estructurar la tienda pública.
        </p>
      </div>

      {/* Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Table - Left Column */}
        <div className="lg:col-span-7 bg-white border border-primary-100/50 rounded-3xl p-6 shadow-sm">
          <h2 className="font-admin font-bold text-lg text-gray-950 mb-6 flex items-center">
            <FolderTree className="w-5 h-5 mr-2 text-primary" />
            Categorías Existentes
          </h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(n => <div key={n} className="h-12 bg-gray-50 rounded-xl animate-pulse"></div>)}
            </div>
          ) : isError ? (
            <div className="bg-red-50 text-red-800 p-4 rounded-xl flex items-center">
              <AlertCircle className="w-5 h-5 mr-2" /> Error al cargar las categorías.
            </div>
          ) : categorias.length === 0 ? (
            <p className="text-center py-8 text-gray-400 text-sm">No hay categorías aún. Crea la primera.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-gray-100 font-bold text-gray-500 uppercase tracking-wider">
                    <th className="pb-3 w-12 text-center">ID</th>
                    <th className="pb-3">Nombre</th>
                    <th className="pb-3">Slug</th>
                    <th className="pb-3">Descripción</th>
                    <th className="pb-3 text-center">Estado</th>
                    <th className="pb-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                  {categorias.map((cat) => (
                    <tr key={cat.id}>
                      <td className="py-4 text-center text-gray-400 font-mono">{cat.id}</td>
                      <td className="py-4 font-bold text-gray-900">{cat.nombre}</td>
                      <td className="py-4 font-mono text-gray-500">{cat.slug}</td>
                      <td className="py-4 text-gray-500 leading-snug">{cat.descripcion || 'Sin descripción'}</td>
                      <td className="py-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          cat.activo
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : 'bg-gray-100 text-gray-700 border-gray-200'
                        }`}>
                          {cat.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => abrirEdicion(cat)}
                            title="Editar"
                            className="p-1.5 rounded-lg text-gray-500 hover:text-primary hover:bg-primary-50 transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEliminar(cat)}
                            disabled={eliminarMutation.isPending}
                            title="Eliminar"
                            className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Form - Right Column */}
        <div className="lg:col-span-5 bg-cream-50/50 border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-sm">
          <h2 className="font-admin font-bold text-lg text-gray-950 mb-6 flex items-center">
            <Plus className="w-5 h-5 mr-2 text-primary" />
            Nueva Categoría
          </h2>

          {formSuccess && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 rounded-xl flex items-center text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 mr-2 flex-shrink-0" />
              ¡Categoría creada exitosamente!
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Nombre de Categoría *
              </label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Pollo / Aves"
                className="w-full bg-white border border-primary-200/50 rounded-lg px-4 py-2.5 text-xs focus:outline-none focus:border-primary-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Descripción
              </label>
              <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe qué tipos de cortes se agrupan en esta sección..."
                rows={4}
                className="w-full bg-white border border-primary-200/50 rounded-lg px-4 py-2.5 text-xs focus:outline-none focus:border-primary-500 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={crearMutation.isPending}
              className="w-full bg-primary hover:bg-primary-700 text-white font-bold py-3 rounded-lg shadow-sm hover:shadow transition-all text-xs disabled:opacity-50"
            >
              {crearMutation.isPending ? 'Guardando...' : 'Crear Categoría'}
            </button>
          </form>
        </div>

      </div>

      {/* Modal de Edición */}
      {editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={cerrarEdicion}>
          <div
            className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-admin font-bold text-lg text-gray-950 flex items-center">
                <Pencil className="w-5 h-5 mr-2 text-primary" />
                Editar Categoría
              </h2>
              <button onClick={cerrarEdicion} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleActualizar} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Nombre de Categoría *
                </label>
                <input
                  type="text"
                  value={editNombre}
                  onChange={(e) => setEditNombre(e.target.value)}
                  className="w-full bg-white border border-primary-200/50 rounded-lg px-4 py-2.5 text-xs focus:outline-none focus:border-primary-500"
                  required
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  El slug se regenerará automáticamente si cambias el nombre.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Descripción
                </label>
                <textarea
                  value={editDescripcion}
                  onChange={(e) => setEditDescripcion(e.target.value)}
                  rows={4}
                  className="w-full bg-white border border-primary-200/50 rounded-lg px-4 py-2.5 text-xs focus:outline-none focus:border-primary-500 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={cerrarEdicion}
                  className="flex-1 bg-white border border-gray-200 text-gray-700 font-bold py-3 rounded-lg hover:bg-gray-50 transition-all text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={actualizarMutation.isPending}
                  className="flex-1 bg-primary hover:bg-primary-700 text-white font-bold py-3 rounded-lg shadow-sm hover:shadow transition-all text-xs disabled:opacity-50"
                >
                  {actualizarMutation.isPending ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}