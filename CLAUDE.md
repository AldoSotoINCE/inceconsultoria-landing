# INCE Consultoría — landing

Landing de INCE Consultoría (unidad de verificación eléctrica y de gas LP en Tijuana).
React 19 + Vite + TypeScript, CSS plano en `src/styles.css`, textos en `src/i18n/{es,en}.ts`.
Gestor de paquetes: **pnpm** (`pnpm run dev`, `pnpm run build`, `pnpm run lint`).

## Commits y ramas

- Nunca ponerse a sí mismo (Claude ni ninguna otra IA) como autor, coautor ni *committer* de los commits: sin `Co-Authored-By`, sin enlaces de sesión y sin «Generated with». Autor y *committer* son siempre Aldo Soto, con el nombre y correo de sus commits en el historial. Antes de hacer commit, revisar `git config user.name` y `user.email`, porque en las sesiones en la nube vienen con la identidad de Claude, y corregirlos en el repo si hace falta.
- Toda rama lleva un nombre que describa lo que se hizo, con prefijo de tipo: `Feature/<nombre-descriptivo>`, `Hotfix/<nombre-descriptivo>`, y el mismo patrón para otros tipos. Jamás «claude» en el nombre ni nombres generados al azar (p. ej. `claude/wonderful-pasteur-bv3amw`): si la sesión arranca en una rama así, crear una con nombre correcto antes de hacer commit y no subir la otra.

## Reglas de diseño (obligatorias)

