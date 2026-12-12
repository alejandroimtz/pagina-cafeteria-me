import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'

interface DialogProps {
  title: string
  onClose: () => void
  /** false: Escape no la cierra (para datos que no se vuelven a mostrar) */
  dismissable?: boolean
  children: ReactNode
}

/**
 * Ventana modal con el <dialog> del navegador. showModal() ya trae lo difícil: el foco no se
 * sale de la ventana, Escape cierra, lo de atrás queda inactivo y, al cerrar, el foco regresa.
 * Se muestra mientras el componente exista: para cerrarla, quien la usa deja de dibujarla.
 */
export function Dialog({ title, onClose, dismissable = true, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // useLayoutEffect y no useEffect: su limpieza corre ANTES de que React quite el <dialog>.
  // close() necesita que siga en la página para devolver el foco al botón que la abrió.
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // onKeyDown y no solo onCancel: Chrome ignora preventDefault si se presiona Escape dos veces
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        if (dismissable) onClose()
      }}
      onCancel={(event) => {
        event.preventDefault() // el gesto "atrás" de Android también llega aquí: que decida React
        if (dismissable) onClose()
      }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] bg-surface-raised p-6 text-ink shadow-frame ring-1 ring-line backdrop:bg-black/60 md:p-8"
    >
      <h2 id={titleId} className="text-2xl font-semibold wrap-anywhere">
        {title}
      </h2>
      {children}
    </dialog>
  )
}
