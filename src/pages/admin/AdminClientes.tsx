import { useState } from 'react'
import { useClientesAdmin } from '../../hooks/useAdmin'
import { Users, Search, Mail, Phone, Award, ChevronLeft, ChevronRight } from 'lucide-react'

export const AdminClientes = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(0)

  const { data: clientsPage, isLoading, isError } = useClientesAdmin(searchTerm, currentPage)

  const clientes = clientsPage?.content || []
  const totalPages = clientsPage?.totalPages || 1

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="font-admin font-black text-2xl text-gray-900">Directorio de Clientes</h1>
        <p className="text-xs text-gray-500 mt-1 font-sans">
          Consulta la base de datos de compradores registrados, números de contacto y saldos de cashback.
        </p>
      </div>

      {/* Search Filter */}
      <div className="relative w-full max-w-sm">
        <input
          type="text"
          placeholder="Buscar cliente por nombre o correo..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setCurrentPage(0)
          }}
          className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-primary-500"
        />
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
      </div>

      {/* Grid or Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(n => <div key={n} className="h-14 bg-white border border-gray-100 rounded-2xl animate-pulse"></div>)}
        </div>
      ) : isError ? (
        <div className="bg-red-50 text-red-800 p-6 rounded-lg text-center font-medium">
          Ocurrió un error consultando los clientes.
        </div>
      ) : clientes.length === 0 ? (
        <p className="text-center py-12 text-gray-500 text-xs">No se encontraron clientes registrados.</p>
      ) : (
        <>
          <div className="bg-white border border-primary-100/50 rounded-3xl p-6 shadow-sm overflow-hidden">
            <h2 className="font-admin font-bold text-lg text-gray-950 mb-6 flex items-center">
              <Users className="w-5 h-5 mr-2 text-primary" />
              Lista de Compradores
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-gray-100 font-bold text-gray-500 uppercase tracking-wider">
                    <th className="pb-3">Cliente</th>
                    <th className="pb-3">Correo electrónico</th>
                    <th className="pb-3">Teléfono</th>
                    <th className="pb-3 text-right">Cashback disponible</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                  {clientes.map((c: any) => (
                    <tr key={c.id} className="hover:bg-cream-50/20 transition-colors">
                      <td className="py-4 font-bold text-gray-900">
                        {c.nombre} {c.apellido}
                      </td>
                      <td className="py-4">
                        <span className="flex items-center text-gray-500">
                          <Mail className="w-3.5 h-3.5 mr-2 text-gray-400" />
                          {c.correo}
                        </span>
                      </td>
                      <td className="py-4">
                        <span className="flex items-center text-gray-500">
                          <Phone className="w-3.5 h-3.5 mr-2 text-gray-400" />
                          {c.telefono || 'Sin registrar'}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <span className="inline-flex items-center text-amber-700 font-bold">
                          <Award className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                          ${c.cashback.toFixed(2)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-4">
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
                className="p-2 border border-gray-200 rounded-lg bg-white disabled:opacity-45"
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
