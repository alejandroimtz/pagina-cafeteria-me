import { Icon, type IconName } from '../../components/ui/Icon'
import { SteamingCup } from '../../components/ui/SteamingCup'
import { PAGES } from '../../config/site'
import { useCurrentTime } from '../../hooks/useCurrentTime'
import { imageSrcSet, imageUrl } from '../../lib/images'
import type { Me } from '../../types/panel'

interface Shortcut {
  href: string
  icon: IconName
  title: string
  detail: string
  /** Se abre en otra pestaña: es el sitio público, y así no se pierde el panel */
  newTab?: boolean
}

const ACCOUNTS: Shortcut = {
  href: '#cuentas',
  icon: 'users',
  title: 'Cuentas del equipo',
  detail: 'Da de alta a alguien, cambia su rol o quítale el acceso.',
}

const SHORTCUTS: Shortcut[] = [
  { href: '#contrasena', icon: 'key', title: 'Mi contraseña', detail: 'Cámbiala cuando quieras.' },
  { href: PAGES.cafe.path, icon: 'cup', title: 'Ver la cafetería', detail: 'La página como la ven tus clientes.', newTab: true },
  { href: PAGES.foro.path, icon: 'film', title: 'Ver el Foro', detail: 'La cartelera y el menú del Foro.', newTab: true },
]

/** \u00a0 = espacio que no se parte: "Buenas tardes" nunca queda en dos renglones. */
function greeting(now: Date): string {
  const hour = now.getHours() // la hora de quien lo abre: el saludo es para esa persona
  if (hour >= 5 && hour < 12) return 'Buenos\u00a0días'
  if (hour >= 12 && hour < 19) return 'Buenas\u00a0tardes'
  return 'Buenas\u00a0noches'
}

export function Home({ me }: { me: Me }) {
  const now = useCurrentTime()
  const shortcuts = me.role === 'owner' ? [ACCOUNTS, ...SHORTCUTS] : SHORTCUTS

  return (
    <>
      <div className="grid items-center gap-8 md:grid-cols-[1fr_15rem] lg:gap-14">
        <div>
          <SteamingCup className="size-16 text-accent" />
          <h1 className="mt-5 text-4xl font-semibold wrap-anywhere md:text-5xl">
            {greeting(now)}, {me.fullName}
          </h1>
          <p className="mt-4 max-w-lg text-lg">
            Pronto podrás editar aquí la cartelera, el menú, los horarios y las fotos.
          </p>
        </div>
        {/* Un cuadro más de la casa: marco de color y sombra, como en la galería */}
        <img
          src={imageUrl('rincon-lampara', 480)}
          srcSet={imageSrcSet('rincon-lampara')}
          sizes="240px"
          width={960}
          height={1280}
          alt=""
          className="hidden aspect-3/4 w-full rotate-2 border-8 border-surface-raised object-cover shadow-frame transition-transform duration-500 hover:rotate-0 md:block"
        />
      </div>

      <h2 className="mt-12 text-2xl font-semibold">¿Qué quieres hacer?</h2>
      <ul className="mt-5 grid gap-x-10 border-t border-line md:grid-cols-2">
        {shortcuts.map(({ href, icon, title, detail, newTab }) => (
          <li key={href} className="border-b border-line">
            <a
              href={href}
              target={newTab ? '_blank' : undefined}
              // noopener: la pestaña nueva no puede tocar esta (window.opener)
              rel={newTab ? 'noopener' : undefined}
              className="group flex items-center gap-4 py-5"
            >
              <span className="grid size-13 shrink-0 place-items-center rounded-full bg-strong text-on-strong transition duration-300 group-hover:-rotate-8 group-hover:scale-108">
                <Icon name={icon} className="size-6" />
              </span>
              <span>
                <span className="block font-display text-xl font-semibold text-heading underline-offset-4 group-hover:underline">
                  {title}
                </span>
                <span className="block">{detail}</span>
                {newTab && <span className="sr-only">(se abre en una pestaña nueva)</span>}
              </span>
              {newTab && <Icon name="external" className="ml-auto size-5 text-accent" />}
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
