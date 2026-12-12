import { ButtonLink } from '../components/ui/ButtonLink'
import { LogoMark } from '../components/ui/LogoMark'
import { ChatIcon, FacebookIcon, InstagramIcon } from '../components/ui/SocialIcons'
import { useContent } from '../context/content'
import { business } from '../data/business'
import { buildWhatsAppUrl, QUICK_MESSAGES } from '../lib/whatsapp'

/** "https://www.instagram.com/mientrasesperocafe/" -> "@mientrasesperocafe" */
function instagramHandle(url: string): string {
  const username = new URL(url).pathname.split('/').filter(Boolean)[0]
  return `@${username}`
}

const socialLink =
  'inline-flex min-h-11 items-center gap-3 rounded-full pr-4 underline-offset-4 transition-colors hover:text-on-inverse-muted hover:underline'

export function Contact() {
  const { branches } = useContent()

  return (
    <section
      id="contacto"
      aria-labelledby="contacto-titulo"
      className="relative overflow-hidden bg-inverse py-16 text-on-inverse md:py-24"
    >
      {/* Logo gigante de fondo, como marca de agua (decorativo) */}
      <LogoMark className="pointer-events-none absolute -right-16 -bottom-10 w-[28rem] text-on-inverse/5 md:w-[40rem]" />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-[1.3fr_1fr] md:gap-16 md:px-8">
        {/* ---------- WhatsApp ---------- */}
        <div>
          {/* Encabezado propio: SectionHeading usa colores para fondo claro */}
          <p className="text-sm font-medium tracking-[0.2em] text-on-inverse-muted uppercase">Sala V · Contacto</p>
          <h2 id="contacto-titulo" className="mt-2 text-4xl font-semibold text-on-inverse md:text-5xl">
            ¿Se te antojó algo?
          </h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-on-inverse-soft">
            Escríbenos por WhatsApp y haz tu pedido para llevar o a domicilio.
          </p>

          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-3 font-display text-3xl font-semibold tabular-nums underline-offset-8 hover:underline md:text-4xl"
          >
            <ChatIcon className="size-8" />
            {business.phoneDisplay}
            <span className="sr-only"> — abrir chat de WhatsApp (se abre en una pestaña nueva)</span>
          </a>

          {/* Mensajes rápidos */}
          <p className="mt-8 text-sm font-medium text-on-inverse-muted">Empieza con un mensaje rápido:</p>
          <ul className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {QUICK_MESSAGES.map((quick, index) => (
              <li key={quick.label}>
                <ButtonLink
                  href={buildWhatsAppUrl(quick.message)}
                  variant={index === 0 ? 'inverse' : 'inverse-outline'}
                  external
                  className="w-full sm:w-auto"
                >
                  {quick.label}
                </ButtonLink>
              </li>
            ))}
          </ul>

          {business.social.uberEats && (
            <p className="mt-6 text-on-inverse-soft">
              ¿Prefieres una app?{' '}
              <a
                href={business.social.uberEats}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-on-inverse underline underline-offset-4"
              >
                Pide en Uber Eats
              </a>
            </p>
          )}
        </div>

        {/* ---------- Redes por sucursal ---------- */}
        <div>
          <h3 className="font-display text-2xl font-semibold text-on-inverse">Síguenos</h3>
          <ul className="mt-6 space-y-8">
            {branches.map((branch) => (
              <li key={branch.id}>
                <p className="text-xs font-medium tracking-[0.2em] text-on-inverse-muted uppercase">
                  Sucursal {branch.name}
                </p>
                <ul className="mt-2 space-y-1">
                  {branch.instagram && (
                    <li>
                      <a href={branch.instagram} target="_blank" rel="noopener noreferrer" className={socialLink}>
                        <InstagramIcon className="size-6" />
                        {instagramHandle(branch.instagram)}
                        <span className="sr-only"> en Instagram (se abre en una pestaña nueva)</span>
                      </a>
                    </li>
                  )}
                  {branch.facebook && (
                    <li>
                      <a href={branch.facebook} target="_blank" rel="noopener noreferrer" className={socialLink}>
                        <FacebookIcon className="size-6" />
                        Facebook
                        <span className="sr-only"> de {branch.mapsName} (se abre en una pestaña nueva)</span>
                      </a>
                    </li>
                  )}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
