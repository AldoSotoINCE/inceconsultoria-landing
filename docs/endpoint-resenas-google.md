# Endpoint de reseñas de Google (backend)

La landing ya tiene implementados la calificación y las reseñas (`src/components/Reviews.tsx` y `RatingSummary.tsx`). Solo falta un endpoint en el backend que consulte a Google y devuelva los datos. Mientras no exista, o no se configure `VITE_REVIEWS_URL`, la sección de reseñas no aparece y el sitio se ve igual que siempre.

## Por qué en el servidor

- La clave de **Places API** es privada. Si fuera en el front, cualquiera podría usarla y los cargos irían a la cuenta de INCE.
- Con caché en el servidor se hace una consulta a Google cada pocas horas, no una por visita. El campo `reviews` cae en una de las tarifas caras de Places; revisa los precios vigentes en Google Cloud.
- El navegador del visitante no se conecta a Google al ver las reseñas, como dice la política de cookies.

## Contrato

`GET <VITE_REVIEWS_URL>?lang=es|en` → `200` con este JSON:

```json
{
  "rating": 4.8,
  "count": 37,
  "mapsUri": "https://maps.google.com/?cid=...",
  "writeReviewUri": "https://search.google.com/local/writereview?placeid=PLACE_ID",
  "reviews": [
    {
      "author": "Nombre",
      "authorUri": "https://www.google.com/maps/contrib/...",
      "photoUri": "https://lh3.googleusercontent.com/...",
      "rating": 5,
      "text": "Texto de la reseña",
      "relativeTime": "hace 2 meses",
      "uri": "https://www.google.com/maps/reviews/...",
      "translated": false
    }
  ]
}
```

- Si Google falla, responde `503`. El front oculta la sección.
- CORS: permite solo los dominios del sitio (y `http://localhost:5173` en desarrollo).
- Google entrega como máximo **5 reseñas**, las que considera más relevantes.

## Configuración en Google Cloud

1. Crea o elige un proyecto con **facturación activa**.
2. Habilita **Places API (New)**. Para el mapa oficial, habilita también **Maps Embed API**.
3. Crea una **clave privada** para el servidor, restringida a *Places API (New)* y, si puedes, a la IP del servidor.
4. Obtén el **Place ID** de INCE con la herramienta *Place ID Finder* de Google.
5. Variables del servidor: `GOOGLE_PLACES_API_KEY` y `GOOGLE_PLACE_ID`.
6. En la landing (`.env`): `VITE_REVIEWS_URL=https://api.tu-dominio.com/api/google/reviews/`. Opcional: `VITE_GOOGLE_PLACE_ID` y `VITE_GOOGLE_MAPS_EMBED_KEY`, esta última pública y restringida por referer.

## Ejemplo para Django

Basta con la biblioteca estándar y `requests`. Agrégalo a la app que ya expone `/api/verificacion/`.

```python
# views.py
import os
import time

import requests
from django.http import JsonResponse
from django.views.decorators.http import require_GET

PLACES_URL = "https://places.googleapis.com/v1/places/{place_id}"
FIELDS = "rating,userRatingCount,reviews,googleMapsUri"
TTL = 6 * 60 * 60  # 6 horas; revisa las políticas de Places sobre almacenar contenido
_cache: dict[str, tuple[float, dict]] = {}


def _map(data: dict, lang: str, place_id: str) -> dict:
    reviews = []
    for r in data.get("reviews", []):
        text = (r.get("text") or {}).get("text") or (r.get("originalText") or {}).get("text") or ""
        original_lang = (r.get("originalText") or {}).get("languageCode")
        author = r.get("authorAttribution") or {}
        reviews.append({
            "author": author.get("displayName", ""),
            "authorUri": author.get("uri"),
            "photoUri": author.get("photoUri"),
            "rating": r.get("rating", 0),
            "text": text,
            "relativeTime": r.get("relativePublishTimeDescription", ""),
            "uri": r.get("googleMapsUri"),
            "translated": bool(original_lang and not original_lang.startswith(lang)),
        })
    return {
        "rating": data.get("rating", 0),
        "count": data.get("userRatingCount", 0),
        "mapsUri": data.get("googleMapsUri", ""),
        "writeReviewUri": f"https://search.google.com/local/writereview?placeid={place_id}",
        "reviews": reviews,
    }


@require_GET
def google_reviews(request):
    lang = "en" if request.GET.get("lang") == "en" else "es"
    hit = _cache.get(lang)
    if hit and time.time() - hit[0] < TTL:
        return JsonResponse(hit[1])

    place_id = os.environ["GOOGLE_PLACE_ID"]
    try:
        res = requests.get(
            PLACES_URL.format(place_id=place_id),
            params={"languageCode": lang},
            headers={"X-Goog-Api-Key": os.environ["GOOGLE_PLACES_API_KEY"], "X-Goog-FieldMask": FIELDS},
            timeout=8,
        )
        res.raise_for_status()
    except requests.RequestException:
        if hit:  # si Google falla, sirve lo último que se obtuvo
            return JsonResponse(hit[1])
        return JsonResponse({}, status=503)

    payload = _map(res.json(), lang, place_id)
    _cache[lang] = (time.time(), payload)
    return JsonResponse(payload)
```

```python
# urls.py
path("api/google/reviews/", views.google_reviews),
```

Si usan `django-cors-headers`, el dominio de la landing ya debería estar permitido por el formulario. Si no, agrégalo.

## Reglas de Google que hay que respetar

- **Atribución:** la landing muestra "Reseñas de Google Maps" y, en cada reseña, el nombre y la foto del autor con enlace a su perfil. No la quites.
- **No modificar** el texto de las reseñas. La landing solo lo recorta visualmente, con "Leer más".
- **No guardar** el contenido de Places en base de datos de forma permanente; el Place ID sí se puede guardar. Revisa las políticas vigentes de Google Maps Platform antes de cambiar el `TTL`.
- **No** agregar `aggregateRating` ni `review` al JSON-LD del sitio con estos datos.

## Probar el diseño sin backend

En desarrollo, `VITE_REVIEWS_MOCK=1 pnpm run dev` muestra reseñas **de ejemplo** (`src/dev/reviews-mock.ts`). Ese archivo no entra al build de producción.
