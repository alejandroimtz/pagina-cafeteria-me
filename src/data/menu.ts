import type { MenuCategory, TagId } from '../types/menu'

// Texto visible de cada etiqueta. Record<TagId, string> obliga a que
// TODAS las etiquetas tengan su texto: si agregas una nueva y olvidas esto, hay error.
export const tagLabels: Record<TagId, string> = {
  recomendado: 'Recomendado',
  nuevo: 'Nuevo',
  vegetariano: 'Vegetariano',
  vegano: 'Vegano',
  'de-la-casa': 'De la casa',
}

// Opciones de leche (aplican a las bebidas con leche)
export const milkOptions = {
  included: ['entera', 'deslactosada'], // ambas sin costo extra
  plantBased: ['coco', 'almendra'],
  plantBasedExtra: 15,
  extraMilkShot: 25,
}

// Fuente: menú de Uber Eats (diciembre 2026), con ortografía corregida y revisado con el dueño.
// Etiquetas: por ahora solo "de la casa". El dueño indicó que lo que lleva queso NO es
// vegetariano, así que esa etiqueta no aplica a ningún producto actual.
// "Recomendado" y "nuevo" quedan disponibles para cuando el dueño los quiera usar.
export const menu: MenuCategory[] = [
  {
    id: 'calientes',
    title: 'Bebidas calientes',
    note: `Bebidas con leche: entera o deslactosada sin costo. Cámbiala por leche vegetal de coco o almendra por +$${milkOptions.plantBasedExtra}. Shot extra de leche: +$${milkOptions.extraMilkShot}.`,
    groups: [
      {
        id: 'espresso',
        title: 'Barra de espresso',
        items: [
          { id: 'espresso-sencillo', name: 'Espresso', description: 'Shot sencillo, extracción corta y concentrada.', price: 34 },
          { id: 'espresso-doble', name: 'Espresso doble', description: 'Doble shot de espresso.', price: 39 },
          { id: 'americano', name: 'Americano', description: 'Espresso diluido en agua caliente.', price: 35 },
          { id: 'americano-cortado', name: 'Americano cortado', description: 'Espresso, agua caliente y un toque de leche.', price: 38 },
          { id: 'cafe-de-olla', name: 'Café de olla', description: 'Bebida tradicional mexicana de café al estilo de olla.', price: 44 },
          { id: 'lechero', name: 'Lechero', description: 'Espresso y leche caliente, con más leche que café.', price: 44 },
          { id: 'cappuccino', name: 'Cappuccino', description: 'Espresso, leche vaporizada y espuma de leche.', price: 46 },
          { id: 'flat-white', name: 'Flat white', description: 'Espresso y leche texturizada con microespuma fina.', price: 48 },
          { id: 'moka-oaxaca', name: 'Moka de chocolate oaxaqueño', description: 'Espresso, leche y chocolate de Oaxaca.', price: 55 },
          { id: 'moka-blanco', name: 'Moka de chocolate blanco', description: 'Espresso, leche y chocolate blanco.', price: 57 },
          { id: 'chai-manchado', name: 'Chai manchado', description: 'Té chai con un toque de espresso.', price: 60 },
          { id: 'chai-latte', name: 'Chai latte Mientras Espero', description: 'Té chai especiado con leche, estilo latte.', price: 58, tags: ['de-la-casa'] },
          { id: 'matcha-latte', name: 'Matcha latte', description: 'Té matcha con leche, estilo latte.', price: 55 },
          { id: 'matcha-menta', name: 'Matcha menta latte', description: 'Té matcha, leche y menta.', price: 58 },
          { id: 'golden-milk', name: 'Golden milk', description: 'Leche con cúrcuma.', price: 59 },
          { id: 'chocolate-oaxaca', name: 'Chocolate oaxaqueño', description: 'Bebida de chocolate de Oaxaca.', price: 54 },
          { id: 'chocolate-blanco', name: 'Chocolate blanco', description: 'Bebida a base de chocolate blanco.', price: 55 },
        ],
      },
      {
        id: 'te',
        title: 'Té',
        items: [
          { id: 'te-temple', name: 'Té verde Temple of Heaven', description: 'Suave y aromático.', price: 49 },
          { id: 'te-verde-menta', name: 'Té verde con menta', price: 50 },
          { id: 'te-negro-durazno', name: 'Té negro con durazno', price: 50 },
          { id: 'te-negro-zarzamora', name: 'Té negro con zarzamora', price: 50 },
          { id: 'te-blanco-zarzamora', name: 'Té blanco con zarzamora', price: 54 },
          { id: 'cereza-cafe', name: 'Infusión de cereza de café', description: 'Infusión de cáscara de cereza de café.', price: 49 },
        ],
      },
      {
        id: 'yogui-chai',
        title: 'Yogui chai',
        items: [
          { id: 'golden-chai', name: 'Golden chai', description: 'Chai especiado de tono dorado y aromático.', price: 52 },
          { id: 'cacao-chai', name: 'Cacao chai', description: 'Té chai y cacao.', price: 52 },
          { id: 'special-chai', name: 'Special chai', description: 'Mezcla especial de té y especias.', price: 52 },
        ],
      },
      {
        id: 'tisanas',
        title: 'Tisana frutal',
        items: [
          { id: 'fantasia-tropical', name: 'Fantasía tropical', description: 'Infusión frutal con notas tropicales.', price: 49 },
          { id: 'moras-selva', name: 'Moras de la selva', description: 'Infusión frutal de moras.', price: 49 },
          { id: 'frutas-caribenas', name: 'Frutas caribeñas', description: 'Mezcla de frutas caribeñas en infusión.', price: 49 },
          { id: 'blue-tropic', name: 'Blue tropic', description: 'Mezcla de frutas en infusión.', price: 49 },
          { id: 'maracuya', name: 'Maracuyá', description: 'Tisana de maracuyá.', price: 49 },
        ],
      },
    ],
  },
  {
    id: 'frias',
    title: 'Bebidas frías',
    groups: [
      {
        id: 'fresquitas',
        title: 'Bebidas fresquitas',
        items: [
          { id: 'smoothie', name: 'Smoothie', description: 'Fruta de temporada, yogur griego y hielo frappé.', price: 85 },
          { id: 'chamoyada', name: 'Chamoyada', description: 'Hielo frappé, fruta de temporada y chamoy.', price: 85 },
          { id: 'granizado', name: 'Granizado', description: 'Fruta de temporada y hielo frappé.', price: 80 },
        ],
      },
    ],
  },
  {
    id: 'alimentos',
    title: 'Alimentos',
    groups: [
      {
        id: 'croissants',
        title: 'Croissants',
        description: 'Pan hojaldrado y mantecoso.',
        items: [
          { id: 'croissant-jamon', name: 'Jamón de pierna y queso', price: 75 },
          { id: 'croissant-tres-quesos', name: 'Tres quesos', price: 85 },
          { id: 'croissant-portobello', name: 'Portobellos y queso de cabra', price: 90 },
        ],
      },
      {
        id: 'chapatas',
        title: 'Chapatas',
        description: 'Pan blanco italiano elaborado con aceite de oliva.',
        items: [
          { id: 'chapata-pollo', name: 'Pollo y mostaza', description: 'Pollo desmechado y salsa de mostaza.', price: 85 },
          { id: 'chapata-champinon', name: 'Champiñón y queso', description: 'Champiñones y queso.', price: 85 },
          { id: 'chapata-verde', name: 'Verde', description: 'Hojas y germinado, queso panela y aguacate.', price: 85 },
          { id: 'chapata-tres-quesos', name: 'Tres quesos', description: 'Mezcla de tres quesos.', price: 90 },
          { id: 'chapata-jamon-pollo', name: 'Jamón de pierna y pollo', description: 'Jamón de pierna y pollo.', price: 85 },
          { id: 'chapata-adobada', name: 'Carne adobada', description: 'Carne adobada.', price: 95 },
          { id: 'chapata-portobello', name: 'Portobello y queso de cabra', description: 'Portobello y queso de cabra.', price: 95 },
        ],
      },
      {
        id: 'ensaladas-tostas',
        title: 'Ensaladas y tostas',
        items: [
          { id: 'ensalada-me', name: 'Ensalada Mientras Espero', description: 'Mix de hojas y germinado, parmesano, arándanos, champiñones, pollo y tocino.', price: 95, tags: ['de-la-casa'] },
          { id: 'ensalada-mediterranea', name: 'Ensalada mediterránea', description: 'Mix de hojas y germinado, tomate, aguacate, pepino, pollo y tocino.', price: 90 },
          { id: 'ensalada-verde', name: 'Ensalada verde', description: 'Mix de hojas y germinado, queso panela y aguacate.', price: 85 },
          { id: 'tosta-moras', name: 'Tosta de moras', description: 'Pan de hogaza tostado, ricotta, mix de moras, nuez y miel.', price: 70 },
          { id: 'tosta-prosciutto', name: 'Tosta prosciutto', description: 'Pan de hogaza tostado, parmesano, mantequilla de tomillo y jamón serrano.', price: 80 },
          { id: 'tosta-aguacate', name: 'Tosta de aguacate', description: 'Pan de hogaza tostado, queso de cabra, aguacate y semillas de calabaza tostadas.', price: 70 },
        ],
      },
    ],
  },
  {
    id: 'postres',
    title: 'Postres',
    groups: [
      {
        id: 'postres-autor',
        title: 'Postres de autor',
        items: [
          { id: 'favorito-manufactura', name: 'El favorito de la manufactura', description: 'Postre de autor, receta propia de la casa.', price: 75, tags: ['de-la-casa'] },
        ],
      },
    ],
  },
]
