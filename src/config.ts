const env = import.meta.env

// Todos los datos de contacto vienen de variables de entorno (ver .env.example).
// Si una variable falta queda vacía y la interfaz oculta ese dato.
const digits = (v: string) => v.replace(/\D/g, '')
/** 526646843379 → "664 684 3379" (últimos 10 dígitos). */
const national = (v: string) => {
  const d = digits(v).slice(-10)
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : v
}

const phoneNumber: string = env.VITE_PHONE_NUMBER ?? ''
const whatsappNumber: string = env.VITE_WHATSAPP_NUMBER ?? ''

export const site = {
  apiUrl: env.VITE_API_URL ?? (env.DEV ? 'http://127.0.0.1:8000' : ''),
  endpoint: env.VITE_API_ENDPOINT ?? '',
  whatsapp: digits(whatsappNumber),
  whatsappLabel: digits(whatsappNumber) ? national(whatsappNumber) : '',
  phone: digits(phoneNumber) ? national(phoneNumber) : '',
  phoneHref: digits(phoneNumber) ? `tel:+${digits(phoneNumber)}` : '',
  email: env.VITE_EMAIL ?? '',
  address: env.VITE_ADDRESS ?? '',
  /** Solo se muestran las redes que tengan URL configurada. */
  social: [
    { name: 'Instagram', href: env.VITE_SOCIAL_INSTAGRAM ?? '' },
    { name: 'Facebook', href: env.VITE_SOCIAL_FACEBOOK ?? '' },
    { name: 'LinkedIn', href: env.VITE_SOCIAL_LINKEDIN ?? '' },
    { name: 'TikTok', href: env.VITE_SOCIAL_TIKTOK ?? '' },
  ].filter((s) => s.href),
}

/**
 * Google: reseñas y enlaces. Todo es opcional; sin estas variables el sitio funciona igual.
 * - placeId: solo para el enlace "Escribir una reseña".
 * - mapsKey: mapa con marcador y estilo propios (Maps JavaScript API). Sin ella se usa el embed público, sin interacción.
 * - reviewsUrl: endpoint del backend que devuelve calificación y reseñas (ver docs/endpoint-resenas-google.md).
 *   Sin él, no se muestran reseñas.
 */
export const google = {
  placeId: import.meta.env.VITE_GOOGLE_PLACE_ID ?? '',
  reviewsUrl: import.meta.env.VITE_REVIEWS_URL ?? '',
  /** Clave pública de Maps JavaScript API (restringida por dominio). Con ella el mapa es interactivo y con marcador propio. */
  mapsKey: import.meta.env.VITE_GOOGLE_MAPS_KEY ?? '',
}

/** Coordenadas del negocio para el mapa. Sin ellas no se muestra el mapa. */
const lat = Number.parseFloat(import.meta.env.VITE_MAP_LAT ?? '')
const lng = Number.parseFloat(import.meta.env.VITE_MAP_LNG ?? '')
export const mapPoint = Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null
export const hasMap = mapPoint !== null

export const writeReviewUrl = google.placeId ? `https://search.google.com/local/writereview?placeid=${google.placeId}` : ''

/** Páginas legales (cada una es su propio HTML en el build). */
export const legalPaths = {
  privacy: '/avisodeprivacidad/',
  cookies: '/politicadecookies/',
} as const

export const whatsappUrl = (text: string) =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}` : ''

/** Zoom del mapa incrustado. */
export const MAP_ZOOM = 16

/**
 * Mapa de Google incrustado (embed público, sin clave). `q` marca el negocio y `ll` fija el centro de la vista,
 * que puede estar desplazado para que el negocio caiga donde queramos dentro del marco.
 */
export const mapEmbedUrl = (lang: string, center: { lat: number; lng: number } | null = mapPoint, zoom = MAP_ZOOM) =>
  mapPoint && center
    ? `https://www.google.com/maps?ll=${center.lat},${center.lng}&hl=${lang}&z=${zoom}&output=embed`
    : ''

/** Abrir el lugar en Google Maps (solo cuando la persona pulsa el enlace). */
export const mapsUrl = mapPoint
  ? `https://www.google.com/maps/search/?api=1&query=${mapPoint.lat},${mapPoint.lng}`
  : site.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`
    : ''

/** Cómo llegar: indicaciones en Google Maps hacia el negocio. */
export const directionsUrl = mapPoint ? `https://www.google.com/maps/dir/?api=1&destination=${mapPoint.lat},${mapPoint.lng}` : ''
