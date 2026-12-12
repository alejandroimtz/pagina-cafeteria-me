import { useId, useState, type ComponentProps } from 'react'

type TextFieldProps = Omit<ComponentProps<'input'>, 'id' | 'className'> & {
  label: string
  name: string
  hint?: string
}

/** Campo de texto con su etiqueta. Si es una contraseña, agrega un botón para verla. */
export function TextField({ label, hint, type = 'text', ...props }: TextFieldProps) {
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
      <div className="mt-2 flex gap-2">
        <input
          {...props}
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-describedby={hint ? `${id}-ayuda` : undefined}
          // text-base (16 px): con letra más chica, el iPhone hace zoom al tocar el campo
          className="min-h-12 w-full min-w-0 rounded-md border-2 border-heading/70 bg-surface px-4 text-base text-ink"
        />
        {isPassword && (
          <button
            type="button"
            aria-pressed={visible}
            aria-label={`Mostrar ${label.toLowerCase()}`}
            onClick={() => setVisible(!visible)}
            className="min-h-12 w-20 shrink-0 text-sm font-medium text-accent hover:underline"
          >
            {visible ? 'Ocultar' : 'Ver'}
          </button>
        )}
      </div>
    </div>
  )
}
