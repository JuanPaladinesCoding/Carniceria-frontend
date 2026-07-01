import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { useCartStore } from '../stores/cartStore'
import { ShoppingCart, User, LogOut, Menu, X, Beef } from 'lucide-react'
import { useState } from 'react'

export const Header = () => {
  const { token, rol, logout } = useAuthStore()
  const { items } = useCartStore()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const cartCount = items.length

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? "bg-primary text-white px-4 py-2 rounded-md font-medium shadow-sm transition-all duration-200"
      : "text-gray-700 hover:text-primary px-3 py-2 rounded-md font-medium transition-all duration-200"

  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? "bg-primary text-white block px-3 py-2 rounded-md text-base font-medium"
      : "text-gray-700 hover:bg-cream-200 block px-3 py-2 rounded-md text-base font-medium"

  return (
    <header className="sticky top-0 z-50 glassmorphism shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 flex-shrink-0 group">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white shadow-md transform group-hover:scale-105 transition-transform duration-200">
              <Beef className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-black text-lg leading-tight tracking-tight text-primary-900 group-hover:text-primary-700 transition-colors">
                Carnicería
              </span>
              <span className="font-sans font-bold text-xs tracking-wider text-gray-500 uppercase leading-none">
                CARNITAS
              </span>
            </div>
          </Link>

          {/* Navigation - Desktop */}
          <nav className="hidden md:flex space-x-4 items-center">
            <NavLink to="/" end className={navLinkClass}>
              Inicio
            </NavLink>
            <NavLink to="/catalogo" className={navLinkClass}>
              Catálogo
            </NavLink>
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
            {/* User Account / Login */}
            {token ? (
              <div className="relative group">
                <button className="flex items-center space-x-1 text-gray-700 hover:text-primary transition-colors focus:outline-none">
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
              <Link
                to="/login"
                className="flex items-center space-x-1 text-gray-700 hover:text-primary transition-colors"
              >
                <User className="w-5 h-5" />
                <span className="text-sm font-medium">Ingresar</span>
              </Link>
            )}

            {/* Shopping Cart */}
            <Link
              to="/carrito"
              className="relative p-2 text-gray-700 hover:text-primary transition-colors hover:scale-105 duration-200"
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
            {/* Shopping Cart (Mobile always visible) */}
            <Link to="/carrito" className="relative p-2 text-gray-700 hover:text-primary">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-primary rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-700 hover:text-primary p-2 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-2 pt-2 pb-4 space-y-1 shadow-inner">
          <NavLink to="/" end className={mobileNavLinkClass} onClick={() => setMobileMenuOpen(false)}>
            Inicio
          </NavLink>
          <NavLink to="/catalogo" className={mobileNavLinkClass} onClick={() => setMobileMenuOpen(false)}>
            Catálogo
          </NavLink>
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
