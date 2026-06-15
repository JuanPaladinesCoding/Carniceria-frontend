import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { ProductCard } from '../../components/ProductCard'
import { useCategorias, useProductos, useProductosPorCategoria, useBuscarProductos } from '../../hooks/useCatalogo'
import { Search, ChevronLeft, ChevronRight } from 'lucide-react'

export const CatalogoPage = () => {
  const { categoriaSlug } = useParams<{ categoriaSlug?: string }>()
  const navigate = useNavigate()

  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedCatId, setSelectedCatId] = useState<number | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const pageSize = 12

  // Fetch categories
  const { data: categorias = [] } = useCategorias()

  // Sync category slug from URL
  useEffect(() => {
    if (categoriaSlug && categorias.length > 0) {
      const matchedCat = categorias.find(c => c.slug === categoriaSlug)
      if (matchedCat) {
        setSelectedCatId(matchedCat.id)
      } else {
        setSelectedCatId(null)
      }
      setCurrentPage(0)
    } else if (!categoriaSlug) {
      setSelectedCatId(null)
    }
  }, [categoriaSlug, categorias])

  // Debounce search term
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm)
      if (searchTerm.length > 2) {
        setCurrentPage(0)
      }
    }, 400)
    return () => clearTimeout(handler)
  }, [searchTerm])

  // Determine hook to fetch products
  const isSearchActive = debouncedSearch.length > 2
  const isCategoryFilterActive = selectedCatId !== null && !isSearchActive

  const generalQuery = useProductos(currentPage, pageSize)
  const categoryQuery = useProductosPorCategoria(selectedCatId || 0, currentPage)
  const searchQuery = useBuscarProductos(debouncedSearch, currentPage)

  const activeQuery = isSearchActive 
    ? searchQuery 
    : (isCategoryFilterActive ? categoryQuery : generalQuery)

  const { data: productPage, isLoading, isError } = activeQuery
  const totalPages = productPage?.totalPages || 1
  const productos = productPage?.content || []

  const handleCategoryChange = (catId: number | null) => {
    setSelectedCatId(catId)
    setCurrentPage(0)
    setSearchTerm('')
    setDebouncedSearch('')

    if (catId) {
      const selected = categorias.find(c => c.id === catId)
      if (selected) {
        navigate(`/catalogo/${selected.slug}`)
      }
    } else {
      navigate('/catalogo')
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow w-full">
        {/* Title */}
        <div className="mb-8 text-left">
          <h1 className="font-serif font-black text-3xl text-gray-950 mb-2">
            Catálogo de Productos
          </h1>
          <p className="text-sm text-gray-500">
            Explora nuestra variedad de cortes frescos y embutidos con calidad premium garantizada.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          
          {/* Search bar */}
          <div className="relative flex-grow">
            <input
              type="text"
              placeholder="Buscar carne, embutido, lomo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Category Tabs (Desktop) */}
          <div className="flex overflow-x-auto pb-2 md:pb-0 gap-2 scrollbar-none flex-shrink-0">
            <button
              onClick={() => handleCategoryChange(null)}
              className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center transition-all ${
                selectedCatId === null && !isSearchActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-cream-50'
              }`}
            >
              Todos
            </button>
            {categorias.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  selectedCatId === cat.id && !isSearchActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-cream-50'
                }`}
              >
                {cat.nombre}
              </button>
            ))}
          </div>

        </div>

        {/* Search status warning */}
        {isSearchActive && (
          <div className="mb-6 text-sm text-gray-600">
            Resultados de búsqueda para: <span className="font-bold text-primary">"{debouncedSearch}"</span>
          </div>
        )}

        {/* Loading, Error and Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-white rounded-2xl h-80 animate-pulse border border-gray-100"></div>
            ))}
          </div>
        ) : isError ? (
          <div className="bg-red-50 text-red-800 p-6 rounded-lg text-center font-medium">
            Error al consultar productos. Verifica el servidor backend.
          </div>
        ) : productos.length === 0 ? (
          <div className="text-center py-16 bg-cream-50/50 border border-dashed border-gray-200 rounded-3xl">
            <p className="text-gray-500 font-medium text-lg">No encontramos productos que coincidan.</p>
            <p className="text-gray-400 text-sm mt-1">Intenta ajustando el filtro de búsqueda o categoría.</p>
          </div>
        ) : (
          <>
            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {productos.map((producto) => (
                <ProductCard key={producto.id} producto={producto} />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-12">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                  disabled={currentPage === 0}
                  className="p-2 border border-gray-200 rounded-lg bg-white disabled:opacity-40 disabled:hover:bg-white hover:bg-cream-50 transition-colors"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-700" />
                </button>
                <span className="text-sm font-semibold text-gray-700 px-4">
                  Página {currentPage + 1} de {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                  disabled={currentPage === totalPages - 1}
                  className="p-2 border border-gray-200 rounded-lg bg-white disabled:opacity-40 disabled:hover:bg-white hover:bg-cream-50 transition-colors"
                  aria-label="Siguiente página"
                >
                  <ChevronRight className="w-5 h-5 text-gray-700" />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}
