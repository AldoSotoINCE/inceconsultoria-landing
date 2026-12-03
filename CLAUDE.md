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
- Contacto (`Contact.tsx`): sección invertida (`.section--ink`, fondo `--surface-ink`) a todo el ancho, de arriba abajo: cabecera (kicker, título, lead debajo del título), la **hoja de cotización**, la franja de canales (WhatsApp, correo, teléfono en texto grande separados por líneas verticales finas) y la banda de ubicación (dirección, "Abrir en Google Maps", redes y mapa). La calificación de Google no va aquí (está en Reseñas).
- Cotización (`QuoteWizard.tsx`): **asistente de una pregunta a la vez** sobre una hoja propia (fondo `--sheet`: blanca en claro, grafito en oscuro; radio `1.75rem`; dentro se usan los tokens `--sheet-*`) para que se lea dónde empieza la solicitud. Tres niveles de jerarquía: título de la sección → encabezado de la hoja ("Solicita tu cotización" + "Paso N de M · nombre del paso" + barra de progreso `role="progressbar"`) → pregunta del paso (más chica que el título de la sección) y su respuesta. Siete pasos: nombre; celular + correo opcional; norma (Eléctrica preseleccionada, con código y nombre oficial de `t.about.norms`); motivo; giro; descripción; revisión (resumen con "Editar" por fila, adjuntos opcionales, aviso de privacidad y enviar). Las respuestas únicas son filas de texto con líneas finas, flecha y ✓, que avanzan solas al elegir; "Otro" abre un campo y pide "Continuar"; en escritorio motivo y giro van en dos columnas. Enter avanza, "Atrás" conserva lo escrito, "Editar" regresa a la revisión, el foco va al primer control de cada paso (o al primer error) y el cambio de paso se anuncia con `aria-live`. "Continuar"/"Enviar" es la única píldora llena; "Atrás" es texto. Estado en React puro (sin librerías de formularios); el envío arma el mismo `FormData` de siempre (ver `toFormData`) con el campo trampa `website`.
- Verificación humana (`HumanCheck.tsx`, `src/lib/turnstile.ts`): Cloudflare Turnstile en modo `interaction-only` (casi siempre invisible) que **solo se carga al llegar al paso de revisión** con `VITE_TURNSTILE_SITEKEY`; el token va en `cf-turnstile-response` del `FormData`, se reinicia tras cada envío y un 400 con `code: verificacion_humana` muestra su propio aviso. Sin la variable no se carga nada. El aviso de privacidad y la política de cookies todavía no lo mencionan (decisión del usuario).
- Qué **no** volver a hacer en Contacto (rechazado por el cliente): el formulario largo con todos los campos a la vista, la rejilla datos (1) + formulario (2), paneles grises con campos en píldora, campos solo con línea inferior sobre el mismo fondo que la cabecera (el formulario se funde con la sección), pestañas de norma, bandejas segmentadas, cajas con borde por opción, notas con barra lateral, sombras pesadas, `<select>` nativo (se rompe en Safari) y radios/checkbox nativos sin estilo.
- Un CTA lleno por bloque; la acción secundaria es un enlace subrayado.
- Tokens en `:root` y `[data-theme="dark"]` de `src/styles.css`; usar siempre las variables.

## Datos de contacto y variables de entorno

- Teléfono, WhatsApp, correo, dirección y redes salen de `VITE_*` (ver `.env.example`; copiar a `.env`, que git ignora). **No poner datos de contacto fijos en el código.** Si una variable falta, ese dato simplemente no se muestra (encabezado, pie, contacto, mapa, enlaces de WhatsApp); el build no falla.
- El texto "664 684 3379" y los enlaces `tel:` y `wa.me` se arman solos desde los números en dígitos (`VITE_PHONE_NUMBER`, `VITE_WHATSAPP_NUMBER`). Los datos estructurados (JSON-LD) los genera `vite.config.ts` con las mismas variables.
- Vite incrusta las variables al compilar: en el hosting hay que definirlas antes del build. Los textos legales (aviso de privacidad) llevan el teléfono y correo escritos en prosa a propósito y hay que mantenerlos a mano.

## Páginas legales