- Respetar SIEMPRE la paleta de colores de INCE, sin excepción. Si se comparte una guía o referencia de diseño de otra marca, se toman su estructura, ritmo, tipografía o composición, pero nunca sus colores: cada uno se traduce al equivalente de INCE (tabla de «Sistema visual»).
- Todo lo que se pueda tocar (enlaces, botones, opciones, preguntas, logotipo, etiquetas de campos) lleva cursor de mano (`cursor: pointer`) y un cambio visible al pasar el mouse (`:hover`): color, subrayado, fondo o movimiento, siempre con la paleta de INCE. Solo los campos de texto conservan su cursor de escritura.
- **En celular NO se reorganiza, se rediseña:** prohibido limitarse a apilar columnas o quitar márgenes de la versión de computadora. Cada sección se piensa de nuevo para pantalla chica y pulgar: qué va primero, qué sobra, controles grandes, acciones a la mano, que se vea dónde empieza y dónde termina cada bloque y que nada fijo tape un botón. Se revisa en 390 y 320 px de ancho antes de subir.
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
- Contacto (`Contact.tsx`): sección invertida (`.section--ink`, fondo `--surface-ink`) a todo el ancho, de arriba abajo: cabecera (kicker, título, lead debajo del título), la **hoja de cotización**, la franja de canales (WhatsApp, correo, teléfono en texto grande separados por líneas verticales finas) y las redes sociales. **Prohibido mostrar la dirección de la empresa o un mapa** en cualquier parte del sitio (encabezado, pie, contacto, datos estructurados), ni enlazar al perfil de Google Maps (`mapsUri`) o a «Escribir una reseña» (`writeReviewUri`), que abren la ficha con la dirección; se quitaron a petición del cliente. El domicilio solo queda en el aviso de privacidad, porque la ley lo exige. La calificación de Google no va aquí (está en Reseñas).
- Cotización (`QuoteWizard.tsx`): **asistente de una pregunta a la vez** sobre una hoja propia (fondo `--sheet`: blanca en claro, grafito en oscuro; radio `1.75rem`; dentro se usan los tokens `--sheet-*`) para que se lea dónde empieza la solicitud. Tres niveles de jerarquía: título de la sección → encabezado de la hoja ("Solicita tu cotización" + "Paso N de M · nombre del paso" + barra de progreso `role="progressbar"`) → pregunta del paso (más chica que el título de la sección) y su respuesta. Siete pasos: nombre; celular + correo opcional; norma (Eléctrica preseleccionada, con código y nombre oficial de `t.about.norms`); motivo; giro; descripción; revisión (resumen con "Editar" por fila, adjuntos opcionales, aviso de privacidad y enviar). Las respuestas únicas son filas de texto con líneas finas, flecha y ✓, que avanzan solas al elegir; "Otro" abre un campo y pide "Continuar"; en escritorio motivo y giro van en dos columnas. Enter avanza, "Atrás" conserva lo escrito, "Editar" regresa a la revisión, el foco va al primer campo en los pasos de texto y a la pregunta en los de opciones y la revisión (sin recuadro sobre la primera opción; el recuadro solo aparece al navegar con Tab), o al primer error y el cambio de paso se anuncia con `aria-live`. "Continuar"/"Enviar" es la única píldora llena; "Atrás" es texto. Estado en React puro (sin librerías de formularios); el envío arma el mismo `FormData` de siempre (ver `toFormData`) con el campo trampa `website`.
- Solicitud enviada (`QuoteWizard.tsx`, `.quote-done`): título con el primer nombre («¡Gracias, Juan! Recibimos tu solicitud»), texto, «Te contactaremos al (664) …» con el celular capturado y «Enviar otra solicitud». A la derecha (abajo en celular) la mascota `mascota-cuerpo.webp` sube desde el borde inferior de la hoja (`.quote--done` recorta), saluda y aparece el globo «¡Ya quedó!» en `--sheet-accent`; al pasar el puntero vuelve a saludar. Es decorativa para lectores de pantalla (`aria-hidden`) y con `prefers-reduced-motion` aparece quieta.
- Verificación humana (`HumanCheck.tsx`, `src/lib/turnstile.ts`): Cloudflare Turnstile con la casilla **siempre visible** (`appearance: 'always'`, `size: 'flexible'`, ancho de la hoja, o `'compact'` si hay menos de 300 px; casi siempre se marca sola) debajo del aviso de privacidad, que **solo se carga al llegar al paso de revisión** con `VITE_TURNSTILE_SITEKEY`; el token va en `cf-turnstile-response` del `FormData`, se reinicia tras cada envío y un 400 con `code: verificacion_humana` muestra su propio aviso. Sin la variable no se carga nada. El aviso de privacidad y la política de cookies todavía no lo mencionan (decisión del usuario).
- Contacto y cotización **en celular** (≤ 40rem, bloque «Contacto en celular» de `styles.css`): diseño propio, no el de computadora apilado. Título corto y directo a la hoja, que solo lleva «Paso N de M» y la barra; campos en caja de 3.5rem; las normas solo con su código; motivo y giro sin «Continuar» (al tocar se avanza; con «Otro» sí aparece); «Atrás» y «Continuar» en un renglón; en la revisión se toca todo el renglón para editar; y debajo, en lugar de la franja de canales, llamar, WhatsApp y correo como tres acciones (`.quick`) y las redes solo con su icono. La burbuja de WhatsApp se guarda mientras Contacto pasa por su esquina.
- Qué **no** volver a hacer en Contacto (rechazado por el cliente): el formulario largo con todos los campos a la vista, la rejilla datos (1) + formulario (2), paneles grises con campos en píldora, campos solo con línea inferior sobre el mismo fondo que la cabecera (el formulario se funde con la sección), pestañas de norma, bandejas segmentadas, cajas con borde por opción, notas con barra lateral, sombras pesadas, `<select>` nativo (se rompe en Safari) y radios/checkbox nativos sin estilo.
- Un CTA lleno por bloque; la acción secundaria es un enlace subrayado.
- Tokens en `:root` y `[data-theme="dark"]` de `src/styles.css`; usar siempre las variables.

## Textos

- En español se dice «página web», nunca «sitio» ni «sitio web»: es un cliente mexicano. «Sitio» solo se usa para el lugar de la inspección («verificamos en sitio»).

