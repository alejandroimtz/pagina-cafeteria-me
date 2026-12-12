/**
 * Taza de café con vapor. Es el "cargando" del panel: en esta casa, la espera es con café.
 * El vapor se mueve con CSS (.vapor, en styles/panel.css).
 */
export function SteamingCup({ className = 'size-16' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <g className="vapor">
        <path d="M22 22c-4-4 4-7 0-12" />
        <path d="M31 22c-4-4 4-7 0-12" />
        <path d="M40 22c-4-4 4-7 0-12" />
      </g>
      <path d="M13 28h36v10a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14z" />
      <path d="M49 31h3.5a6.5 6.5 0 0 1 0 13H48" />
      <path d="M9 58h44" />
    </svg>
  )
}
