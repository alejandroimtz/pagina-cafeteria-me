# Mientras Espero · Café galería

Sitio web de **Mientras Espero**, un café galería con dos sucursales en el Centro de Tehuacán, Puebla: **Reforma** y **Foro&Café**. El local tiene un estilo vintage, con pinturas y piezas de teatro, y el sitio sigue esa idea: las fotos van en marcos de cuadro, los títulos parecen fichas de museo ("Sala I · El menú") y las etiquetas imitan boletos.

> **Estado:** versión 1.0 terminada en código. Falta publicarla: hosting, dominio y HTTPS.

## Qué incluye

- **Inicio:** foto de la entrada, frase de la marca y botones para ver el menú o pedir por WhatsApp.
- **Menú:** más de 50 productos en 4 pestañas (bebidas calientes, frías, alimentos y postres). Es texto legible, no un PDF. Cada producto tiene un botón **"Pedir"** que abre WhatsApp con el mensaje ya escrito.
- **Nosotros:** el concepto del lugar.
- **Galería:** 12 fotos del local.
- **Ubicación:** una tarjeta por sucursal con dirección, horario, aviso de **"Abierto ahora / Abre a las…"** calculado con la zona horaria del local, botón **"Cómo llegar"** y mapa de Google.
- **Contacto:** WhatsApp con mensajes rápidos (pedido, pedido a domicilio, pregunta) y redes sociales de cada sucursal.

## Tecnologías

