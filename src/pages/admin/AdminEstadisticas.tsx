import { useState } from 'react'
import { useVentasDashboard, useVentasTotalesAdmin } from '../../hooks/useAdmin'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, Calendar, AlertCircle } from 'lucide-react'

export const AdminEstadisticas = () => {
  // Rango por defecto: del primer día del mes actual hasta hoy.
  // Rango por defecto: del primer día del mes actual hasta hoy.
  const hoy = new Date()
  const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  const aISO = (d: Date) => d.toISOString().split('T')[0]

  const [inicio, setInicio] = useState(aISO(primerDiaMes))
  const [fin, setFin] = useState(aISO(hoy))

  // Fetch sales charts and totals
  const { data: salesData = [], isLoading: loadingChart } = useVentasDashboard(inicio, fin)
  const { data: totals, isLoading: loadingTotals, isError } = useVentasTotalesAdmin(inicio, fin)

  return (
    <div className="space-y-6">
      
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-admin font-black text-2xl text-gray-900">Análisis de Ventas</h1>
          <p className="text-xs text-gray-500 mt-1">Supervisa ingresos, ganancias brutas y rendimiento de transacciones.</p>
        </div>

        {/* Date Filters */}
        <div className="flex items-center space-x-2 bg-white border border-primary-100/40 px-3 py-2 rounded-xl shadow-sm text-xs font-semibold text-gray-600">
          <Calendar className="w-4 h-4 text-primary" />
          <input
            type="date"
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
            className="focus:outline-none"
          />
          <span>a</span>
          <input
            type="date"
            value={fin}
            onChange={(e) => setFin(e.target.value)}
            className="focus:outline-none"
          />
        </div>
      </div>

      {/* Loading totals states */}
      {loadingTotals ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map(n => <div key={n} className="h-24 bg-white rounded-2xl border border-gray-100"></div>)}
        </div>
      ) : isError || !totals ? (
        <div className="bg-red-50 text-red-800 p-4 rounded-xl flex items-center text-xs">
          <AlertCircle className="w-4 h-4 mr-2" /> Error al cargar los totales de ventas del periodo.
        </div>
      ) : (
        /* KPI Metrics Cards Grid */
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Revenue */}
          <div className="bg-white border border-primary-100/50 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Ingresos Totales</span>
            <span className="font-serif font-black text-xl text-gray-900 block mt-1">
              ${(totals?.totalIngresos ?? 0).toFixed(2)}
            </span>
          </div>

          {/* Margins */}
          <div className="bg-white border border-primary-100/50 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Ganancia Bruta</span>
            <span className="font-admin font-black text-xl text-primary-950 block mt-1">
              ${(totals?.gananciaBruta ?? 0).toFixed(2)}
            </span>
            <span className="text-[9px] text-green-700 font-bold mt-1 inline-block bg-green-50 px-1.5 py-0.5 rounded leading-none">
              Margen: 35.0%
            </span>
          </div>

          {/* Orders */}
          <div className="bg-white border border-primary-100/50 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Pedidos Realizados</span>
            <span className="font-serif font-black text-xl text-gray-900 block mt-1">
              {totals?.totalPedidos ?? 0}
            </span>
          </div>

          {/* Cashback Redimido */}
          <div className="bg-white border border-primary-100/50 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Cashback Redimido</span>
            <span className="font-admin font-black text-xl text-amber-700 block mt-1 font-mono">
              ${(totals?.cashbackRedimido ?? 0).toFixed(2)}
            </span>
          </div>
        </div>
      )}

      {/* Chart Panel */}
      <div className="bg-white border border-primary-100/50 rounded-3xl p-6 shadow-sm">
        <h2 className="font-admin font-bold text-lg text-gray-950 mb-6 flex items-center">
          <TrendingUp className="w-5 h-5 mr-2 text-primary" />
          Tendencia de Ingresos & Ganancia Bruta ($)
        </h2>

        {loadingChart ? (
          <div className="h-80 w-full bg-gray-50 rounded-2xl animate-pulse flex items-center justify-center text-xs text-gray-400">
            Cargando gráfico interactivo...
          </div>
        ) : salesData.length === 0 ? (
          <p className="text-center py-20 text-gray-500 text-sm">No hay registros de ventas para el intervalo de fechas seleccionado.</p>
        ) : (
          /* Recharts Interactive Area Chart Container */
          <div className="h-80 w-full pr-4 text-xs font-semibold">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#991b1b" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#991b1b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorGanancias" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#be123c" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#be123c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis 
                  dataKey="fecha" 
                  stroke="#9ca3af" 
                  tickLine={false} 
                  tickFormatter={(val) => {
                    if (!val || typeof val !== 'string') return ''
                    const parts = val.split('-')
                    return parts.length >= 3 ? `${parts[2]}/${parts[1]}` : val
                  }}
                />
                <YAxis stroke="#9ca3af" tickLine={false} />
                <Tooltip 
                  formatter={(value: any) => [`$${Number(value ?? 0).toFixed(2)}`, '']}
                  labelFormatter={(label) => `Fecha: ${label}`}
                  contentStyle={{ background: '#fff', border: '1px solid #fecdd3', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="totalIngresos" 
                  name="Ingresos" 
                  stroke="#991b1b" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#colorIngresos)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="gananciaBruta" 
                  name="Ganancia Bruta" 
                  stroke="#be123c" 
                  strokeWidth={1.5} 
                  fillOpacity={1} 
                  fill="url(#colorGanancias)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

    </div>
  )
}
