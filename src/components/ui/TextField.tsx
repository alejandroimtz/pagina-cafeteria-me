import { useId, useState, type ComponentProps } from 'react'
import { Icon, type IconName } from './Icon'

type TextFieldProps = Omit<ComponentProps<'input'>, 'id' | 'className'> & {
  label: string
  name: string
  icon: IconName
  hint?: string
}

/** Campo de texto con su etiqueta y un ícono. Si es una contraseña, agrega un botón para verla. */
export function TextField({ label, icon, hint, type = 'text', ...props }: TextFieldProps) {
  const id = useId() // id único: conecta el <label> con su <input>
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-heading">
        {label}
      </label>
      {hint && (
        <p id={`${id}-ayuda`} className="mt-1 text-sm">
          {hint}
        </p>
      )}
      {/* group: el ícono (hermano del input) cambia de color cuando el campo tiene el foco */}
      <div className="group relative mt-2">
        <Icon
          name={icon}
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-heading/70 transition-colors group-focus-within:text-accent"
        />
        <input
          {...props}
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-describedby={hint ? `${id}-ayuda` : undefined}
          // text-base (16 px): con letra más chica, el iPhone hace zoom al tocar el campo
          className={`min-h-13 w-full rounded-md border-2 border-heading/70 bg-surface pl-12 text-base text-ink transition-colors hover:border-heading focus:border-accent ${isPassword ? 'pr-14' : 'pr-4'}`}
        />
        {isPassword && (
          <button
            type="button"
            aria-pressed={visible}
            aria-label={`Mostrar ${label.toLowerCase()}`}
            title={visible ? 'Ocultar' : 'Mostrar'}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-1 right-1 grid w-12 place-items-center rounded-md text-accent transition hover:bg-muted active:scale-90"
          >
            <Icon name={visible ? 'eye-off' : 'eye'} className="size-5" />
          </button>
        )}
      </div>
    </div>
  )
}
