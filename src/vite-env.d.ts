/// <reference types="vite/client" />

// Le decimos a TypeScript qué variables de entorno existen y de qué tipo son.
// Así import.meta.env.VITE_WHATSAPP_NUMBER tiene autocompletado y se revisa al compilar.
interface ImportMetaEnv {
  readonly VITE_WHATSAPP_NUMBER?: string
  readonly VITE_SITE_URL: string // obligatoria: definida en .env.development y .env.production
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
