// Etiquetas posibles para un producto. Un tipo unión de textos:
// si escribes 'recomendad' (mal escrito), TypeScript marca error.
export type TagId = 'recomendado' | 'nuevo' | 'vegetariano' | 'vegano' | 'de-la-casa'

export interface MenuItem {
  id: string // único en todo el menú; React lo usa como key
  name: string
  description?: string // opcional: algunos productos no la necesitan
  price: number // en pesos, sin centavos: 75 -> "$75"
  tags?: TagId[]
}

// Un grupo dentro de una categoría: "Croissants", "Barra de espresso"...
export interface MenuGroup {
  id: string
  title: string
  description?: string
  items: MenuItem[]
}

// Las 4 pestañas del menú
export interface MenuCategory {
  id: string
  title: string
  note?: string // aviso que aplica a toda la categoría (p. ej. tipos de leche)
  groups: MenuGroup[]
}
