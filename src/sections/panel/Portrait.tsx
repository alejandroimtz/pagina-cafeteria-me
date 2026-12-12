const SIZES = {
  md: 'size-11 text-base',
  lg: 'size-18 text-2xl',
}

/** "Ana López Ruiz" → "AL". Array.from y no [0]: no parte en dos un emoji o una letra rara. */
function initials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase()
}

/** Retrato enmarcado con las iniciales, como los cuadros de la casa. Decorativo: el nombre va al lado. */
export function Portrait({ name, size = 'md', off = false }: { name: string; size?: keyof typeof SIZES; off?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`retrato grid shrink-0 place-items-center bg-inverse font-display font-semibold text-on-inverse transition duration-500 ${SIZES[size]} ${off ? 'opacity-60 grayscale' : ''}`}
    >
      {initials(name)}
    </span>
  )
}
