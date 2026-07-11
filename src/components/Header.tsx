import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { useCartStore } from '../stores/cartStore'
import { useCategorias, useProductosPorCategoria } from '../hooks/useCatalogo'
import { ShoppingCart, User, LogOut, Menu, X, Beef } from 'lucide-react'
import { useState, useEffect } from 'react'

/**
 * Panel desplegable blanco que muestra los productos de una categoría.
 * Solo pide los productos al backend cuando la categoría está "activa"
 * (el cursor está encima), gracias al `enabled: !!categoriaId` del hook.
 */
const CategoriaDropdown = ({ categoriaId }: { categoriaId: number }) => {
  const { data: productPage, isLoading } = useProductosPorCategoria(categoriaId, 0)
  const productos = productPage?.content || []

  return (
    <div className="absolute left-1/2 -translate-x-1/2 top-full pt-4 w-64 z-50">
      <div className="bg-white rounded-xl shadow-2xl border border-gray-100 py-3 overflow-hidden">
        {isLoading ? (
          <div className="px-5 py-3 space-y-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-4 bg-gray-100 rounded animate-pulse"></div>
            ))}
          </div>
        ) : productos.length === 0 ? (
          <p className="px-5 py-3 text-sm text-gray-400">No hay productos aún.</p>
        ) : (
          <ul>
            {productos.map((prod) => (
              <li key={prod.id}>
                <Link
                  to={`/producto/${prod.id}`}
                  className="block px-5 py-2 text-sm text-gray-700 hover:bg-cream-100 hover:text-primary transition-colors"
                >
                  {prod.nombre}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export const Header = () => {
  const { token, rol, logout } = useAuthStore()
  const { items } = useCartStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hoveredCat, setHoveredCat] = useState<number | null>(null)

  const { data: categorias = [] } = useCategorias()
  const cartCount = items.length

  // El header es transparente solo en la home Y cuando no se ha hecho scroll.
  // En cualquier otra página, o al bajar, se vuelve sólido para seguir legible.
  const isHome = location.pathname === '/'
  const transparent = isHome && !scrolled

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // Clase de los enlaces según si el header está en modo transparente o sólido.
  const linkColor = transparent
    ? 'text-white/90 hover:text-white'
    : 'text-gray-700 hover:text-primary'

  // Mismo estilo tipográfico que el título "Nuestros Productos":
  // font-display, peso black, mayúsculas, un escalón más grande.
  const navTypography = 'font-display font-black uppercase text-base tracking-wide'

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `${isActive ? 'text-primary' : linkColor} ${navTypography} px-2 py-1 transition-colors duration-200`

  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'bg-primary text-white block px-3 py-2 rounded-md text-base font-medium'
      : 'text-gray-700 hover:bg-cream-200 block px-3 py-2 rounded-md text-base font-medium'

  return (
    <header
      className={`${isHome ? 'fixed' : 'sticky'} top-0 left-0 right-0 z-50 transition-all duration-300 ${
        transparent ? 'bg-transparent' : 'glassmorphism shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 flex-shrink-0 group">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white shadow-md transform group-hover:scale-105 transition-transform duration-200">
              <Beef className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span
                className={`font-serif font-black text-lg leading-tight tracking-tight transition-colors ${
                  transparent ? 'text-white' : 'text-primary-900 group-hover:text-primary-700'
                }`}
              >
                Carnicería
              </span>
              <span
                className={`font-sans font-bold text-xs tracking-wider uppercase leading-none ${
                  transparent ? 'text-cream-100' : 'text-gray-500'
                }`}
              >
                CARNITAS
              </span>
            </div>
          </Link>

          {/* Navigation - Desktop */}
          <nav className="hidden md:flex space-x-5 items-center">
            <NavLink to="/" end className={navLinkClass}>
              Inicio
            </NavLink>

            {/* Categorías reales del backend, cada una con su desplegable */}
            {categorias.map((cat) => (
              <div
                key={cat.id}
                className="relative"
                onMouseEnter={() => setHoveredCat(cat.id)}
                onMouseLeave={() => setHoveredCat(null)}
              >
                <button
                  onClick={() => navigate(`/catalogo/${cat.slug}`)}
                  className={`${linkColor} ${navTypography} px-2 py-1 transition-colors duration-200`}
                >
                  {cat.nombre}
                </button>
                {hoveredCat === cat.id && <CategoriaDropdown categoriaId={cat.id} />}
              </div>
            ))}

            <NavLink to="/contactanos" className={navLinkClass}>
              Contáctanos
            </NavLink>

            {rol === 'ROLE_ADMIN' ? (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            ) : (
              rol === 'ROLE_CUSTOMER' && (
                <NavLink to="/mis-pedidos" className={navLinkClass}>
                  Mis Pedidos
                </NavLink>
              )
            )}
          </nav>

          {/* Actions - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {token ? (
              <div className="relative group">
                <button className={`flex items-center space-x-1 transition-colors focus:outline-none ${linkColor}`}>
                  <User className="w-5 h-5" />
                  <span className="text-sm font-medium">Mi Cuenta</span>
                </button>
                <div className="absolute right-0 top-full pt-2 w-48 hidden group-hover:block transition-all duration-200">
                  <div className="bg-white border border-gray-100 rounded-md shadow-lg py-1">
                    {rol === 'ROLE_CUSTOMER' && (
                      <>
                        <Link to="/mi-cuenta" className="block px-4 py-2 text-sm text-gray-700 hover:bg-cream-100">
                          Mi Perfil
                        </Link>
                        <Link to="/mis-pedidos" className="block px-4 py-2 text-sm text-gray-700 hover:bg-cream-100">
                          Historial de Pedidos
                        </Link>
                        <Link to="/mi-cashback" className="block px-4 py-2 text-sm text-gray-700 hover:bg-cream-100">
                          Mi Cashback
                        </Link>
                        <hr className="my-1 border-gray-100" />
                      </>
                    )}
                    {rol === 'ROLE_ADMIN' && (
                      <>
                        <Link to="/admin" className="block px-4 py-2 text-sm text-gray-700 hover:bg-cream-100">
                          Dashboard Admin
                        </Link>
                        <hr className="my-1 border-gray-100" />
                      </>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link to="/login" className={`flex items-center space-x-1 transition-colors ${linkColor}`}>
                <User className="w-5 h-5" />
                <span className="text-sm font-medium">Ingresar</span>
              </Link>
            )}

            {/* Shopping Cart */}
            <Link
              to="/carrito"
              className={`relative p-2 transition-colors hover:scale-105 duration-200 ${linkColor}`}
            >
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-primary rounded-full animate-pulse">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile Menu button */}
          <div className="flex items-center space-x-4 md:hidden">
            <Link to="/carrito" className={`relative p-2 ${linkColor}`}>
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-primary rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 focus:outline-none ${linkColor}`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-2 pt-2 pb-4 space-y-1 shadow-inner max-h-[80vh] overflow-y-auto">
          <NavLink to="/" end className={mobileNavLinkClass} onClick={() => setMobileMenuOpen(false)}>
            Inicio
          </NavLink>

          {/* Categorías en el menú móvil (llevan al catálogo filtrado) */}
          {categorias.map((cat) => (
            <NavLink
              key={cat.id}
              to={`/catalogo/${cat.slug}`}
              className={mobileNavLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              {cat.nombre}
            </NavLink>
          ))}

          <NavLink to="/contactanos" className={mobileNavLinkClass} onClick={() => setMobileMenuOpen(false)}>
            Contáctanos
          </NavLink>

          {token ? (
            <>
              {rol === 'ROLE_ADMIN' ? (
                <NavLink to="/admin" className={mobileNavLinkClass} onClick={() => setMobileMenuOpen(false)}>
                  Panel Administración
                </NavLink>
              ) : (
                <>
                  <NavLink to="/mi-cuenta" className={mobileNavLinkClass} onClick={() => setMobileMenuOpen(false)}>
                    Mi Perfil
                  </NavLink>
                  <NavLink to="/mis-pedidos" className={mobileNavLinkClass} onClick={() => setMobileMenuOpen(false)}>
                    Historial de Pedidos
                  </NavLink>
                  <NavLink to="/mi-cashback" className={mobileNavLinkClass} onClick={() => setMobileMenuOpen(false)}>
                    Mi Cashback
                  </NavLink>
                </>
              )}
              <hr className="my-2 border-gray-100" />
              <button
                onClick={() => {
                  handleLogout()
                  setMobileMenuOpen(false)
                }}
                className="w-full text-left flex items-center px-3 py-2 text-base font-medium text-red-600 rounded-md hover:bg-red-50"
              >
                <LogOut className="w-5 h-5 mr-2" />
                Cerrar Sesión
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-cream-100"
              onClick={() => setMobileMenuOpen(false)}
            >
              Ingresar / Registrarse
            </Link>
          )}
        </div>
      )}
    </header>
  )
}