// src/lib/mockData.ts
import type { Categoria, Producto, Pedido, EstadoPedido } from '../types'

// Helper to generate UUIDs
const uuid = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)

const DEFAULT_CATEGORIAS: Categoria[] = [
  { id: 1, nombre: 'Res', slug: 'res', descripcion: 'Carnes premium de res, cortes tiernos y jugosos', activo: true },
  { id: 2, nombre: 'Cerdo', slug: 'cerdo', descripcion: 'Cortes seleccionados de carne de cerdo', activo: true },
  { id: 3, nombre: 'Pollo', slug: 'pollo', descripcion: 'Pollo fresco y empanizados artesanales', activo: true },
  { id: 4, nombre: 'Embutidos', slug: 'embutidos', descripcion: 'Embutidos artesanales y curados premium', activo: true }
]

const DEFAULT_PRODUCTOS: Producto[] = [
  {
    id: 'prod-molida-res',
    nombre: 'Carne Molida de Res',
    descripcion: 'Carne molida fresca de primera calidad, ideal para hamburguesas, tacos y guisos. Baja en grasa.',
    sku: 'RES-MOLI-001',
    imagenUrl: 'https://images.unsplash.com/photo-1588168333986-5078647a52e8?auto=format&fit=crop&q=80&w=600',
    tipoUnidad: 'LIBRA',
    precioVenta: 4.50,
    stockActual: 50.0,
    stockMinimo: 10.0,
    activo: true,
    categoria: DEFAULT_CATEGORIAS[0]
  },
  {
    id: 'prod-bistec-res',
    nombre: 'Bistec de Res',
    descripcion: 'Corte premium de res, tierno y jugoso. Perfecto para la parrilla o el sartén. Corte grueso.',
    sku: 'RES-BIST-002',
    imagenUrl: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=600',
    tipoUnidad: 'LIBRA',
    precioVenta: 7.99,
    stockActual: 30.0,
    stockMinimo: 8.0,
    activo: true,
    categoria: DEFAULT_CATEGORIAS[0]
  },
  {
    id: 'prod-costillas-res',
    nombre: 'Costillas de Res',
    descripcion: 'Costillas jugosas con abundante carne, ideales para asado lento o estofado. Sabor inigualable.',
    sku: 'RES-COST-003',
    imagenUrl: '',
    tipoUnidad: 'LIBRA',
    precioVenta: 6.80,
    stockActual: 25.0,
    stockMinimo: 5.0,
    activo: true,
    categoria: DEFAULT_CATEGORIAS[0]
  },
  {
    id: 'prod-chuleta-cerdo',
    nombre: 'Chuleta de Cerdo',
    descripcion: 'Chuletas frescas de cerdo, perfectas para freír o asar con sazón. Seleccionadas diariamente.',
    sku: 'CER-CHUL-001',
    imagenUrl: 'https://images.unsplash.com/photo-1602489114002-6b40fa1227d1?auto=format&fit=crop&q=80&w=600',
    tipoUnidad: 'LIBRA',
    precioVenta: 5.50,
    stockActual: 40.0,
    stockMinimo: 8.0,
    activo: true,
    categoria: DEFAULT_CATEGORIAS[1]
  },
  {
    id: 'prod-jamon-serrano',
    nombre: 'Jamón Serrano',
    descripcion: 'Jamón curado de alta calidad, loncheado fino para máximo sabor. Paquete de 200g.',
    sku: 'EMB-JAMS-001',
    imagenUrl: 'https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&q=80&w=600',
    tipoUnidad: 'UNIDAD',
    precioVenta: 12.99,
    stockActual: 30.0,
    stockMinimo: 5.0,
    activo: true,
    categoria: DEFAULT_CATEGORIAS[3]
  },
  {
    id: 'prod-mortadela-italiana',
    nombre: 'Mortadela Italiana',
    descripcion: 'Mortadela italiana con aceitunas y pistachos. Textura suave y sabor inconfundible. 300g.',
    sku: 'EMB-MORT-002',
    imagenUrl: 'https://images.unsplash.com/photo-1629742429406-8d594045f2a9?auto=format&fit=crop&q=80&w=600',
    tipoUnidad: 'UNIDAD',
    precioVenta: 6.75,
    stockActual: 40.0,
    stockMinimo: 5.0,
    activo: true,
    categoria: DEFAULT_CATEGORIAS[3]
  },
  {
    id: 'prod-pepperoni-premium',
    nombre: 'Pepperoni Premium',
    descripcion: 'Pepperoni estilo americano, picante y aromático. Cortado en rodajas finas. Paquete de 150g.',
    sku: 'EMB-PEPP-003',
    imagenUrl: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&q=80&w=600',
    tipoUnidad: 'UNIDAD',
    precioVenta: 7.99,
    stockActual: 5.0,
    stockMinimo: 10.0, // Stock bajo
    activo: true,
    categoria: DEFAULT_CATEGORIAS[3]
  }
]