| | |
|---|---|
| Interfaz | [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) |
| Compilación | [Vite 8](https://vite.dev) |
| Estilos | [Tailwind CSS 4](https://tailwindcss.com): los colores y las fuentes se definen con `@theme` en `src/styles/index.css` |
| Fuentes | Fraunces y DM Sans, servidas desde el propio sitio con [Fontsource](https://fontsource.org) |
| Imágenes | [sharp](https://sharp.pixelplumbing.com): convierte las fotos a WebP en varios tamaños |
| Revisión de código | [oxlint](https://oxc.rs) |
| Backend | [FastAPI](https://fastapi.tiangolo.com) + PostgreSQL, en [`backend/`](backend/README.md) |

El sitio pide a la API la cartelera, el menú, los horarios y las fotos. Los pedidos se hacen por WhatsApp.

## Cómo correrlo

**Requisitos:** Node.js 22 o superior y npm.

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
```

Para ver la cartelera y los datos de la base, enciende también la API en otra terminal
(pasos en [`backend/README.md`](backend/README.md)). Vite le reenvía todo lo que empiece con `/api`.

El **panel de administración** está en http://localhost:5173/panel/. La primera cuenta se crea desde la
terminal (`create-owner`, en [`backend/README.md`](backend/README.md)).

**Si la API no responde**, el menú, los horarios y la galería usan los datos que trae el propio sitio.
La cartelera muestra un aviso, porque una función vieja o inventada sería peor que ninguna.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm run build` | Revisa los tipos y compila el sitio en `dist/` |
| `npm run preview` | Sirve `dist/` con las **mismas cabeceras de seguridad que producción** |
| `npm run lint` | Revisa el código con oxlint |
| `npm run images` | Regenera las fotos optimizadas (ver abajo) |

### Variables de entorno

| Variable | Dónde vive | Para qué |
|---|---|---|
| `VITE_SITE_URL` | `.env.development` y `.env.production` (sí se suben a Git) | URL completa del sitio, usada en el SEO, Open Graph, el sitemap y los datos estructurados |
| `VITE_WHATSAPP_NUMBER` | `.env.development.local` (**no** se sube) | Número de WhatsApp para pruebas. Si no se define, se usa el de la cafetería |

Toda variable que empieza con `VITE_` termina **visible en el navegador**. Aquí no se guarda ningún secreto. La plantilla está en [`.env.example`](.env.example).

> ⚠️ `.env.production` todavía tiene un dominio de ejemplo. Mientras no se cambie, `npm run build` muestra una advertencia.

## Cómo cambiar el contenido

Los textos y datos están **separados del diseño**, en `src/data/`. Para cambiar algo no hace falta tocar componentes.

> El menú, las casas y la galería de `src/data/` son la carga inicial de la base y el **respaldo** del sitio.
> Con la API encendida manda lo que diga la base; el panel para editarla llegará en el sprint 5.


| Quiero cambiar… | Archivo |
|---|---|
| Precios, productos o etiquetas del menú | [`src/data/menu.ts`](src/data/menu.ts) |
| Horarios, direcciones, teléfono o redes | [`src/data/business.ts`](src/data/business.ts) |
| El texto de "Nosotros" | [`src/data/about.ts`](src/data/about.ts) |
| Fotos de la galería y sus descripciones | [`src/data/gallery.ts`](src/data/gallery.ts) |

TypeScript revisa que los datos tengan la forma correcta. Por ejemplo, si a un producto le falta el precio, el proyecto no compila.

Un cambio de horario en `business.ts` se refleja automáticamente en la sección Ubicación, el pie de página, el aviso de "Abierto ahora" y los datos que lee Google.

### Agregar o cambiar fotos

1. Pon la foto original en `fotos-originales/`. Esa carpeta no se sube a Git porque las fotos del celular pesan varios MB y traen datos de ubicación.
2. Regístrala en la lista `photos` de [`scripts/optimize-images.mjs`](scripts/optimize-images.mjs) con un nombre descriptivo.
3. Corre `npm run images`. El script:
   - genera versiones WebP de 480, 720 y 960 px en `src/assets/images/`;
   - **borra los metadatos EXIF**, incluida la ubicación GPS;
   - regenera la imagen para compartir (`og-image.jpg`) y el ícono de iPhone.
4. Agrégala en `src/data/gallery.ts` con su texto alternativo (`alt`).

## Estructura

```
src/
├── sections/      Una por sección de la página (Hero, Menu, About, Gallery, Location, Contact)
├── components/
│   ├── layout/    Encabezado, pie de página y enlace "saltar al contenido"
│   ├── ui/        Piezas reutilizables: botones, horario, estado abierto/cerrado, mapa…
│   └── seo/       Datos estructurados (JSON-LD)
├── data/          El contenido: menú, sucursales, galería, nosotros
├── types/         La "forma" de esos datos (interfaces de TypeScript)
├── lib/           Funciones puras: precios, horarios, enlaces de WhatsApp y Maps, imágenes
├── context/       ContentProvider: pide el contenido a la API y lo reparte a toda la página
├── hooks/         useCurrentTime (actualiza el estado "abierto ahora" cada minuto), useCartelera, useTheme
├── config/        Configuración compartida con vite.config.ts (tamaños de imagen)
└── styles/        Tema de Tailwind: colores, fuentes, sombras y animaciones
backend/           API (FastAPI), modelos, migraciones y pruebas
scripts/           optimize-images.mjs, check-contrast.mjs, export-seed.mjs
security-headers.ts  Cabeceras HTTP de seguridad
vite.config.ts       Plugins propios: robots.txt, sitemap.xml, preload de la foto principal y _headers
```

## Decisiones de calidad

### Accesibilidad
- HTML semántico (`header`, `nav`, `main`, `section`, `figure`) y un solo `h1`.
- Todo funciona **con teclado**. Las pestañas del menú siguen el patrón WAI-ARIA y se recorren con las flechas.
- Enlace "Saltar al contenido", foco visible y textos alternativos en todas las fotos.
- Contraste verificado: todos los colores de texto superan **4.5:1** sobre el fondo crema.
- Las animaciones se desactivan si el sistema tiene activado **"reducir movimiento"**.

### Rendimiento
- Diseño **mobile-first**.
- Imágenes WebP con `srcset`/`sizes`: cada pantalla descarga solo el tamaño que necesita.
- Galería con carga diferida (`loading="lazy"`).
- La foto principal se **precarga desde el HTML**, así empieza a descargarse antes de que corra React.
- El mapa de Google se carga **solo al pedirlo** (patrón de fachada). Así no se descargan cientos de KB que la mayoría de visitantes no usa.
- Los archivos con hash se guardan en caché por 1 año.

### SEO local
- Título, descripción, URL canónica y etiquetas **Open Graph**, para que el enlace se vea bien al compartirlo por WhatsApp o Facebook.
- **Datos estructurados** (`CafeOrCoffeeShop` de schema.org) para cada sucursal: dirección, coordenadas, horario, teléfono y redes. Se generan desde `src/data/business.ts`.
- `robots.txt` y `sitemap.xml` se generan al compilar con la URL del sitio.

### Seguridad
- Panel con sesión en cookie `HttpOnly`, contraseñas en Argon2id, límite de intentos y permisos revisados en el servidor.
- Ningún secreto en el frontend. Los `.env` con datos privados están en `.gitignore`.
- **Content-Security-Policy estricta**, sin `'unsafe-inline'`: solo se permiten recursos propios y el mapa de Google. Se probó que bloquea scripts inyectados.
- HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y `Cross-Origin-Opener-Policy`, definidas en [`security-headers.ts`](security-headers.ts).
- `npm audit`: 0 vulnerabilidades.

### Resultados medidos

Primera auditoría de Lighthouse en móvil (antes de la fase de SEO y rendimiento):

| Accesibilidad | Buenas prácticas | CLS | TBT |
|---|---|---|---|
| **100** | **100** | **0** | 60 ms |

Después del preload y del tamaño de 720 px, la foto principal tarda **≈ 2.5 s** en pintarse en un celular emulado con 4G lenta. Antes tardaba 2.7 s. Las métricas finales se medirán en producción.

## Hoja de ruta

**Para publicar la v1.0:**
- [ ] Elegir hosting y dominio, y actualizar `VITE_SITE_URL`
- [ ] Verificar HTTPS y las cabeceras en el sitio real
- [ ] Lighthouse en producción y prueba de resultados enriquecidos de Google
- [ ] Contenido por confirmar con la cafetería: historia de "Nosotros", frase del Inicio, enlace de Uber Eats

**Ideas para la versión 2:**
- Panel de administración (en curso): ya tiene inicio de sesión y cuentas; falta editar el contenido
- Carrito de pedidos en la web
- Pagos en línea
- Visor de fotos ampliadas en la galería
- Trusted Types en la política de seguridad

## Créditos

- **Código:** desarrollado por <!-- TU NOMBRE --> como proyecto de portafolio.
- **Fotografías, logotipo, nombre y contenido del menú:** pertenecen a Mientras Espero y se usan con su autorización. No se pueden reutilizar sin su permiso.
