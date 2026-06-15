import { useState } from 'react'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { Phone, Mail, Clock, MessageSquare, Send } from 'lucide-react'

export const ContactPage = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    correo: '',
    tipoConsulta: '',
    mensaje: ''
  })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.nombre || !formData.telefono || !formData.mensaje) {
      alert('Por favor completa todos los campos requeridos (*)')
      return
    }
    // Simulate API call
    console.log('Contacto enviado:', formData)
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setFormData({
        nombre: '',
        telefono: '',
        correo: '',
        tipoConsulta: '',
        mensaje: ''
      })
    }, 3000)
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-grow w-full">
        {/* Title & Subtitle */}
        <div className="mb-10 text-left">
          <h1 className="font-serif font-black text-4xl text-gray-950 leading-tight mb-2">
            Contáctanos
          </h1>
          <p className="text-gray-500 text-sm">
            ¿Tienes preguntas sobre nuestros productos o quieres hacer un pedido especial? Escríbenos o llámanos directamente.
          </p>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Contact Form - Left Column (7 cols) */}
          <div className="lg:col-span-7 bg-cream-50/50 border border-primary-100 rounded-2xl p-6 sm:p-8">
            <h2 className="font-serif font-bold text-xl text-gray-900 mb-6">
              Envíanos un Mensaje
            </h2>

            {submitted ? (
              <div className="bg-green-50 border border-green-200 text-green-800 p-6 rounded-lg text-center font-medium animate-pulse">
                ¡Gracias por escribirnos! Tu mensaje ha sido enviado con éxito. Nos pondremos en contacto contigo pronto.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Nombre & Teléfono Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="nombre" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      id="nombre"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      placeholder="Tu nombre"
                      className="w-full bg-cream-50 border border-primary-200/55 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="telefono" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Teléfono *
                    </label>
                    <input
                      type="tel"
                      id="telefono"
                      value={formData.telefono}
                      onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                      placeholder="(593) 098-179-9606"
                      className="w-full bg-cream-50 border border-primary-200/55 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                      required
                    />
                  </div>
                </div>

                {/* Correo */}
                <div>
                  <label htmlFor="correo" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    id="correo"
                    value={formData.correo}
                    onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                    placeholder="correo@ejemplo.com"
                    className="w-full bg-cream-50 border border-primary-200/55 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                  />
                </div>

                {/* Tipo de consulta */}
                <div>
                  <label htmlFor="tipoConsulta" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Tipo de consulta
                  </label>
                  <select
                    id="tipoConsulta"
                    value={formData.tipoConsulta}
                    onChange={(e) => setFormData({ ...formData, tipoConsulta: e.target.value })}
                    className="w-full bg-cream-50 border border-primary-200/55 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors text-gray-700"
                  >
                    <option value="">Selecciona una opción</option>
                    <option value="pedido-especial">Pedido Especial / Eventos</option>
                    <option value="duda-productos">Dudas sobre Productos</option>
                    <option value="facturacion">Facturación / Reclamos</option>
                    <option value="otro">Sugerencias y Otros</option>
                  </select>
                </div>

                {/* Mensaje */}
                <div>
                  <label htmlFor="mensaje" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Mensaje *
                  </label>
                  <textarea
                    id="mensaje"
                    value={formData.mensaje}
                    onChange={(e) => setFormData({ ...formData, mensaje: e.target.value })}
                    placeholder="Describe tu pedido o consulta con la mayor cantidad de detalles posible..."
                    rows={5}
                    className="w-full bg-cream-50 border border-primary-200/55 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors resize-none"
                    required
                  ></textarea>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full flex items-center justify-center space-x-2 bg-primary hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-lg shadow-sm hover:shadow transition-all duration-200"
                >
                  <Send className="w-4 h-4" />
                  <span>Enviar Mensaje</span>
                </button>
              </form>
            )}
          </div>

          {/* Contact Cards Sidebar - Right Column (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* WhatsApp Card */}
            <a
              href="https://wa.me/593981799606?text=Hola%20Carnicer%C3%ADa%20S%C3%A1nchez%2C%20quiero%20hacer%20una%20consulta%20sobre%20sus%20productos."
              target="_blank"
              rel="noreferrer"
              className="flex items-center p-5 bg-green-50 border border-green-100 rounded-2xl hover:bg-green-100/50 transition-colors duration-200 group"
            >
              <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center mr-4 flex-shrink-0 group-hover:scale-105 transition-transform">
                <MessageSquare className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-green-800">Escríbenos por WhatsApp</h3>
                <p className="text-xs text-green-700/80">Respuesta rápida en horario de atención</p>
              </div>
            </a>

            {/* Teléfono Card */}
            <div className="flex items-start p-5 bg-cream-50 border border-primary-100 rounded-2xl">
              <div className="w-10 h-10 rounded-full bg-primary-50 text-primary flex items-center justify-center mr-4 flex-shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-900">Teléfono</h3>
                <p className="text-sm font-semibold text-primary-900 mt-0.5">(593) 098-179-9606</p>
                <p className="text-xs text-gray-500 mt-0.5">WhatsApp disponible</p>
              </div>
            </div>

            {/* Correo Card */}
            <div className="flex items-start p-5 bg-cream-50 border border-primary-100 rounded-2xl">
              <div className="w-10 h-10 rounded-full bg-primary-50 text-primary flex items-center justify-center mr-4 flex-shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-900">Correo</h3>
                <p className="text-sm font-semibold text-primary-900 mt-0.5">info@carniceriasanchez.com</p>
              </div>
            </div>

            {/* Horario Card */}
            <div className="flex items-start p-5 bg-cream-50 border border-primary-100 rounded-2xl">
              <div className="w-10 h-10 rounded-full bg-primary-50 text-primary flex items-center justify-center mr-4 flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-900">Horario</h3>
                <ul className="text-xs text-gray-600 mt-1 space-y-1">
                  <li><span className="font-medium text-gray-800">Lun-Vie:</span> 7:00 AM - 6:00 PM</li>
                  <li><span className="font-medium text-gray-800">Sáb:</span> 7:00 AM - 4:00 PM</li>
                  <li><span className="font-medium text-gray-800">Dom:</span> 8:00 AM - 12:00 PM</li>
                </ul>
              </div>
            </div>

          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}