import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registroSchema } from '../../schemas'
import api from '../../lib/axios'
import { UserPlus, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'

type RegistroForm = {
  nombre: string
  apellido: string
  correo: string
  contrasena: string
  telefono?: string
  cedula: string
}

export const RegistroPage = () => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegistroForm>({
    resolver: zodResolver(registroSchema)
  })

  const onSubmit = async (data: RegistroForm) => {
    setServerError(null)
    setSuccessMsg(null)
    setLoading(true)

    try {
      const response = await api.post('/api/auth/registro', data)
      setSuccessMsg(response.data.mensaje || '¡Registro exitoso! Redirigiendo al ingreso...')
      setTimeout(() => {
        navigate('/login')
      }, 2500)
    } catch (err: any) {
      console.error(err)
      const errorMsg = err.response?.data?.mensaje || err.response?.data?.error || 'Error al registrarse. Intenta de nuevo.'
      setServerError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-grow flex items-center justify-center py-16 px-4 bg-cream-100">
        <div className="w-full max-w-lg bg-white border border-primary-100/50 rounded-3xl p-8 shadow-sm flex flex-col items-center">
          
          <div className="w-14 h-14 bg-primary-50 text-primary-950 rounded-full flex items-center justify-center mb-4 shadow-inner">
            <UserPlus className="w-6 h-6" />
          </div>

          <h1 className="font-serif font-black text-2xl text-gray-900 mb-1">
            Registro de Cliente
          </h1>
          <p className="text-gray-500 text-xs tracking-wider uppercase mb-8">
            Únete a Carnicería Sánchez y obtén cashback
          </p>

          {serverError && (
            <div className="w-full mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl flex items-start space-x-2 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {successMsg && (
            <div className="w-full mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-xl text-center text-sm font-semibold animate-pulse">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
            
            {/* Nombre & Apellido Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Nombre *
                </label>
                <input
                  type="text"
                  {...register('nombre')}
                  placeholder="Tu nombre"
                  className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                />
                {errors.nombre && (
                  <p className="text-red-600 text-xs mt-1.5 font-medium">{errors.nombre.message}</p>
                )}
              </div>
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Apellido *
                </label>
                <input
                  type="text"
                  {...register('apellido')}
                  placeholder="Tu apellido"
                  className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                />
                {errors.apellido && (
                  <p className="text-red-600 text-xs mt-1.5 font-medium">{errors.apellido.message}</p>
                )}
              </div>
            </div>

            {/* Correo */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Correo Electrónico *
              </label>
              <input
                type="email"
                {...register('correo')}
                placeholder="nombre@ejemplo.com"
                className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
              />
              {errors.correo && (
                <p className="text-red-600 text-xs mt-1.5 font-medium">{errors.correo.message}</p>
              )}
            </div>
              {/* Cédula */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Cédula *
              </label>
              <input
                type="text"
                {...register('cedula')}
                placeholder="0123456789"
                maxLength={10}
                className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
              />
              {errors.cedula && (
                <p className="text-red-600 text-xs mt-1.5 font-medium">{errors.cedula.message}</p>
              )}
            </div>
            {/* Teléfono */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Teléfono (Opcional)
              </label>
              <input
                type="tel"
                {...register('telefono')}
                placeholder="555-1234"
                className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
              />
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Contraseña *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('contrasena')}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full bg-cream-50 border border-primary-200/50 rounded-lg pl-4 pr-10 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.contrasena && (
                <p className="text-red-600 text-xs mt-1.5 font-medium">{errors.contrasena.message}</p>
              )}
            </div>

            {/* Registrarse Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg shadow-sm hover:shadow transition-all duration-200 mt-2"
            >
              {loading ? 'Registrando...' : 'Registrarse'}
            </button>

          </form>

          <div className="mt-6 text-center text-xs text-gray-500 font-medium">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-primary hover:underline font-bold">
              Inicia sesión aquí
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
