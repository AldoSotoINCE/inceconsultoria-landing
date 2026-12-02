# Traspaso: integrar reseñas de Google y mapa

Estado al cierre de esta rama. Lo que falta es **conectar datos reales**; el diseño y el código ya existen.

## Perfil de Google

- Perfil: https://www.google.com/maps/place/Ince+Consultor%C3%ADa+S.C./@32.5040633,-117.0212543,17z/data=!4m6!3m5!1s0x80d947ff3317ebf5:0xed51cacc40469919!8m2!3d32.5040633!4d-117.0186794!16s%2Fg%2F1tk63dlq
- Al 2026-12-02 mostraba 5.0 estrellas y 3 reseñas.
- Place ID **derivado** del identificador del enlace (`0x80d947ff3317ebf5:0xed51cacc40469919`): `ChIJ9esXM_9H2YARGZlGQMzKUe0`. **No está verificado**; confirmarlo con "Place ID Finder" de Google antes de usarlo en `VITE_GOOGLE_PLACE_ID`.
- La dirección en Maps es "Calle Juan Escutia 67-B, Cañon de la Pedrera, 22045 Tijuana"; `site.address` en `src/config.ts` dice "Chulavista" sin número, y el aviso de privacidad dice "No. 67-B1, Col. Chula Vista". Unificar (el mapa se busca por `site.address`).

## Reseñas

- UI hecha: `src/components/Reviews.tsx`, `RatingSummary.tsx`, `Stars.tsx` (título, calificación y botones a la izquierda; tarjetas en dos columnas a la derecha). Se oculta si no hay datos.
- Datos: `fetchReviews` en `src/api.ts` lee **solo** del endpoint del backend (`VITE_REVIEWS_URL`, contrato en `docs/endpoint-resenas-google.md`). El backend consulta a Google y cachea; el front no lleva claves de Places ni llama a Google. Decisión tomada: se quitó la consulta directa desde el navegador.
- Pendiente: implementar/desplegar ese endpoint (con caché en servidor y límite de peticiones) y configurar `VITE_REVIEWS_URL` en el hosting. La política de cookies ya dice que las reseñas las obtiene el servidor.
- **Nunca** escribir reseñas a mano (regla en `CLAUDE.md`). `VITE_REVIEWS_MOCK=1` solo en desarrollo.

## Mapa

- `src/components/LocationMap.tsx`, centrado con `VITE_MAP_LAT` y `VITE_MAP_LNG` (32.5040633, -117.0186794, tomadas del enlace del perfil). Se carga solo, sin pedir permiso (decisión del cliente) y las políticas lo explican (Google recibe la IP y puede instalar cookies).
- **Con clave** (`VITE_GOOGLE_MAPS_KEY`): Maps JavaScript API, mapa interactivo con los colores por defecto de Google y marcador propio (la mascota) que se mueve con el mapa. **Falta crear la clave**: Google Cloud → habilitar solo “Maps JavaScript API” → clave restringida por referer HTTP al dominio del sitio (y `localhost` para desarrollo) → cuota diaria y alerta de presupuesto (la carga del mapa se cobra). Sin clave (o si Google la rechaza) cae al respaldo.
- **Sin clave (respaldo)**: embed público de Google sin arrastre, con botones propios de acercar/alejar y el pin propio encima (el embed no permite cambiar su marcador ni su tarjeta).
- Verificar que las coordenadas apunten al negocio y que `site.address` coincida con la de Maps.

## Otros pendientes conocidos

- Turnstile en el formulario de contacto, con validación del token en el backend.
- El formulario envía `normaAVerificar = NOM-007-ENER-2014` para eficiencia energética; confirmar que el backend lo acepta.
- Las rutas legales son `/avisodeprivacidad/` y `/politicadecookies/` (sin guiones); si estaban publicadas con guiones, agregar redirección en el hosting.
- Los textos legales son borrador: validar con asesoría jurídica.
