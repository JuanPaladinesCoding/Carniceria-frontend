import { Phone, Mail, Clock } from 'lucide-react'

export const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-cream-200 border-t border-primary-100 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Logo & Description */}
          <div className="flex flex-col space-y-3">
            <h3 className="font-serif font-black text-2xl text-primary-900 tracking-tight">
              Carnicería CARNITAS
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed max-w-sm">
              Más de 20 años sirviendo las mejores carnes frescas y embutidos artesanales con la máxima calidad y el mejor servicio de la ciudad.
            </p>
          </div>

          {/* Horario */}
          <div className="flex flex-col space-y-3">
            <h4 className="font-sans font-bold text-sm uppercase tracking-wider text-primary-800 flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              Horario
            </h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex justify-between">
                <span className="font-medium">Lun - Vie:</span>
                <span>7:00 AM - 6:00 PM</span>
              </li>
              <li className="flex justify-between">
                <span className="font-medium">Sábado:</span>
                <span>7:00 AM - 4:00 PM</span>
              </li>
              <li className="flex justify-between">
                <span className="font-medium">Domingo:</span>
                <span>8:00 AM - 12:00 PM</span>
              </li>
            </ul>
          </div>

          {/* Contacto */}
          <div className="flex flex-col space-y-3">
            <h4 className="font-sans font-bold text-sm uppercase tracking-wider text-primary-800">
              Contacto
            </h4>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex items-center">
                <Phone className="w-4 h-4 mr-3 text-primary-600 flex-shrink-0" />
                <a href="tel:593981799606" className="hover:text-primary transition-colors">
                  (593) 098-179-9606
                </a>
              </li>
              <li className="flex items-center">
                <Mail className="w-4 h-4 mr-3 text-primary-600 flex-shrink-0" />
                <a href="mailto:carnexcontabilidad@carnicer.com" className="hover:text-primary transition-colors">
                  carnexcontabilidad@gmail.com
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-8 border-t border-primary-100/50 text-center">
          <p className="text-xs text-gray-500">
            &copy; {currentYear} Carnicería CARNITAS. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}