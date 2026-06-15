import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // No volver a pedir datos solo porque el usuario cambió de pestaña y volvió.
      refetchOnWindowFocus: false,
      // No reintentar automáticamente las peticiones fallidas.
      retry: false,
      // Los datos se consideran "frescos" durante 5 minutos: dentro de ese lapso,
      // navegar entre páginas NO dispara una nueva llamada al backend (usa la caché).
      // Ideal para el catálogo y categorías, que cambian poco. Reduce llamadas
      // de red y hace la navegación instantánea.
      staleTime: 1000 * 60 * 5,
      // Mantener los datos en caché 10 min tras dejar de usarse, antes de descartarlos.
      gcTime: 1000 * 60 * 10
    }
  }
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
)