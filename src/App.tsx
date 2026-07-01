import { Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { ProtectedRoute } from './components/ProtectedRoute'

// Public Pages — carga normal (son lo primero que ve cualquier visitante,
// no conviene diferirlas porque retrasaría la pantalla inicial).
import { HomePage } from './pages/public/HomePage'
import { CatalogoPage } from './pages/public/CatalogoPage'
import { CategoriaPage } from './pages/public/CategoriaPage'
import { ProductoPage } from './pages/public/ProductoPage'
import { CarritoPage } from './pages/public/CarritoPage'
import { CheckoutPage } from './pages/public/CheckoutPage'
import { SeguimientoPage } from './pages/public/SeguimientoPage'
import { ContactPage } from './pages/public/ContactPage'
import { LoginPage } from './pages/public/LoginPage'
import { RegistroPage } from './pages/public/RegistroPage'

// Client Protected Pages — lazy: solo las usa un cliente con sesión iniciada.
const MiCuentaPage = lazy(() => import('./pages/client/MiCuentaPage').then(m => ({ default: m.MiCuentaPage })))
const MisPedidosPage = lazy(() => import('./pages/client/MisPedidosPage').then(m => ({ default: m.MisPedidosPage })))
const DetallePedidoPage = lazy(() => import('./pages/client/DetallePedidoPage').then(m => ({ default: m.DetallePedidoPage })))
const MiCashbackPage = lazy(() => import('./pages/client/MiCashbackPage').then(m => ({ default: m.MiCashbackPage })))

// Admin Protected Pages — lazy: solo las usa el administrador. Un cliente
// normal nunca descarga este código, lo que aligera su carga inicial.
const AdminVistaFactura = lazy(() => import('./pages/admin/AdminVistaFactura').then(m => ({ default: m.AdminVistaFactura })))
const AdminFacturas = lazy(() => import('./pages/admin/AdminFacturas').then(m => ({ default: m.AdminFacturas })))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout').then(m => ({ default: m.AdminLayout })))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })))
const AdminPedidos = lazy(() => import('./pages/admin/AdminPedidos').then(m => ({ default: m.AdminPedidos })))
const AdminDetallePedido = lazy(() => import('./pages/admin/AdminDetallePedido').then(m => ({ default: m.AdminDetallePedido })))
const AdminProductos = lazy(() => import('./pages/admin/AdminProductos').then(m => ({ default: m.AdminProductos })))
const AdminCrearProducto = lazy(() => import('./pages/admin/AdminCrearProducto').then(m => ({ default: m.AdminCrearProducto })))
const AdminCategorias = lazy(() => import('./pages/admin/AdminCategorias').then(m => ({ default: m.AdminCategorias })))
const AdminInventario = lazy(() => import('./pages/admin/AdminInventario').then(m => ({ default: m.AdminInventario })))
const AdminClientes = lazy(() => import('./pages/admin/AdminClientes').then(m => ({ default: m.AdminClientes })))
const AdminEstadisticas = lazy(() => import('./pages/admin/AdminEstadisticas').then(m => ({ default: m.AdminEstadisticas })))

// Spinner mostrado mientras se descarga el "chunk" de una página diferida.
const PageLoader = () => (
  <div className="flex items-center justify-center py-32">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
  </div>
)

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/catalogo" element={<CatalogoPage />} />
        <Route path="/catalogo/:categoriaSlug" element={<CategoriaPage />} />
        <Route path="/producto/:id" element={<ProductoPage />} />
        <Route path="/carrito" element={<CarritoPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/seguimiento/:codigo" element={<SeguimientoPage />} />
        <Route path="/contactanos" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegistroPage />} />

        {/* Protected Routes — ROLE_CUSTOMER */}
        <Route element={<ProtectedRoute allowedRoles={['ROLE_CUSTOMER']} />}>
          <Route path="/mi-cuenta" element={<MiCuentaPage />} />
          <Route path="/mis-pedidos" element={<MisPedidosPage />} />
          <Route path="/mis-pedidos/:id" element={<DetallePedidoPage />} />
          <Route path="/mi-cashback" element={<MiCashbackPage />} />
        </Route>

        {/* Protected Routes — ROLE_ADMIN */}
        <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="pedidos" element={<AdminPedidos />} />
            <Route path="pedidos/:id" element={<AdminDetallePedido />} />
            <Route path="productos" element={<AdminProductos />} />
            <Route path="productos/nuevo" element={<AdminCrearProducto />} />
            <Route path="productos/editar/:id" element={<AdminCrearProducto />} />
            <Route path="categorias" element={<AdminCategorias />} />
            <Route path="inventario" element={<AdminInventario />} />
            <Route path="clientes" element={<AdminClientes />} />
            <Route path="estadisticas" element={<AdminEstadisticas />} />
            <Route path="facturas" element={<AdminFacturas />} />
            <Route path="facturas/:id" element={<AdminVistaFactura />} />
          </Route>
        </Route>

        {/* Redirect fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App