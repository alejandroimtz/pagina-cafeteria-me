import { useContent } from '../../context/content'
import { business } from '../../data/business'
import { directionsUrl } from '../../lib/maps'
import { buildWhatsAppUrl } from '../../lib/whatsapp'
import { LogoMark } from '../ui/LogoMark'
import { ScheduleList } from '../ui/ScheduleList'
import { FacebookIcon, InstagramIcon } from '../ui/SocialIcons'

const { social } = business
const currentYear = new Date().getFullYear()

// Clases compartidas por los títulos de cada columna (estilo "ficha de museo")
const columnTitle = 'text-xs font-medium tracking-[0.2em] text-on-inverse-muted uppercase'
const footerLink = 'underline-offset-4 transition-colors hover:text-on-inverse-muted hover:underline'

export function Footer() {
  const { branches } = useContent()

  return (
    <footer className="bg-inverse-deep text-on-inverse">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
        {/* Columna 1: marca */}
        <div>
          <LogoMark className="mb-4 h-12 w-auto" />
          <p className="font-display text-2xl font-semibold">{business.name}</p>
          <p className="mt-1 text-on-inverse-soft">
            {business.tagline} en {business.city}
          </p>
        </div>

        {/* Columna 2: sucursales */}
        <div>
          <h2 className={columnTitle}>Sucursales</h2>
          <ul className="mt-3 space-y-6">
            {branches.map((branch) => (
              <li key={branch.id}>
                <p className="font-display text-lg">{branch.name}</p>
                <address className="text-on-inverse-soft not-italic">{branch.address.street}</address>
                <ScheduleList schedule={branch.hours.schedule} className="text-sm text-on-inverse-soft" />
                <a
                  href={directionsUrl(branch)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-sm font-medium ${footerLink}`}
                >
                  Cómo llegar
                  <span className="sr-only"> a {branch.mapsName} (abre Google Maps en una pestaña nueva)</span>
                </a>
                <div className="mt-2 flex gap-4">
                  {branch.instagram && (
                    <a
                      href={branch.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Instagram de ${branch.mapsName} (se abre en una pestaña nueva)`}
                      className="inline-flex size-11 items-center justify-center rounded-full ring-1 ring-on-inverse/30 transition-colors hover:bg-on-inverse hover:text-inverse-deep"
                    >
                      <InstagramIcon />
                    </a>
                  )}
                  {branch.facebook && (
                    <a
                      href={branch.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Facebook de ${branch.mapsName} (se abre en una pestaña nueva)`}
                      className="inline-flex size-11 items-center justify-center rounded-full ring-1 ring-on-inverse/30 transition-colors hover:bg-on-inverse hover:text-inverse-deep"
                    >
                      <FacebookIcon />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Columna 3: contacto (las redes van con cada sucursal) */}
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

      <div className="border-t border-on-inverse/15">
        <p className="mx-auto max-w-6xl px-5 py-5 text-sm text-on-inverse-soft md:px-8">
          © {currentYear} {business.name}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  )
}
