import { business } from '../../data/business'
import { buildStructuredData, serializeJsonLd } from '../../lib/structuredData'

// Se calcula UNA vez al cargar el módulo: los datos no cambian mientras la página está abierta.
const json = serializeJsonLd(buildStructuredData(business, import.meta.env.VITE_SITE_URL))

/** Inserta el JSON-LD. No se ve en pantalla: solo lo leen los buscadores. */
export function StructuredData() {
  // dangerouslySetInnerHTML: React escaparía el JSON como texto; aquí queremos el texto tal cual.
  // Es seguro porque el contenido sale de NUESTROS datos y serializeJsonLd escapa "<".
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
