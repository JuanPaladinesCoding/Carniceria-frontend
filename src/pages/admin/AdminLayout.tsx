import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import {
  LayoutDashboard,
  ShoppingBag,
  Beef,
  FolderTree,
  Scale,
  Users,
  BarChart3,
  FileText,
  Store,
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'

export const AdminLayout = () => {
  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-primary text-white shadow'
        : 'text-gray-300 hover:bg-red-950/40 hover:text-white'
    }`

  const sidebarLinks = [
    { to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/pedidos', label: 'Pedidos', icon: ShoppingBag },
    { to: '/admin/facturas', label: 'Facturas', icon: FileText },
    { to: '/admin/productos', label: 'Productos', icon: Beef },
    { to: '/admin/categorias', label: 'Categorías', icon: FolderTree },
    { to: '/admin/inventario', label: 'Inventario / Mermas', icon: Scale },
    { to: '/admin/clientes', label: 'Clientes', icon: Users },
    { to: '/admin/estadisticas', label: 'Estadísticas Ventas', icon: BarChart3 }
  ]

  return (
    <div className="flex h-screen bg-gray-100 font-sans overflow-hidden">
      
      {/* Sidebar - Desktop (Dark Burgundy Theme) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-red-950 text-white flex-shrink-0 border-r border-red-900/40">
        {/* Brand header */}
        <div className="h-16 flex items-center px-6 border-b border-red-900/40">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white shadow-md">
              <Beef className="w-5 h-5" />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-serif font-black text-base leading-tight tracking-tight text-cream-200">
                CARNITAS Admin
              </span>
              <span className="font-sans font-bold text-[9px] tracking-wider text-red-400 uppercase leading-none">
                Carnicería
              </span>
            </div>
          </Link>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-grow py-6 px-4 space-y-1.5 overflow-y-auto">
          {sidebarLinks.map((link) => {
            const Icon = link.icon
            return (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-red-900/40 space-y-1">
          <Link
            to="/"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-300 hover:bg-red-950/40 hover:text-white transition-all"
          >
            <Store className="w-4 h-4" />
            <span>Tienda Pública</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-950/60 hover:text-red-300 transition-all text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-red-950 text-white flex flex-col transform transition-transform duration-300 ease-in-out lg:hidden ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-red-900/40">
          <div className="flex items-center space-x-3">
            <Beef className="w-5 h-5 text-primary-400" />
            <span className="font-serif font-black text-base text-cream-200">Sánchez Admin</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="text-gray-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-grow py-6 px-4 space-y-1.5 overflow-y-auto" onClick={() => setSidebarOpen(false)}>
          {sidebarLinks.map((link) => {
            const Icon = link.icon
            return (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="p-4 border-t border-red-900/40 space-y-1">
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-300 hover:bg-red-950/40 hover:text-white transition-all"
          >
            <Store className="w-4 h-4" />
            <span>Tienda Pública</span>
          </Link>
          <button
            onClick={() => {
              setSidebarOpen(false)
              handleLogout()
            }}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-950/60 hover:text-red-300 transition-all text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col overflow-hidden">
        
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-30">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-gray-500 hover:text-gray-700"
              aria-label="Abrir menú"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-sm font-bold text-gray-500 ml-2 lg:ml-0 uppercase tracking-widest">
              Panel de Administración
            </h2>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <span className="block text-xs font-bold text-gray-700">Administrador</span>
              <span className="block text-[10px] text-gray-400 font-semibold font-mono">admin@carniceria.com</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
              AD
            </div>
          </div>
        </header>

        {/* Child Router Outlet */}
        <main className="flex-grow p-6 overflow-y-auto bg-gray-50">
          <Outlet />
        </main>

      </div>
    </div>
  )
}