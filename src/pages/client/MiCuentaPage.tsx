import { useState, useEffect } from 'react'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { useAuthStore } from '../../stores/authStore'
import api from '../../lib/axios'
import { User, Mail, ShieldAlert, CheckCircle } from 'lucide-react'

export const MiCuentaPage = () => {
  const { token } = useAuthStore()

  const [profile, setProfile] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    telefono: ''
  })
  const [passwordForm, setPasswordForm] = useState({
    contrasenaActual: '',
    nuevaContrasena: '',
    confirmarContrasena: ''
  })

  const [loadingProfile, setLoadingProfile] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const [profileSuccess, setProfileSuccess] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  // Cargar el perfil REAL del backend al montar (usa el token de la sesión).
  useEffect(() => {
    if (!token) return
    api.get('/api/usuarios/perfil')
      .then((r) => {
        const p = r.data
        setProfile({
          nombre: p.nombre || '',
          apellido: p.apellido || '',
          correo: p.correo || '',
          telefono: p.telefono || ''
        })
      })
      .catch((e) => {
        console.error('No se pudo cargar el perfil:', e)
        setProfileError('No se pudieron cargar tus datos. Recarga la página.')
      })
      .finally(() => setLoadingProfile(false))
  }, [token])

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileError(null)
    setProfileSuccess(false)
    setSavingProfile(true)
    try {
      // PUT /api/usuarios/perfil — guarda en la base de datos de verdad.
      const r = await api.put('/api/usuarios/perfil', {
        nombre: profile.nombre,
        apellido: profile.apellido,
        telefono: profile.telefono
      })
      const p = r.data
      setProfile({
        nombre: p.nombre || '',
        apellido: p.apellido || '',
        correo: p.correo || '',
        telefono: p.telefono || ''
      })
      setProfileSuccess(true)
      setTimeout(() => setProfileSuccess(false), 3000)
    } catch (err: any) {
      console.error(err)
      setProfileError(err.response?.data?.mensaje || 'No se pudieron guardar los cambios. Intenta de nuevo.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError(null)
    setPasswordSuccess(false)

    // Validaciones de cliente (el backend también las valida)
    if (passwordForm.nuevaContrasena.length < 8) {
      setPasswordError('La nueva contraseña debe tener al menos 8 caracteres')
      return
    }
    if (passwordForm.nuevaContrasena !== passwordForm.confirmarContrasena) {
      setPasswordError('Las contraseñas nuevas no coinciden')
      return
    }

    setSavingPassword(true)
    try {
      // PUT /api/usuarios/contrasena — el backend verifica la contraseña actual.
      await api.put('/api/usuarios/contrasena', {
        contrasenaActual: passwordForm.contrasenaActual,
        contrasenaNueva: passwordForm.nuevaContrasena
      })
      setPasswordSuccess(true)
      setPasswordForm({ contrasenaActual: '', nuevaContrasena: '', confirmarContrasena: '' })
      setTimeout(() => setPasswordSuccess(false), 3000)
    } catch (err: any) {
      console.error(err)
      // El backend devuelve 400 con mensaje (p.ej. "La contraseña actual es incorrecta.")
      setPasswordError(err.response?.data?.mensaje || 'No se pudo cambiar la contraseña. Intenta de nuevo.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-grow w-full">
        {/* Title */}
        <div className="mb-10 text-left">
          <h1 className="font-serif font-black text-3xl text-gray-950 leading-tight mb-2">
            Mi Perfil
          </h1>
          <p className="text-gray-500 text-sm">
            Administra tus datos personales de envío, número de teléfono y cambia tu contraseña.
          </p>
        </div>

        {/* Layout split grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

          {/* Edit Profile Column (7 cols) */}
          <div className="md:col-span-7 bg-white border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif font-bold text-lg text-gray-950 mb-6 flex items-center">
              <User className="w-5 h-5 mr-2 text-primary" />
              Datos Personales
            </h2>

            {profileSuccess && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 rounded-lg flex items-center text-xs font-semibold">
                <CheckCircle className="w-4 h-4 mr-2" />
                ¡Tus datos han sido actualizados con éxito!
              </div>
            )}

            {profileError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg flex items-center text-xs font-semibold">
                <ShieldAlert className="w-4 h-4 mr-2 flex-shrink-0" />
                {profileError}
              </div>
            )}

            {loadingProfile ? (
              <p className="text-sm text-gray-400 py-8 text-center">Cargando tus datos...</p>
            ) : (
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Nombre
                    </label>
                    <input
                      type="text"
                      value={profile.nombre}
                      onChange={(e) => setProfile({ ...profile, nombre: e.target.value })}
                      className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Apellido
                    </label>
                    <input
                      type="text"
                      value={profile.apellido}
                      onChange={(e) => setProfile({ ...profile, apellido: e.target.value })}
                      className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    value={profile.correo}
                    disabled
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-500 cursor-not-allowed"
                  />
                  <span className="text-[10px] text-gray-400 mt-1 block">El correo electrónico no puede ser modificado.</span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    value={profile.telefono}
                    onChange={(e) => setProfile({ ...profile, telefono: e.target.value })}
                    placeholder="Sin registrar"
                    className="w-full bg-cream-50 border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full bg-primary hover:bg-primary-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg shadow-sm hover:shadow transition-all text-sm"
                >
                  {savingProfile ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </form>
            )}
          </div>

          {/* Change Password Column (5 cols) */}
          <div className="md:col-span-5 bg-cream-50/55 border border-primary-100 rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif font-bold text-lg text-gray-950 mb-6 flex items-center">
              <Mail className="w-5 h-5 mr-2 text-primary" />
              Cambiar Contraseña
            </h2>

            {passwordSuccess && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 rounded-lg flex items-center text-xs font-semibold">
                <CheckCircle className="w-4 h-4 mr-2" />
                ¡Contraseña cambiada exitosamente!
              </div>
            )}

            {passwordError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg flex items-center text-xs font-semibold">
                <ShieldAlert className="w-4 h-4 mr-2 flex-shrink-0" />
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Contraseña Actual
                </label>
                <input
                  type="password"
                  value={passwordForm.contrasenaActual}
                  onChange={(e) => setPasswordForm({ ...passwordForm, contrasenaActual: e.target.value })}
                  placeholder="••••••••"
                  className="w-full bg-white border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Nueva Contraseña
                </label>
                <input
                  type="password"
                  value={passwordForm.nuevaContrasena}
                  onChange={(e) => setPasswordForm({ ...passwordForm, nuevaContrasena: e.target.value })}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full bg-white border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Confirmar Contraseña
                </label>
                <input
                  type="password"
                  value={passwordForm.confirmarContrasena}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmarContrasena: e.target.value })}
                  placeholder="Repite la nueva contraseña"
                  className="w-full bg-white border border-primary-200/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="w-full bg-primary hover:bg-primary-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg shadow-sm hover:shadow transition-all text-sm"
              >
                {savingPassword ? 'Cambiando...' : 'Cambiar Contraseña'}
              </button>
            </form>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}