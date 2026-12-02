const apiUrl = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')

export const site = {
  apiUrl,
  endpoint: '/api/verificacion/send-email-service-request/',
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMBER ?? '526644104450',
  whatsappLabel: '664 410 4450',
  phone: '664 684 3379',
  phoneHref: 'tel:+526646843379',
  email: 'info@inceconsultoria.com.mx',
  address: 'Calle Juan Escutia, Chulavista, 22045, Tijuana, Baja California',
  social: [
    { name: 'Instagram', href: 'https://www.instagram.com/ince_tj/' },
    { name: 'Facebook', href: 'https://www.facebook.com/INCETJ' },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/ince-ingenier%C3%ADa-770372220/' },
    { name: 'TikTok', href: 'https://www.tiktok.com/@inceingenieria' },
  ],
}

/**
 * Google: mapa y reseñas. Todo es opcional; sin estas variables el sitio funciona igual.
 * - placeId + embedKey: mapa oficial (Maps Embed API) con el negocio marcado.
 *   Sin ellos, el mapa usa el embed público de Google buscando la dirección.
 * - placesKey + placeId: reseñas leídas directo de Places API (New) desde el navegador, sin backend.
 * - reviewsUrl: endpoint propio que devuelve calificación y reseñas (ver docs/endpoint-resenas-google.md).
 *   Sin él, no se muestran reseñas.
 */
export const google = {
  placeId: import.meta.env.VITE_GOOGLE_PLACE_ID ?? '',
  embedKey: import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY ?? '',
  /** Clave pública de Places API (New), restringida por dominio, para leer reseñas directo desde el navegador. */
  placesKey: import.meta.env.VITE_GOOGLE_PLACES_KEY ?? '',
  reviewsUrl: import.meta.env.VITE_REVIEWS_URL ?? '',
  /** Perfil de INCE en Google Maps (de aquí salen "Leer en Google Maps" y la calificación). */
  placeUrl: 'https://www.google.com/maps/place/Ince+Consultor%C3%ADa+S.C./@32.5040633,-117.0212543,17z/data=!4m6!3m5!1s0x80d947ff3317ebf5:0xed51cacc40469919!8m2!3d32.5040633!4d-117.0186794!16s%2Fg%2F1tk63dlq',
}

export const mapEmbedUrl = (lang: string) =>
  google.placeId && google.embedKey
    ? `https://www.google.com/maps/embed/v1/place?key=${google.embedKey}&q=place_id:${google.placeId}&language=${lang}`
    : `https://www.google.com/maps?q=${encodeURIComponent(site.address)}&hl=${lang}&z=16&output=embed`

export const writeReviewUrl = google.placeId ? `https://search.google.com/local/writereview?placeid=${google.placeId}` : ''

/** Páginas legales (cada una es su propio HTML en el build). */
export const legalPaths = {
  privacy: '/avisodeprivacidad/',
  cookies: '/politicadecookies/',
} as const

export const whatsappUrl = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`
