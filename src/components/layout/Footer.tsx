import { business } from '../../data/business'
import { formatTime } from '../../lib/format'
import { buildWhatsAppUrl } from '../../lib/whatsapp'
import { LogoMark } from '../ui/LogoMark'
import { FacebookIcon, InstagramIcon } from '../ui/SocialIcons'

const { address, hours, social } = business
const currentYear = new Date().getFullYear()

// Clases compartidas por los títulos de cada columna (estilo "ficha de museo")
const columnTitle = 'text-xs font-medium tracking-[0.2em] text-cream-dark uppercase'
const footerLink = 'underline-offset-4 transition-colors hover:text-cream-dark hover:underline'

export function Footer() {
  return (
    <footer className="bg-oxblood text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
        {/* Columna 1: marca */}
        <div>
          <LogoMark className="mb-4 h-12 w-auto" />
          <p className="font-display text-2xl font-semibold">{business.name}</p>
          <p className="mt-1 text-cream-soft">
            {business.tagline} en {address.city}
          </p>
        </div>

        {/* Columna 2: visítanos */}
        <div>
          <h2 className={columnTitle}>Visítanos</h2>
          <address className="mt-3 leading-relaxed not-italic">
            {address.street}
            <br />
            {address.neighborhood}, {address.postalCode}
            <br />
            {address.city}, {address.state}
          </address>
          <p className="mt-3">
            {hours.label}
            <br />
            {formatTime(hours.opens)} – {formatTime(hours.closes)}
          </p>
          <a
            href={business.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-3 inline-block font-medium ${footerLink}`}
          >
            Cómo llegar
            <span className="sr-only"> (abre Google Maps en una pestaña nueva)</span>
          </a>
        </div>

        {/* Columna 3: contacto y redes */}
        <div>
          <h2 className={columnTitle}>Contacto</h2>
          <ul className="mt-3 space-y-2">
            <li>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={footerLink}
              >
                WhatsApp: {business.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 ${footerLink}`}
              >
                <FacebookIcon />
                Facebook
              </a>
            </li>
            <li>
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 ${footerLink}`}
              >
                <InstagramIcon />
                Instagram
              </a>
            </li>
            {/* Solo se muestra cuando tengamos el enlace de Uber Eats */}
            {social.uberEats && (
              <li>
                <a
                  href={social.uberEats}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={footerLink}
                >
                  Pide a domicilio en Uber Eats
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/15">
        <p className="mx-auto max-w-6xl px-5 py-5 text-sm text-cream-soft md:px-8">
          © {currentYear} {business.name}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  )
}