## Burbuja de WhatsApp

- `WhatsAppBubble.tsx`, fija abajo a la derecha en todas las páginas, igual que en INCE Ingeniería: solo el logotipo oficial en su verde (`#25d366`, única excepción a la paleta de INCE, pedida por el cliente) y al señalarla se desenrolla «Pregunta por WhatsApp». Sin `VITE_WHATSAPP_NUMBER` no aparece.

## Datos de contacto y variables de entorno

- Teléfono, WhatsApp, correo y redes salen de `VITE_*` (ver `.env.example`; copiar a `.env`, que git ignora). **No poner datos de contacto fijos en el código.** Si una variable falta, ese dato simplemente no se muestra (encabezado, pie, contacto, enlaces de WhatsApp); el build no falla.
- El texto "664 684 3379" y los enlaces `tel:` y `wa.me` se arman solos desde los números en dígitos (`VITE_PHONE_NUMBER`, `VITE_WHATSAPP_NUMBER`). Los datos estructurados (JSON-LD) los genera `vite.config.ts` con las mismas variables.
- Vite incrusta las variables al compilar: en el hosting hay que definirlas antes del build. Los textos legales (aviso de privacidad) llevan el teléfono y correo escritos en prosa a propósito y hay que mantenerlos a mano.

## Páginas legales

- El build es multi-página (`vite.config.ts`): `index.html` (landing), `avisodeprivacidad/index.html` y `politicadecookies/index.html`, ambas montan `src/legal.tsx` → `LegalPage`. Rutas centralizadas en `legalPaths` (`src/config.ts`).
- Textos en `privacy` y `cookies` de `src/i18n/{es,en}.ts`, en prosa (sin viñetas). Si cambia lo que recoge el formulario, o se agrega analítica/píxeles, actualizar ambos documentos y la fecha `privacy.updated`.
- El sitio no instala cookies (solo `localStorage`: `ince-theme`, `ince-lang`, `ince-cookies`); el aviso de cookies es informativo ("Entendido"). Si algún día se agregan cookies de análisis o publicidad, hace falta un aviso con aceptar/rechazar antes de cargarlas.
- Los textos legales son un borrador: deben validarse con asesoría jurídica antes de publicar.

## Reseñas de Google

- Reseñas (`Reviews`, `RatingSummary`): vienen del endpoint del backend (`VITE_REVIEWS_URL`, ver `docs/endpoint-resenas-google.md`); el backend consulta a Google y cachea. El front nunca llama a Google ni lleva claves de Places. Sin datos no se muestra nada. **Nunca** escribir reseñas o calificaciones a mano.
- Estrellas en azul profundo, nunca amarillas. Reseñas en tarjetas suaves (fondo `--band`, radio `1.75rem`) en dos columnas, con título y calificación a la izquierda; es la única excepción a "sin tarjetas", pedida explícitamente.
- `VITE_REVIEWS_MOCK=1` solo para revisar el diseño en desarrollo.

## Animación

- Hero: el kicker ("Unidad de verificación acreditada por EMA", solo texto: **prohibido usar el logo de la ema**) queda **fijo**; solo el `h1` se escribe con cursor (`src/components/Typewriter.tsx`, `src/lib/motion.ts`); luego aparece el resto. `Typewriter` primero mide cómo se parte el texto completo en renglones y luego escribe cada renglón en su lugar (`.tw-line`, sin corte posible), así nada se reacomoda mientras se escribe; vuelve a medir si cambia el ancho o carga la tipografía.
- Scroll: `useScrollReveal` (en `src/lib/motion.ts`) revela bloques al entrar en pantalla; para animar algo nuevo, agregar su selector a `REVEAL`.
- Respetar siempre `prefers-reduced-motion`: el texto aparece completo y no hay animaciones.
- Lectores de pantalla reciben el texto completo desde el inicio (el texto animado va con `aria-hidden`).
