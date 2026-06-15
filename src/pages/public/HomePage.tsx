import { useState } from 'react'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { ProductCard } from '../../components/ProductCard'
import { useProductos, useCategorias } from '../../hooks/useCatalogo'
import { Star, ShieldAlert, Award, ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'

export const HomePage = () => {
  // 'todos' es el filtro por defecto. Para las demás, usamos el slug real
  // de la categoría que viene del backend (ej. 'pollo', 'res', 'chancho').
  const [selectedSlug, setSelectedSlug] = useState<string>('todos')

  const { data: productosPage, isLoading, isError } = useProductos(0, 20)
  // Categorías reales del backend — el mismo hook que usa el catálogo.
  const { data: categorias } = useCategorias()

  const handleScrollToProducts = () => {
    document.getElementById('nuestros-productos')?.scrollIntoView({ behavior: 'smooth' })
  }

  const productos = productosPage?.content || []

  // Filtrado real por slug de categoría (ya no el truco de "embutidos vs todo lo demás").
  const productosFiltrados = productos.filter((prod) => {
    if (selectedSlug === 'todos') return true
    return prod.categoria.slug === selectedSlug
  })

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative hero-gradient text-white overflow-hidden py-24 md:py-32 flex items-center">
        {/* Background Overlay */}
        <div className="absolute inset-0 z-0 opacity-20 bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=1200')` }}></div>
        <div className="absolute inset-0 bg-black/45 z-0"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="max-w-2xl">
            {/* Tagline Badge */}
            <div className="inline-block border border-primary-200 bg-primary-900/40 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary-200 mb-6">
              ✦ Carnes frescas diariamente ✦
            </div>

            {/* Title */}
            <h1 className="font-serif font-black text-5xl md:text-6xl text-white leading-tight mb-6">
              La Mejor Carne<br />
              <span className="text-cream-200">A Tu Mesa</span>
            </h1>

            {/* Description */}
            <p className="text-cream-50 text-base md:text-lg mb-8 leading-relaxed font-sans max-w-lg">
              Carnes frescas seleccionadas a mano, embutidos artesanales de receta familiar y el mejor servicio al cliente de la ciudad.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <button
                onClick={handleScrollToProducts}
                className="bg-primary hover:bg-primary-700 text-white font-bold px-8 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5"
              >
                Ver Productos
              </button>
              <Link
                to="/contactanos"
                className="border-2 border-white hover:border-cream-100 hover:bg-white/10 text-white font-bold px-8 py-3 rounded-lg transition-all duration-200 hover:-translate-y-0.5 inline-block text-center"
              >
                Conocer más
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50 animate-bounce hidden md:block">
          <button onClick={handleScrollToProducts} aria-label="Desplazarse hacia abajo">
            <ChevronDown className="w-8 h-8" />
          </button>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="bg-cream-50 border-y border-primary-100/50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x md:divide-primary-100">
            {/* Highlight 1 */}
            <div className="flex items-center space-x-4 justify-center py-2 md:py-0">
              <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center text-primary">
                <Star className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-display text-sm text-gray-900 uppercase tracking-wider">Calidad Premium</h4>
                <p className="text-xs text-gray-500">Selección manual diaria</p>
              </div>
            </div>

            {/* Highlight 2 */}
            <div className="flex items-center space-x-4 justify-center py-2 md:py-0 md:pl-4">
              <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center text-primary">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-display text-sm text-gray-900 uppercase tracking-wider">Entrega Rápida</h4>
                <p className="text-xs text-gray-500">Mismo día disponible</p>
              </div>
            </div>

            {/* Highlight 3 */}
            <div className="flex items-center space-x-4 justify-center py-2 md:py-0 md:pl-4">
              <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center text-primary">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-display text-sm text-gray-900 uppercase tracking-wider">100% Fresco</h4>
                <p className="text-xs text-gray-500">Sin conservantes dañinos</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Catalog Section */}
      <section id="nuestros-productos" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-10">
          <h2 className="font-display font-black text-3xl md:text-4xl text-gray-950 leading-tight mb-2 uppercase">
  Nuestros Productos
</h2>
          <p className="text-sm text-gray-500">
            Carnes por libra &middot; Embutidos por paquete
          </p>
        </div>

        {/* Category Selector Pills — generadas dinámicamente desde el backend */}
        <div className="flex flex-wrap gap-2 mb-8">
          {/* Botón fijo "Todos" */}
          <button
            onClick={() => setSelectedSlug('todos')}
            className={`px-6 py-2 rounded-full font-sans font-bold text-sm transition-all duration-200 border ${
              selectedSlug === 'todos'
                ? 'bg-primary text-white border-primary shadow'
                : 'bg-white text-gray-700 border-gray-200 hover:bg-cream-100 hover:border-primary-200'
            }`}
          >
            Todos
          </button>

          {/* Un botón por cada categoría real del backend */}
          {categorias?.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedSlug(cat.slug)}
              className={`px-6 py-2 rounded-full font-sans font-bold text-sm transition-all duration-200 border ${
                selectedSlug === cat.slug
                  ? 'bg-primary text-white border-primary shadow'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-cream-100 hover:border-primary-200'
              }`}
            >
              {cat.nombre}
            </button>
          ))}
        </div>

        {/* Loading / Error States */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-2xl h-80 animate-pulse border border-gray-100"></div>
            ))}
          </div>
        ) : isError ? (
          <div className="bg-red-50 text-red-800 p-6 rounded-lg text-center font-medium">
            Ocurrió un error cargando los productos. Revisa la conexión al backend.
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="text-center py-12 text-gray-500 font-medium">
            No se encontraron productos en esta categoría.
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {productosFiltrados.map((producto) => (
              <ProductCard key={producto.id} producto={producto} />
            ))}
          </div>
        )}
      </section>

      <Footer />
    </div>
  )
}