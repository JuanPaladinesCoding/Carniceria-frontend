import { useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/axios'
import { ArrowLeft, Printer, Mail, Building2, User } from 'lucide-react'
import type { Factura } from '../../types'

export const AdminVistaFactura = () => {
  const { id } = useParams<{ id: string }>()
  const printRef = useRef<HTMLDivElement>(null)

  const { data: factura, isLoading, isError } = useQuery<Factura>({
    queryKey: ['admin', 'facturas', id],
    queryFn: () => api.get(`/api/admin/facturas/${id}`).then(r => r.data),
    enabled: !!id
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (isError || !factura) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-bold text-gray-800 mb-2">Factura no encontrada</h2>
        <Link to="/admin/facturas" className="text-primary hover:underline inline-flex items-center justify-center font-bold">
          <ArrowLeft className="w-4 h-4 mr-2" /> Volver a Facturas
        </Link>
      </div>
    )
  }

  const fechaFormateada = new Date(factura.fechaEmision).toLocaleString('es-EC', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })

  return (
    <div className="space-y-6">
      {/* Barra de acciones (no se imprime) */}
      <div className="flex items-center justify-between print:hidden">
        <Link to="/admin/facturas" className="inline-flex items-center text-sm font-semibold text-gray-600 hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Volver a Facturas
        </Link>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 border border-gray-200 hover:bg-cream-50 text-gray-700 font-bold text-xs py-2.5 px-4 rounded-xl transition-colors">
            <Mail className="w-4 h-4" /> Enviar por correo
          </button>
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 bg-primary hover:bg-primary-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-sm transition-colors">
            <Printer className="w-4 h-4" /> Imprimir / PDF
          </button>
        </div>
      </div>

      {/* Documento de factura */}
      <div ref={printRef} className="bg-white border border-primary-100 rounded-3xl p-8 sm:p-10 shadow-sm max-w-3xl mx-auto">
        {/* Encabezado: emisor + número */}
        <div className="flex flex-col sm:flex-row justify-between gap-6 border-b border-gray-100 pb-6 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-admin font-black text-xl text-gray-950">{factura.emisorRazonSocial}</h1>
              <p className="text-xs text-gray-500 mt-0.5">RUC: {factura.emisorRuc}</p>
              <p className="text-xs text-gray-500">{factura.emisorDireccion}</p>
            </div>
          </div>
          <div className="sm:text-right">
            <span className="inline-block bg-cream-100 text-primary-900 font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">Factura</span>
            <p className="font-admin font-bold text-lg text-gray-900 mt-2">N° {factura.numeroFactura}</p>
            <p className="text-xs text-gray-500 mt-0.5">{fechaFormateada}</p>
            {factura.codigoPedido && (
              <p className="text-[10px] text-gray-400 mt-1 font-mono">Pedido: {factura.codigoPedido}</p>
            )}
          </div>
        </div>

        {/* Datos del comprador */}
        <div className="bg-cream-50/50 border border-primary-100/50 rounded-2xl p-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <User className="w-4 h-4 text-primary" />
            <h2 className="font-admin font-bold text-sm text-gray-900 uppercase tracking-wider">Datos del Cliente</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <span className="text-gray-500 text-xs block">Razón social / Nombre</span>
              <span className="font-semibold text-gray-800">{factura.razonSocialComprador}</span>
            </div>
            <div>
              <span className="text-gray-500 text-xs block">{factura.tipoIdentificacion}</span>
              <span className="font-semibold text-gray-800">{factura.numeroIdentificacion}</span>
            </div>
            {factura.direccionComprador && (
              <div>
                <span className="text-gray-500 text-xs block">Dirección</span>
                <span className="font-semibold text-gray-800">{factura.direccionComprador}</span>
              </div>
            )}
            {factura.correoComprador && (
              <div>
                <span className="text-gray-500 text-xs block">Correo</span>
                <span className="font-semibold text-gray-800">{factura.correoComprador}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tabla de productos */}
        <div className="overflow-x-auto mb-6">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-500">
                <th className="pb-3">Descripción</th>
                <th className="pb-3 text-center">Cant.</th>
                <th className="pb-3 text-right">P. Unit.</th>
                <th className="pb-3 text-center">IVA</th>
                <th className="pb-3 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {factura.detalles.map((det) => (
                <tr key={det.id}>
                  <td className="py-3 font-medium text-gray-800">{det.descripcion}</td>
                  <td className="py-3 text-center text-gray-600">{det.cantidad}</td>
                  <td className="py-3 text-right text-gray-600">${det.precioUnitario.toFixed(2)}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${det.tarifaIva === 0 ? 'bg-gray-100 text-gray-600' : 'bg-amber-100 text-amber-800'}`}>
                      {det.tarifaIva}%
                    </span>
                  </td>
                  <td className="py-3 text-right font-semibold text-gray-800">${det.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totales */}
        <div className="space-y-2 text-sm border-t border-gray-100 pt-5 max-w-xs ml-auto">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal IVA 0%:</span>
            <span className="font-semibold text-gray-800">${factura.subtotal0.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Subtotal IVA 15%:</span>
            <span className="font-semibold text-gray-800">${factura.subtotal15.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>IVA (15%):</span>
            <span className="font-semibold text-gray-800">${factura.totalIva.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-gray-200">
            <span className="font-admin font-black text-gray-900 text-base">TOTAL:</span>
            <span className="font-admin font-black text-2xl text-primary-900">${factura.total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-500 pt-1">
            <span>Forma de pago:</span>
            <span className="font-semibold uppercase">{factura.formaPago}</span>
          </div>
        </div>

        {/* Nota SRI (mientras no esté integrado) */}
        <div className="mt-8 pt-5 border-t border-gray-100">
          <p className="text-[10px] text-gray-400 text-center leading-relaxed">
            Documento interno de control. Este comprobante aún no constituye factura electrónica autorizada por el SRI.
          </p>
        </div>
      </div>
    </div>
  )
}