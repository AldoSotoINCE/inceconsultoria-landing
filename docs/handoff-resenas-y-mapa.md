# Traspaso: integrar reseñas de Google y mapa

Estado al cierre de esta rama. Lo que falta es **conectar datos reales**; el diseño y el código ya existen.

## Perfil de Google

- Perfil: https://www.google.com/maps/place/Ince+Consultor%C3%ADa+S.C./@32.5040633,-117.0212543,17z/data=!4m6!3m5!1s0x80d947ff3317ebf5:0xed51cacc40469919!8m2!3d32.5040633!4d-117.0186794!16s%2Fg%2F1tk63dlq
- Al 2026-12-02 mostraba 5.0 estrellas y 3 reseñas.
- Place ID **derivado** del identificador del enlace (`0x80d947ff3317ebf5:0xed51cacc40469919`): `ChIJ9esXM_9H2YARGZlGQMzKUe0`. **No está verificado**; confirmarlo con "Place ID Finder" de Google antes de usarlo en `VITE_GOOGLE_PLACE_ID`.
- La dirección en Maps es "Calle Juan Escutia 67-B, Cañon de la Pedrera, 22045 Tijuana"; `site.address` en `src/config.ts` dice "Chulavista" sin número, y el aviso de privacidad dice "No. 67-B1, Col. Chula Vista". Unificar (el mapa se busca por `site.address`).

## Reseñas

- UI hecha: `src/components/Reviews.tsx`, `RatingSummary.tsx`, `Stars.tsx` (título, calificación y botones a la izquierda; tarjetas en dos columnas a la derecha). Se oculta si no hay datos.
- Datos: `fetchReviews` en `src/api.ts`. Dos orígenes, en este orden:
  1. Directo a Places API (New) desde el navegador, si hay `VITE_GOOGLE_PLACES_KEY` + `VITE_GOOGLE_PLACE_ID` (caché de 1 h en `sessionStorage`).
  2. Endpoint propio `VITE_REVIEWS_URL` (contrato en `docs/endpoint-resenas-google.md`).
- **Decisión pendiente / recomendación:** no usar el modo directo en producción. La clave queda visible en el navegador (la restricción por referer se puede falsificar) y cada visita se cobra. Preferir el endpoint propio **con caché en el servidor** (una consulta a Google cada pocas horas) o un JSON generado en el build. Si se elige eso, quitar `fetchFromPlaces` y revertir el párrafo de reseñas en la política de cookies (`src/i18n/{es,en}.ts`, sección "Recursos y enlaces de terceros"), que hoy dice que el navegador consulta a Google directamente.
- **Nunca** escribir reseñas a mano (regla en `CLAUDE.md`). `VITE_REVIEWS_MOCK=1` solo en desarrollo.

## Mapa

- `src/components/MapEmbed.tsx`: fachada con dirección y botón "Ver mapa"; el iframe de Google solo se carga al pulsar (instala cookies).
- Con `VITE_GOOGLE_PLACE_ID` + `VITE_GOOGLE_MAPS_EMBED_KEY` usa el embed oficial; sin ellos, el embed público por dirección. Pendiente: crear la clave de Maps Embed API (restringida por referer y solo a esa API) y configurar las variables en el hosting.

## Otros pendientes conocidos

- Turnstile en el formulario de contacto, con validación del token en el backend.
- El formulario envía `normaAVerificar = NOM-007-ENER-2014` para eficiencia energética; confirmar que el backend lo acepta.
- Las rutas legales son `/avisodeprivacidad/` y `/politicadecookies/` (sin guiones); si estaban publicadas con guiones, agregar redirección en el hosting.
- Los textos legales son borrador: validar con asesoría jurídica.
