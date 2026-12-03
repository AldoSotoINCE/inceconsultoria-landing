# Traspaso: integrar reseñas de Google

Estado al cierre de esta rama. Lo que falta es **conectar datos reales**; el diseño y el código ya existen.

## Perfil de Google

- Perfil: https://www.google.com/maps/place/Ince+Consultor%C3%ADa+S.C./@32.5040633,-117.0212543,17z/data=!4m6!3m5!1s0x80d947ff3317ebf5:0xed51cacc40469919!8m2!3d32.5040633!4d-117.0186794!16s%2Fg%2F1tk63dlq
- Al 2026-12-02 mostraba 5.0 estrellas y 3 reseñas.
- Place ID **derivado** del identificador del enlace (`0x80d947ff3317ebf5:0xed51cacc40469919`): `ChIJ9esXM_9H2YARGZlGQMzKUe0`. **No está verificado**; confirmarlo con "Place ID Finder" de Google antes de usarlo en el backend (`GOOGLE_PLACE_ID`). La landing ya no muestra «Escribir una reseña» ni usa `VITE_GOOGLE_PLACE_ID`.

## Reseñas

- UI hecha: `src/components/Reviews.tsx`, `RatingSummary.tsx`, `Stars.tsx` (título, calificación y botones a la izquierda; tarjetas en dos columnas a la derecha). Se oculta si no hay datos.
- Datos: `fetchReviews` en `src/api.ts` lee **solo** del endpoint del backend (`VITE_REVIEWS_URL`, contrato en `docs/endpoint-resenas-google.md`). El backend consulta a Google y cachea; el front no lleva claves de Places ni llama a Google. Decisión tomada: se quitó la consulta directa desde el navegador.
- Pendiente: implementar/desplegar ese endpoint (con caché en servidor y límite de peticiones) y configurar `VITE_REVIEWS_URL` en el hosting. La política de cookies ya dice que las reseñas las obtiene el servidor.
- **Nunca** escribir reseñas a mano (regla en `CLAUDE.md`). `VITE_REVIEWS_MOCK=1` solo en desarrollo.

## Mapa

- Se quitó el mapa y la dirección de la empresa del sitio a petición del cliente (2026-12-03). No volver a ponerlos.

## Otros pendientes conocidos

- Turnstile en el formulario de contacto, con validación del token en el backend.
- El formulario envía `normaAVerificar = NOM-007-ENER-2014` para eficiencia energética; confirmar que el backend lo acepta.
- Las rutas legales son `/avisodeprivacidad/` y `/politicadecookies/` (sin guiones); si estaban publicadas con guiones, agregar redirección en el hosting.
- Los textos legales son borrador: validar con asesoría jurídica.
