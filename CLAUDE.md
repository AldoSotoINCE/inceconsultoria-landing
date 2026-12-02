# INCE Consultoría — landing

Landing de INCE Consultoría (unidad de verificación eléctrica y de gas LP en Tijuana).
React 19 + Vite + TypeScript, CSS plano en `src/styles.css`, textos en `src/i18n/{es,en}.ts`.
Gestor de paquetes: **pnpm** (`pnpm run dev`, `pnpm run build`, `pnpm run lint`).

## Reglas de diseño (obligatorias)

- **Nada de colores degradados.** Ni `linear-gradient`, ni `radial-gradient`, ni velos con degradado sobre fotos. Superficies de color sólido.
- **Nada de chips.** No usar etiquetas/badges/tags en forma de píldora pequeña para kickers, categorías o normas. Esos textos van como texto plano con peso o color.
- **Nada de cosas "vibe code".** Evitar el exceso de cards (no envolver todo en tarjetas) y no presentar texto como listas con viñetas (`<ul>` de bullets) cuando debería ser prosa o una tabla/definición bien maquetada.

## Sistema visual

Estructura inspirada en Wise (lienzo claro, titulares grandes, botones en píldora, una sección que se invierte a azul INCE) **con la paleta de INCE**, nunca la de Wise:

| Rol | Color |
|-----|-------|
| Azul INCE para CTA y enlaces (`--accent`, versión calmada del azul del logo `#0054c0`) | `#1a56a8` |
| Azul profundo para superficies grandes (sección invertida), descansa la vista | `#17406f` |
| Texto de titulares (gris casi negro, neutro) | `#1c1d21` |
| Grises del logotipo (texto secundario, líneas) | `#5f6168`, `#8e9096`, `#dfe0e3` |
| Banda clara | `#f2f3f5` |
| Blanco | `#ffffff` |

- Nunca usar el azul vivo `#0054c0` como fondo de una sección completa: cansa la vista.
- **INCE no usa marino/índigo ni dorado/amarillo.** Solo azul del logo, grises neutros y blanco. Los oscuros (tema oscuro) son grafito neutro, nunca azul-morado.
- Tipografía moderna pero formal: **Manrope** (700) para titulares (`--font-display`), **Inter** para texto. Ambas se sirven desde el propio sitio con `@fontsource-variable/*` (importadas al inicio de `styles.css`); no volver a cargarlas desde Google Fonts, porque la política de cookies dice que no se hace. Tracking negativo moderado; nada de pesos 900 "a gritos".
- Botones en píldora (`9999px`). Fotos con radio `1.75rem`.
- Navegación corporativa (`Header.tsx`): franja superior azul profundo (acreditación ema, teléfono, correo, idioma y tema; solo escritorio) y barra principal blanca fija con enlaces en texto y subrayado de 3px en la sección activa; CTA "Cotizar" lleno. En móvil, botón Menú con cajón.
- Un CTA lleno por bloque; la acción secundaria es un enlace subrayado.
- Tokens en `:root` y `[data-theme="dark"]` de `src/styles.css`; usar siempre las variables.

## Páginas legales

- El build es multi-página (`vite.config.ts`): `index.html` (landing), `avisodeprivacidad/index.html` y `politicadecookies/index.html`, ambas montan `src/legal.tsx` → `LegalPage`. Rutas centralizadas en `legalPaths` (`src/config.ts`).
- Textos en `privacy` y `cookies` de `src/i18n/{es,en}.ts`, en prosa (sin viñetas). Si cambia lo que recoge el formulario, o se agrega analítica/píxeles, actualizar ambos documentos y la fecha `privacy.updated`.
- El sitio **no** usa cookies; solo `localStorage` (`ince-theme`, `ince-lang`, `ince-cookies`). Por eso el aviso de cookies es informativo ("Entendido"). Si algún día se agregan cookies de análisis o publicidad, hace falta un aviso con aceptar/rechazar antes de cargarlas.
- Los textos legales son un borrador: deben validarse con asesoría jurídica antes de publicar.

## Google Maps y reseñas

- Mapa (`MapEmbed`): fachada con dirección y botón "Ver mapa"; el iframe de Google solo se carga al pulsarlo, porque instala cookies. Con `VITE_GOOGLE_PLACE_ID` + `VITE_GOOGLE_MAPS_EMBED_KEY` usa el embed oficial; sin ellos, el embed público por dirección.
- Reseñas (`Reviews`, `RatingSummary`): se leen directo de Places API (New) desde el navegador con `VITE_GOOGLE_PLACES_KEY` + `VITE_GOOGLE_PLACE_ID` (clave restringida por referer y cuota diaria; caché de 1 h en `sessionStorage`), o, si no hay clave, de un endpoint propio (`VITE_REVIEWS_URL`, ver `docs/endpoint-resenas-google.md`). Si cambia el origen de los datos, revisar la política de cookies. Sin datos no se muestra nada. **Nunca** escribir reseñas o calificaciones a mano.
- Estrellas en azul profundo, nunca amarillas. Reseñas en tarjetas suaves (fondo `--band`, radio `1.75rem`) en dos columnas, con título, calificación y botones a la izquierda; es la única excepción a "sin tarjetas", pedida explícitamente.
- `VITE_REVIEWS_MOCK=1` solo para revisar el diseño en desarrollo.

## Animación

- Hero: el kicker (logo de ema + "Unidad de verificación acreditada por EMA") queda **fijo**; solo el `h1` se escribe con cursor (`src/components/Typewriter.tsx`, `src/lib/motion.ts`); luego aparece el resto. `Typewriter` primero mide cómo se parte el texto completo en renglones y luego escribe cada renglón en su lugar (`.tw-line`, sin corte posible), así nada se reacomoda mientras se escribe; vuelve a medir si cambia el ancho o carga la tipografía.
- Scroll: `useScrollReveal` (en `src/lib/motion.ts`) revela bloques al entrar en pantalla; para animar algo nuevo, agregar su selector a `REVEAL`.
- Respetar siempre `prefers-reduced-motion`: el texto aparece completo y no hay animaciones.
- Lectores de pantalla reciben el texto completo desde el inicio (el texto animado va con `aria-hidden`).
