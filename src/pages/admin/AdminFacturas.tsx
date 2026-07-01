import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/axios'
import { FileText, Search, Eye } from 'lucide-react'
import type { Factura } from '../../types'

export const AdminFacturas = () => {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')

  const { data, isLoading, isError } = useQuery<{ content: Factura[] }>({
    queryKey: ['admin', 'facturas'],
    queryFn: () => api.get('/api/admin/facturas?page=0&size=50').then(r => r.data)
  })

  const facturas = (data?.content || []).filter(f =>
    f.numeroFactura.includes(searchTerm) ||
    f.razonSocialComprador.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.numeroIdentificacion.includes(searchTerm)
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-admin font-black text-2xl text-gray-900">Facturas</h1>
          <p className="text-xs text-gray-500 mt-1">Consulta las facturas emitidas del negocio.</p>
        </div>
      </div>

      {/* Buscador */}
      <div className="relative w-full max-w-md">
        <input
          type="text"
          placeholder="Buscar por número, cliente o identificación..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-primary-500"
        />
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
      </div>

      {/* Tabla de facturas */}
      <div className="bg-white border border-primary-100/50 rounded-3xl p-6 shadow-sm">
        <h2 className="font-admin font-bold text-lg text-gray-950 mb-6 flex items-center">
          <FileText className="w-5 h-5 mr-2 text-primary" />
          Facturas Emitidas
        </h2>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : isError ? (
          <p className="text-center py-12 text-red-600 text-sm">Error al cargar las facturas.</p>
        ) : facturas.length === 0 ? (
          <p className="text-center py-12 text-gray-500 text-sm">Aún no hay facturas emitidas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-gray-100 font-bold text-gray-500 uppercase tracking-wider">
                  <th className="pb-3">N° Factura</th>
                  <th className="pb-3">Fecha</th>
                  <th className="pb-3">Cliente</th>
                  <th className="pb-3">Identificación</th>
                  <th className="pb-3 text-center">Estado</th>
                  <th className="pb-3 text-right">Total</th>
                  <th className="pb-3 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                {facturas.map((f) => (
                  <tr key={f.id} className="hover:bg-cream-50/20 transition-colors">
                    <td className="py-4 font-mono font-bold text-gray-900">{f.numeroFactura}</td>
                    <td className="py-4 text-gray-500">
                      {new Date(f.fechaEmision).toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-4 font-bold text-gray-900">{f.razonSocialComprador}</td>
                    <td className="py-4 text-gray-500">{f.numeroIdentificacion}</td>
                    <td className="py-4 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        f.estado === 'EMITIDA'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {f.estado}
                      </span>
                    </td>
                    <td className="py-4 text-right font-bold text-primary-900">${f.total.toFixed(2)}</td>
                    <td className="py-4 text-center">
                      <button
                        onClick={() => navigate(`/admin/facturas/${f.id}`)}
                        className="p-1.5 border border-gray-200 hover:bg-cream-100 text-gray-600 rounded-lg transition-colors"
                        title="Ver factura"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}