// Configuración del tema claro/oscuro, compartida por la app (useTheme)
// y por vite.config.ts (que inserta THEME_INIT_SCRIPT en el <head> y calcula su hash para la CSP).

export type Theme = 'light' | 'dark'

/** Clave en localStorage. Solo existe si la persona ELIGIÓ un tema con el botón. */
export const THEME_STORAGE_KEY = 'me-theme'

export const DARK_QUERY = '(prefers-color-scheme: dark)'

/**
 * Script que corre ANTES de pintar la página (va en línea en el <head>).
 * Decide el tema así: 1) lo que la persona eligió antes; 2) si no eligió, lo que pide su sistema.
 *
 * Es JavaScript simple (sin módulos ni TypeScript) porque se inserta tal cual en el HTML.
 * try/catch: localStorage puede fallar (modo privado de algunos navegadores, cookies bloqueadas);
 * en ese caso la página simplemente queda en claro, nunca rota.
 *
 * ⚠️ Cualquier cambio a este texto cambia su hash: vite.config.ts lo recalcula solo.
 */
export const THEME_INIT_SCRIPT =
  `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');` +
  `if(t!=='light'&&t!=='dark'){t=matchMedia('${DARK_QUERY}').matches?'dark':'light'}` +
  `document.documentElement.dataset.theme=t}catch(e){}})()`
