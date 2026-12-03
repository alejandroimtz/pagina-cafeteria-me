// Enlace "Saltar al contenido": invisible hasta que recibe el foco con Tab.
// Permite a quien navega con teclado o lector de pantalla saltarse el menú.
export function SkipLink() {
  return (
    <a
      href="#contenido"
      className="sr-only rounded-full bg-burgundy px-5 py-3 font-medium text-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100]"
    >
      Saltar al contenido
    </a>
  )
}