- El build es multi-página (`vite.config.ts`): `index.html` (landing), `avisodeprivacidad/index.html` y `politicadecookies/index.html`, ambas montan `src/legal.tsx` → `LegalPage`. Rutas centralizadas en `legalPaths` (`src/config.ts`).
- Textos en `privacy` y `cookies` de `src/i18n/{es,en}.ts`, en prosa (sin viñetas). Si cambia lo que recoge el formulario, o se agrega analítica/píxeles, actualizar ambos documentos y la fecha `privacy.updated`.
- El sitio no instala cookies propias (solo `localStorage`: `ince-theme`, `ince-lang`, `ince-cookies`), pero el mapa de Google, que se carga solo, puede instalar las suyas; el aviso de cookies es informativo ("Entendido"). Si algún día se agregan cookies de análisis o publicidad, hace falta un aviso con aceptar/rechazar antes de cargarlas.
- Los textos legales son un borrador: deben validarse con asesoría jurídica antes de publicar.

## Google Maps y reseñas

- Mapa (`LocationMap`, en la banda de ubicación de Contacto), carga solo y sin pedir permiso (decisión del cliente) y **la política de cookies, el aviso de privacidad y `cookies.banner` lo dicen de forma explícita** (si cambia cómo carga, actualizar esos tres textos y `privacy.updated`). Dos modos: (1) **con `VITE_GOOGLE_MAPS_KEY`**: Maps JavaScript API con **los colores por defecto de Google** (decisión del cliente: no aplicar estilos propios al mapa), gestos cooperativos y **marcador nativo con `icon` propio** (`pin-mascota.png`, cabeza de la mascota), que se mueve con el mapa al hacer zoom o arrastrar; si la clave falla (`gm_authFailure`) o el script no carga, cae al modo 2. (2) **sin clave (respaldo)**: embed público de Google **sin interacción directa** (`pointer-events: none`) con el pin propio encima; para acercar o alejar hay botones propios (+ / −, zoom 12–19) que recalculan el centro del embed y la posición del pin, así el pin nunca se desfasa del mapa (no hay arrastre). El embed no permite cambiar su marcador ni su tarjeta, por eso una tarjeta propia **compacta** (nombre, dirección, "Abrir en Google Maps", "Cómo llegar"; no hacerla grande) va arriba a la izquierda y el pin propio tapa el icono del negocio (`POI_NUDGE`, medido a zoom 17 y escalado). Zoom por defecto 16 (`MAP_ZOOM`, lo eligió el cliente); se centra con `VITE_MAP_LAT` y `VITE_MAP_LNG`. No usar OpenStreetMap ni volver a pedir permiso: el cliente pidió Google. El `Marker` clásico está marcado como obsoleto por Google pero sigue funcionando; si deja de hacerlo, migrar a `AdvancedMarkerElement` (requiere `mapId`).
- Reseñas (`Reviews`, `RatingSummary`): vienen del endpoint del backend (`VITE_REVIEWS_URL`, ver `docs/endpoint-resenas-google.md`); el backend consulta a Google y cachea. El front nunca llama a Google ni lleva claves de Places. Sin datos no se muestra nada. **Nunca** escribir reseñas o calificaciones a mano.
- Estrellas en azul profundo, nunca amarillas. Reseñas en tarjetas suaves (fondo `--band`, radio `1.75rem`) en dos columnas, con título, calificación y botones a la izquierda; es la única excepción a "sin tarjetas", pedida explícitamente.
- `VITE_REVIEWS_MOCK=1` solo para revisar el diseño en desarrollo.

## Animación

- Hero: el kicker ("Unidad de verificación acreditada por EMA", solo texto: **prohibido usar el logo de la ema**) queda **fijo**; solo el `h1` se escribe con cursor (`src/components/Typewriter.tsx`, `src/lib/motion.ts`); luego aparece el resto. `Typewriter` primero mide cómo se parte el texto completo en renglones y luego escribe cada renglón en su lugar (`.tw-line`, sin corte posible), así nada se reacomoda mientras se escribe; vuelve a medir si cambia el ancho o carga la tipografía.
- Scroll: `useScrollReveal` (en `src/lib/motion.ts`) revela bloques al entrar en pantalla; para animar algo nuevo, agregar su selector a `REVEAL`.
- Respetar siempre `prefers-reduced-motion`: el texto aparece completo y no hay animaciones.
- Lectores de pantalla reciben el texto completo desde el inicio (el texto animado va con `aria-hidden`).