export const initializeMockDB = () => {
  if (!localStorage.getItem('cs_categorias')) {
    localStorage.setItem('cs_categorias', JSON.stringify(DEFAULT_CATEGORIAS))
  }
  if (!localStorage.getItem('cs_productos')) {
    localStorage.setItem('cs_productos', JSON.stringify(DEFAULT_PRODUCTOS))
  }
  if (!localStorage.getItem('cs_pedidos')) {
    localStorage.setItem('cs_pedidos', JSON.stringify([]))
  }
  if (!localStorage.getItem('cs_mermas')) {
    localStorage.setItem('cs_mermas', JSON.stringify([]))
  }
  if (!localStorage.getItem('cs_cashback_balance')) {
    localStorage.setItem('cs_cashback_balance', '15.50') // Saldo inicial para demo
  }
  if (!localStorage.getItem('cs_cashback_historial')) {
    localStorage.setItem('cs_cashback_historial', JSON.stringify([
      { fecha: '2026-05-28T14:20:00', descripcion: 'Acumulado por pedido PED-20260528-0021', monto: 3.50, tipo: 'CREDITO' },
      { fecha: '2026-06-01T10:15:00', descripcion: 'Redimido en pedido PED-20260601-0044', monto: -5.00, tipo: 'DEBITO' },
      { fecha: '2026-06-04T18:30:00', descripcion: 'Acumulado por pedido PED-20260604-0012', monto: 2.75, tipo: 'CREDITO' }
    ]))
  }
  if (!localStorage.getItem('cs_usuarios')) {
    localStorage.setItem('cs_usuarios', JSON.stringify([
      { id: '1', nombre: 'Juan', apellido: 'Pérez', correo: 'juan@cliente.com', contrasena: 'cliente123', telefono: '555-9876', cashback: 15.50 },
      { id: '2', nombre: 'María', apellido: 'Gómez', correo: 'maria@cliente.com', contrasena: 'cliente123', telefono: '555-4321', cashback: 8.20 }
    ]))
  }
}

// Get data helpers
export const getMockCategorias = (): Categoria[] => {
  initializeMockDB()
  return JSON.parse(localStorage.getItem('cs_categorias') || '[]')
}

export const getMockProductos = (): Producto[] => {
  initializeMockDB()
  return JSON.parse(localStorage.getItem('cs_productos') || '[]')
}

export const getMockPedidos = (): Pedido[] => {
  initializeMockDB()
  return JSON.parse(localStorage.getItem('cs_pedidos') || '[]')
}

export const getMockMermas = () => {
  initializeMockDB()
  return JSON.parse(localStorage.getItem('cs_mermas') || '[]')
}

export const getMockUsuarios = () => {
  initializeMockDB()
  return JSON.parse(localStorage.getItem('cs_usuarios') || '[]')
}

// Write data helpers
export const saveMockCategorias = (data: Categoria[]) => localStorage.setItem('cs_categorias', JSON.stringify(data))
export const saveMockProductos = (data: Producto[]) => localStorage.setItem('cs_productos', JSON.stringify(data))
export const saveMockPedidos = (data: Pedido[]) => localStorage.setItem('cs_pedidos', JSON.stringify(data))
export const saveMockMermas = (data: any[]) => localStorage.setItem('cs_mermas', JSON.stringify(data))
export const saveMockUsuarios = (data: any[]) => localStorage.setItem('cs_usuarios', JSON.stringify(data))

