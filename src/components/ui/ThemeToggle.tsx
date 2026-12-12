import { useTheme } from '../../hooks/useTheme'

/**
 * Botón de modo oscuro. Es un botón "de alternar": aria-pressed le dice al lector
 * de pantalla si está activado ("Modo oscuro, botón, presionado").
 * El nombre NO cambia; lo que cambia es su estado. Así no se anuncia algo confuso
 * como "Modo claro" cuando en realidad estás en modo oscuro.
 *
 * onInverse: versión crema, para ponerlo sobre un panel borgoña.
 */
export function ThemeToggle({ onInverse = false }: { onInverse?: boolean }) {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isDark}
      aria-label="Modo oscuro"
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      // group: permite que el ícono (hijo) reaccione al hover/focus del botón (padre)
      // active:scale-90: al tocar en el celular (donde no existe "hover") el botón se hunde un poco
      className={`group inline-flex size-11 items-center justify-center rounded-full transition duration-200 active:scale-90 ${
        onInverse
          ? 'text-on-inverse hover:bg-inverse-deep focus-visible:bg-inverse-deep'
          : 'text-heading hover:bg-muted focus-visible:bg-muted'
      }`}
    >
      {/* Muestra lo que verás AL PRESIONAR: luna en claro, sol en oscuro.
          Al pasar el puntero (o llegar con Tab): el sol gira; la luna se inclina. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={`size-5 transition-transform duration-500 ease-out group-hover:scale-115 group-focus-visible:scale-115 ${
          isDark
            ? 'group-hover:rotate-90 group-focus-visible:rotate-90'
            : 'group-hover:-rotate-20 group-focus-visible:-rotate-20'
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isDark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </>
        ) : (
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        )}
      </svg>
    </button>
  )
}
