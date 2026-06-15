import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema } from '../../schemas'
import { useAuthStore } from '../../stores/authStore'
import api from '../../lib/axios'
import { Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'

type LoginForm = {
  correo: string
  contrasena: string
}

export const LoginPage = () => {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = async (data: LoginForm) => {
    setServerError(null)
    setLoading(true)

    // Auto-map simple "admin" or "repartidor" text to fake emails to satisfy email format validation
    let emailToSend = data.correo
    if (data.correo === 'admin') {
      emailToSend = 'admin@carniceria.com'
    } else if (data.correo === 'repartidor') {
      emailToSend = 'repartidor@carniceria.com'
    }

    try {
      const response = await api.post('/api/auth/login', {
        correo: emailToSend,
        contrasena: data.contrasena
      })
      const { token, rol } = response.data
      login(token, rol)

      if (rol === 'ROLE_ADMIN') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (err: any) {
      console.error(err)
      const errorMsg = err.response?.data?.mensaje || 'Error al iniciar sesión. Revisa tus credenciales.'
      setServerError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-grow flex items-center justify-center py-16 px-4 bg-cream-100">
        <div className="w-full max-w-md bg-white border border-primary-100/50 rounded-3xl p-8 shadow-sm flex flex-col items-center">

          {/* Lock circle icon */}
          <div className="w-14 h-14 bg-primary-50 text-primary-950 rounded-full flex items-center justify-center mb-4 shadow-inner">
            <Lock className="w-6 h-6" />
          </div>

          <h1 className="font-serif font-black text-2xl text-gray-900 mb-1">
            Panel Admin / Tienda
          </h1>
          <p className="text-gray-500 text-xs tracking-wider uppercase mb-8">
            Acceso restringido
          </p>

          {serverError && (
            <div className="w-full mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl flex items-start space-x-2 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-5">
            {/* Usuario / Correo */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Usuario
              </label>
              <input
                type="text"
                {...register('correo')}
                placeholder="correo@ejemplo.com"
                className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
              />
              {errors.correo && (
                <p className="text-red-600 text-xs mt-1.5 font-medium">{errors.correo.message}</p>
              )}
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('contrasena')}
                  placeholder="••••••••"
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

            {/* Ingresar Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg shadow-sm hover:shadow transition-all duration-200"
            >
              {loading ? 'Cargando...' : 'Ingresar'}
            </button>
          </form>

          {/* Registration link */}
          <div className="mt-6 text-center text-xs text-gray-500 font-medium">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="text-primary hover:underline font-bold">
              Regístrate aquí
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}