// Request Handling Simulator
export const handleMockRequest = async (url: string, method: string, body?: any): Promise<any> => {
  initializeMockDB()
  const cleanUrl = url.replace(/^\/api/, '')

  // Simulates latency
  await new Promise(resolve => setTimeout(resolve, 300))

  // 1. AUTH ENDPOINTS
  if (cleanUrl === '/auth/login' && method === 'POST') {
    const { correo, contrasena } = body
    if (correo === 'admin@carniceria.com' || correo === 'admin') {
      return { token: 'mock-jwt-admin', tipo: 'Bearer', rol: 'ROLE_ADMIN' }
    }
    if (correo === 'repartidor@carniceria.com' || correo === 'repartidor') {
      return { token: 'mock-jwt-repartidor', tipo: 'Bearer', rol: 'ROLE_REPARTIDOR' }
    }
    // Check in simulated clients
    const usuarios = getMockUsuarios()
    const user = usuarios.find((u: any) => u.correo === correo && u.contrasena === contrasena)
    if (user || contrasena === 'cliente123') {
      return { token: `mock-jwt-customer-${correo}`, tipo: 'Bearer', rol: 'ROLE_CUSTOMER' }
    }
    throw { response: { status: 401, data: { mensaje: 'Correo o contraseña incorrectos.' } } }
  }

  if (cleanUrl === '/auth/registro' && method === 'POST') {
    const { nombre, apellido, correo, contrasena, telefono } = body
    const usuarios = getMockUsuarios()
    if (usuarios.some((u: any) => u.correo === correo)) {
      throw { response: { status: 400, data: { error: 'Validación fallida', campos: { correo: 'El correo ya está registrado' } } } }
    }
    const newUser = { id: uuid(), nombre, apellido, correo, contrasena, telefono, cashback: 0.00 }
    usuarios.push(newUser)
    saveMockUsuarios(usuarios)
    return { mensaje: 'Usuario registrado exitosamente.', id: newUser.id, correo: newUser.correo }
  }

  // 2. CATALOGO ENDPOINTS
  if (cleanUrl === '/catalogo/categorias' && method === 'GET') {
    return getMockCategorias().filter(c => c.activo)
  }

  if (cleanUrl.startsWith('/catalogo/productos?') || cleanUrl === '/catalogo/productos') {
    const params = new URLSearchParams(cleanUrl.split('?')[1] || '')
    const page = parseInt(params.get('page') || '0')
    const size = parseInt(params.get('size') || '12')
    const allProds = getMockProductos().filter(p => p.activo)
    const content = allProds.slice(page * size, (page + 1) * size)
    return {
      content,
      totalPages: Math.ceil(allProds.length / size),
      totalElements: allProds.length,
      number: page,
      size
    }
  }

  if (cleanUrl.startsWith('/catalogo/productos/categoria/')) {
    const catIdStr = cleanUrl.split('/').pop()?.split('?')[0] || ''
    const catId = parseInt(catIdStr)
    const allProds = getMockProductos().filter(p => p.activo && p.categoria.id === catId)
    return {
      content: allProds,
      totalPages: 1,
      totalElements: allProds.length,
      number: 0,
      size: 12
    }
  }

  if (cleanUrl.startsWith('/catalogo/productos/buscar')) {
    const params = new URLSearchParams(cleanUrl.split('?')[1] || '')
    const q = (params.get('q') || '').toLowerCase()
    const allProds = getMockProductos().filter(p => p.activo && (p.nombre.toLowerCase().includes(q) || p.descripcion?.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)))
    return {
      content: allProds,
      totalPages: 1,
      totalElements: allProds.length,
      number: 0,
      size: 12
    }
  }

  if (cleanUrl.startsWith('/catalogo/productos/') && method === 'GET') {
    const id = cleanUrl.split('/').pop()
    const prod = getMockProductos().find(p => p.id === id)
    if (!prod) throw { response: { status: 404, data: { mensaje: 'Producto no encontrado' } } }
    return prod
  }

  // 3. PEDIDOS ENDPOINTS
  if (cleanUrl === '/pedidos' && method === 'POST') {
    const orders = getMockPedidos()
    const products = getMockProductos()
    const code = `PED-${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${new Date().getDate().toString().padStart(2, '0')}-${(orders.length + 1).toString().padStart(4, '0')}`

    const detalles = body.items.map((item: any, index: number) => {
      const prod = products.find(p => p.id === item.productoId)
      if (!prod) throw { response: { status: 400, data: { mensaje: 'Producto no válido' } } }
      const subtotal = prod.precioVenta * item.cantidad
      return {
        id: index + 1,
        producto: prod,
        cantidadSolicitada: item.cantidad,
        grosorCorte: item.grosorCorte,
        precioUnitarioMomentoCompra: prod.precioVenta,
        subtotal
      }
    })

    const totalEstimado = detalles.reduce((sum: number, d: any) => sum + d.subtotal, 0)
    const costoEnvio = body.direccionEntrega ? 3.50 : 0.00 // Tarifa plana de envío

    const newOrder: Pedido = {
      id: uuid(),
      codigoPedido: code,
      nombreCliente: body.nombreCliente,
      telefonoCliente: body.telefonoCliente,
      direccionEntrega: body.direccionEntrega,
      estadoPedido: 'RECIBIDO',
      metodoPago: body.metodoPago,
      totalEstimado: totalEstimado + costoEnvio - (body.cashbackAUtilizar || 0),
      costoEnvio,
      cashbackUtilizado: body.cashbackAUtilizar || 0,
      fechaCreacion: new Date().toISOString(),
      detalles
    }

    // Update stock estimate & cashback balance if logged in and used
    if (body.cashbackAUtilizar > 0) {
      const currentBalance = parseFloat(localStorage.getItem('cs_cashback_balance') || '0')
      const newBalance = Math.max(0, currentBalance - body.cashbackAUtilizar)
      localStorage.setItem('cs_cashback_balance', newBalance.toFixed(2))

      const hist = JSON.parse(localStorage.getItem('cs_cashback_historial') || '[]')
      hist.push({
        fecha: new Date().toISOString(),
        descripcion: `Redimido en pedido ${code}`,
        monto: -body.cashbackAUtilizar,
        tipo: 'DEBITO'
      })
      localStorage.setItem('cs_cashback_historial', JSON.stringify(hist))
    }

    orders.push(newOrder)
    saveMockPedidos(orders)
    return newOrder
  }

  if (cleanUrl.startsWith('/pedidos/mis-pedidos') && method === 'GET') {
    return {
      content: getMockPedidos().sort((a, b) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime()),
      totalPages: 1
    }
  }

  if (cleanUrl.startsWith('/pedidos/seguimiento/')) {
    const code = cleanUrl.split('/').pop()
    const order = getMockPedidos().find(p => p.codigoPedido === code)
    if (!order) throw { response: { status: 404, data: { mensaje: 'Pedido no encontrado' } } }
    return order
  }

  if (cleanUrl.startsWith('/pedidos/') && method === 'GET') {
    const id = cleanUrl.split('/').pop()
    const order = getMockPedidos().find(p => p.id === id)
    if (!order) throw { response: { status: 404, data: { mensaje: 'Pedido no encontrado' } } }
    return order
  }

  // 4. ADMIN DASHBOARD & MANAGEMENT ENDPOINTS
  if (cleanUrl === '/admin/dashboard/pedidos-activos' && method === 'GET') {
    return getMockPedidos().filter(p => p.estadoPedido !== 'ENTREGADO' && p.estadoPedido !== 'CANCELADO')
  }

  if (cleanUrl === '/admin/dashboard/alertas-stock' && method === 'GET') {
    return getMockProductos().filter(p => p.stockActual <= p.stockMinimo)
  }

  if (cleanUrl.startsWith('/admin/dashboard/ventas/totales')) {
    const orders = getMockPedidos().filter(p => p.estadoPedido === 'ENTREGADO')
    const totalIngresos = orders.reduce((sum, o) => sum + (o.totalReal || o.totalEstimado), 0)
    const totalCosto = totalIngresos * 0.65 // Estimado 65% costo de mercancía
    const gananciaBruta = totalIngresos - totalCosto
    const cashbackEmitido = totalIngresos * 0.01
    const cashbackRedimido = getMockPedidos().reduce((sum, o) => sum + o.cashbackUtilizado, 0)
    const totalPedidos = getMockPedidos().length
    const totalCancelados = getMockPedidos().filter(p => p.estadoPedido === 'CANCELADO').length

    return {
      totalIngresos,
      totalCosto,
      gananciaBruta,
      cashbackEmitido,
      cashbackRedimido,
      totalPedidos,
      totalCancelados
    }
  }

  if (cleanUrl.startsWith('/admin/dashboard/ventas')) {
    const params = new URLSearchParams(cleanUrl.split('?')[1] || '')
    const inicio = params.get('inicio') || ''
    const fin = params.get('fin') || ''
    
    // Generate daily sales data between start and end dates
    const start = new Date(inicio)
    const end = new Date(fin)
    const days: any[] = []
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0]
      // Add random variations based on day of week
      const factor = d.getDay() === 0 || d.getDay() === 6 ? 1.8 : 1.0 // Higher on weekends
      const base = 250 + Math.random() * 200
      const totalIngresos = base * factor
      const totalCosto = totalIngresos * 0.65
      days.push({
        fecha: dateStr,
        totalIngresos: parseFloat(totalIngresos.toFixed(2)),
        gananciaBruta: parseFloat((totalIngresos - totalCosto).toFixed(2)),
        pedidosRealizados: Math.floor(base / 45) + 1
      })
    }
    return days
  }

  if (cleanUrl.startsWith('/admin/productos') && method === 'GET') {
    return {
      content: getMockProductos(),
      totalPages: 1
    }
  }

  if (cleanUrl === '/admin/productos' && method === 'POST') {
    const prods = getMockProductos()
    const cats = getMockCategorias()
    const cat = cats.find(c => c.id === parseInt(body.categoriaId)) || cats[0]

    const newProd: Producto = {
      id: `prod-${uuid()}`,
      nombre: body.nombre,
      descripcion: body.descripcion,
      sku: body.sku,
      imagenUrl: body.imagenUrl || '',
      tipoUnidad: body.tipoUnidad,
      precioVenta: body.precioVenta,
      stockActual: body.stockInicial || 0,
      stockMinimo: body.stockMinimo || 2.0,
      activo: true,
      categoria: cat
    }

    prods.push(newProd)
    saveMockProductos(prods)
    return newProd
  }

  if (cleanUrl.startsWith('/admin/productos/') && method === 'PUT') {
    const id = cleanUrl.split('/').pop()
    const prods = getMockProductos()
    const index = prods.findIndex(p => p.id === id)
    if (index === -1) throw { response: { status: 404, data: { mensaje: 'Producto no encontrado' } } }
    
    prods[index] = {
      ...prods[index],
      nombre: body.nombre,
      descripcion: body.descripcion,
      imagenUrl: body.imagenUrl,
      precioVenta: body.precioVenta,
      stockMinimo: body.stockMinimo
    }
    saveMockProductos(prods)
    return prods[index]
  }

  if (cleanUrl.startsWith('/admin/productos/') && method === 'DELETE') {
    const id = cleanUrl.split('/').pop()
    const prods = getMockProductos()
    const index = prods.findIndex(p => p.id === id)
    if (index === -1) throw { response: { status: 404, data: { mensaje: 'Producto no encontrado' } } }
    prods[index].activo = false
    saveMockProductos(prods)
    return {}
  }

  if (cleanUrl === '/admin/categorias' && method === 'GET') {
    return getMockCategorias()
  }

  if (cleanUrl === '/admin/categorias' && method === 'POST') {
    const cats = getMockCategorias()
    const newCat: Categoria = {
      id: cats.length + 1,
      nombre: body.nombre,
      slug: body.nombre.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      descripcion: body.descripcion,
      activo: true
    }
    cats.push(newCat)
    saveMockCategorias(cats)
    return newCat
  }

  if (cleanUrl.startsWith('/admin/pedidos') && method === 'GET') {
    const params = new URLSearchParams(cleanUrl.split('?')[1] || '')
    const estado = params.get('estado')
    let orders = getMockPedidos()
    if (estado) {
      orders = orders.filter(o => o.estadoPedido === estado)
    }
    return {
      content: orders.sort((a, b) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime()),
      totalPages: 1
    }
  }

  if (cleanUrl.startsWith('/pedidos/') && cleanUrl.endsWith('/estado') && method === 'PATCH') {
    const id = cleanUrl.split('/')[2]
    const nuevoEstado = body.nuevoEstado as EstadoPedido
    const orders = getMockPedidos()
    const index = orders.findIndex(o => o.id === id)
    if (index === -1) throw { response: { status: 404, data: { mensaje: 'Pedido no encontrado' } } }
    
    orders[index].estadoPedido = nuevoEstado

    // Simulate cashback generation if order is delivered
    if (nuevoEstado === 'ENTREGADO') {
      const totalAmount = orders[index].totalReal || orders[index].totalEstimado
      const cashbackG = parseFloat((totalAmount * 0.01).toFixed(2))
      orders[index].cashbackGenerado = cashbackG

      const currentBalance = parseFloat(localStorage.getItem('cs_cashback_balance') || '0')
      localStorage.setItem('cs_cashback_balance', (currentBalance + cashbackG).toFixed(2))

      const hist = JSON.parse(localStorage.getItem('cs_cashback_historial') || '[]')
      hist.push({
        fecha: new Date().toISOString(),
        descripcion: `Acumulado por pedido ${orders[index].codigoPedido}`,
        monto: cashbackG,
        tipo: 'CREDITO'
      })
      localStorage.setItem('cs_cashback_historial', JSON.stringify(hist))
    }

    saveMockPedidos(orders)
    return orders[index]
  }

  if (cleanUrl.startsWith('/pedidos/') && cleanUrl.endsWith('/pesaje') && method === 'POST') {
    const id = cleanUrl.split('/')[2]
    const orders = getMockPedidos()
    const prods = getMockProductos()
    const index = orders.findIndex(o => o.id === id)
    if (index === -1) throw { response: { status: 404, data: { mensaje: 'Pedido no encontrado' } } }

    const pesajesMap = new Map<number, number>()
    body.forEach((p: any) => pesajesMap.set(p.detalleId, p.cantidadReal))

    let nuevoSubtotal = 0
    orders[index].detalles = orders[index].detalles.map((det: any) => {
      const realWeight = pesajesMap.get(det.id)
      if (realWeight !== undefined) {
        det.cantidadReal = realWeight
        det.subtotal = det.precioUnitarioMomentoCompra * realWeight
        
        // Also deduct from real stock
        const pIndex = prods.findIndex(p => p.id === det.producto.id)
        if (pIndex > -1) {
          prods[pIndex].stockActual = Math.max(0, prods[pIndex].stockActual - realWeight)
        }
      } else {
        det.subtotal = det.precioUnitarioMomentoCompra * det.cantidadSolicitada
        
        // Deduct requested quantity from stock
        const pIndex = prods.findIndex(p => p.id === det.producto.id)
        if (pIndex > -1) {
          prods[pIndex].stockActual = Math.max(0, prods[pIndex].stockActual - det.cantidadSolicitada)
        }
      }
      nuevoSubtotal += det.subtotal
      return det
    })

    saveMockProductos(prods)

    // Recalculate totalReal
    const totalEstimadoConEnvio = nuevoSubtotal + orders[index].costoEnvio - orders[index].cashbackUtilizado
    orders[index].totalReal = totalEstimadoConEnvio
    orders[index].estadoPedido = 'PREPARANDO'

    saveMockPedidos(orders)
    return orders[index]
  }

  if (cleanUrl.startsWith('/admin/inventario/') && cleanUrl.endsWith('/merma') && method === 'POST') {
    const prodId = cleanUrl.split('/')[3]
    const mermas = getMockMermas()
    const prods = getMockProductos()
    
    const pIndex = prods.findIndex(p => p.id === prodId)
    if (pIndex === -1) throw { response: { status: 404, data: { mensaje: 'Producto no encontrado' } } }

    const mermaCantidad = body.cantidad
    prods[pIndex].stockActual = Math.max(0, prods[pIndex].stockActual - mermaCantidad)
    
    const newMerma = {
      id: uuid(),
      productoId: prodId,
      productoNombre: prods[pIndex].nombre,
      sku: prods[pIndex].sku,
      cantidad: mermaCantidad,
      motivo: body.motivo,
      fecha: new Date().toISOString()
    }
    
    mermas.push(newMerma)
    saveMockMermas(mermas)
    saveMockProductos(prods)
  }

  if (cleanUrl.startsWith('/admin/inventario/') && cleanUrl.endsWith('/ajuste') && method === 'PATCH') {
    const prodId = cleanUrl.split('/')[3]
    const prods = getMockProductos()
    const pIndex = prods.findIndex(p => p.id === prodId)
    if (pIndex === -1) throw { response: { status: 404, data: { mensaje: 'Producto no encontrado' } } }

    const nuevoStock = body.nuevoStock
    prods[pIndex].stockActual = nuevoStock

    saveMockProductos(prods)
    return prods[pIndex]
  }

  if (cleanUrl.startsWith('/admin/usuarios') && method === 'GET') {
    const params = new URLSearchParams(cleanUrl.split('?')[1] || '')
    const busqueda = (params.get('busqueda') || '').toLowerCase()
    
    const clients = getMockUsuarios().filter((c: any) => 
      c.nombre.toLowerCase().includes(busqueda) || 
      c.apellido.toLowerCase().includes(busqueda) || 
      c.correo.toLowerCase().includes(busqueda)
    )
    return {
      content: clients,
      totalPages: 1
    }
  }

  throw { response: { status: 404, data: { mensaje: `Ruta ${cleanUrl} no encontrada` } } }
}
