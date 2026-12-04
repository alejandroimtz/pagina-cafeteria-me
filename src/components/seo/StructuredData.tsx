import { serializeJsonLd } from '../../lib/structuredData'

/**
 * Inserta un bloque JSON-LD. No se ve en pantalla: solo lo leen los buscadores.
 * Cada página le pasa SUS datos (la cafetería: marca + sucursales; el Foro: + funciones).
 */
export function StructuredData({ data }: { data: unknown }) {
  // dangerouslySetInnerHTML: React escaparía el JSON como texto; aquí queremos el texto tal cual.
  // Es seguro porque el contenido sale de NUESTROS datos y serializeJsonLd escapa "<".
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
}
