import { useState, useEffect } from 'react'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { Gift, Calendar, ArrowUpRight, ArrowDownLeft } from 'lucide-react'
import api from '../../lib/axios'

interface CashbackTx {
  fecha: string
  descripcion: string
  monto: number
  tipo: 'CREDITO' | 'DEBITO'
}

export const MiCashbackPage = () => {
  const [balance, setBalance] = useState(0)
  const [historial, setHistorial] = useState<CashbackTx[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isError, setIsError] = useState(false)

  useEffect(() => {
    let activo = true
    setIsLoading(true)
    setIsError(false)

    // Se consultan saldo e historial reales del backend en paralelo.
    Promise.all([
      api.get('/api/cashback/saldo'),
      api.get('/api/cashback/historial?page=0&size=50')
    ])
      .then(([saldoRes, histRes]) => {
        if (!activo) return
        setBalance(Number(saldoRes.data?.saldo) || 0)
        setHistorial(Array.isArray(histRes.data) ? histRes.data : [])
      })
      .catch((e) => {
        if (!activo) return
        console.error('Error al cargar el cashback:', e)
        setIsError(true)
      })
      .finally(() => {
        if (activo) setIsLoading(false)
      })

    return () => { activo = false }
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-grow w-full">
        {/* Title */}
        <div className="mb-10 text-left">
          <h1 className="font-serif font-black text-3xl text-gray-950 leading-tight mb-2">
            Mi Cashback
          </h1>
          <p className="text-gray-500 text-sm">
            Acumula el 1% de reembolso en todas tus compras entregadas y redímelo al instante en el checkout.
          </p>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

          {/* Left Column: Cashback Card (4 cols) */}
          <div className="md:col-span-4 bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 text-white rounded-3xl p-6 shadow-md relative overflow-hidden flex flex-col justify-between h-56">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-12 -translate-y-12"></div>

            <div className="flex items-center justify-between">
              <Gift className="w-8 h-8 opacity-80" />
              <span className="text-xs font-bold bg-white/20 uppercase px-2 py-0.5 rounded tracking-wide">
                Reembolso Activo
              </span>
            </div>

            <div>
              <span className="text-xs text-white/70 font-semibold block uppercase tracking-wider">Saldo Disponible</span>
              <span className="font-serif font-black text-4xl mt-1 block">
                {isLoading ? '...' : `$${balance.toFixed(2)}`}
              </span>
            </div>

            <div className="text-[10px] text-white/80 font-medium">
              1% acumulado por compras exitosas
            </div>
          </div>

          {/* Right Column: Transaction Logs (8 cols) */}
          <div className="md:col-span-8 bg-white border border-primary-100/50 rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif font-bold text-lg text-gray-950 mb-6">
              Historial de Transacciones
            </h2>

            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(n => <div key={n} className="h-16 bg-cream-50/60 rounded-xl animate-pulse"></div>)}
              </div>
            ) : isError ? (
              <p className="text-center py-10 text-red-600 text-sm">No se pudo cargar tu historial de cashback.</p>
            ) : historial.length === 0 ? (
              <p className="text-center py-10 text-gray-500 text-sm">Aún no registras movimientos en tu saldo.</p>
            ) : (
              <div className="space-y-4">
                {historial.map((tx, idx) => {
                  const isCredit = tx.tipo === 'CREDITO'
                  const formattedDate = new Date(tx.fecha).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })

                  return (
                    <div key={idx} className="flex justify-between items-center p-3.5 bg-cream-50/40 hover:bg-cream-50 border border-primary-200/20 rounded-xl transition-colors">
                      <div className="flex items-center space-x-3.5">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isCredit ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                        }`}>
                          {isCredit ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                        </div>
                        <div>
                          <h4 className="font-sans font-bold text-sm text-gray-800 leading-tight">
                            {tx.descripcion}
                          </h4>
                          <span className="text-[10px] text-gray-400 font-semibold flex items-center mt-1">
                            <Calendar className="w-3 h-3 mr-1" />
                            {formattedDate}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`font-serif font-black text-base ${
                          isCredit ? 'text-green-700' : 'text-red-700'
                        }`}>
                          {isCredit ? '+' : '-'}${tx.monto.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}