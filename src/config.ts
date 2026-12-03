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
 * - reviewsUrl: endpoint del backend que devuelve calificación y reseñas (ver docs/endpoint-resenas-google.md).
 *   Sin él, no se muestran reseñas.
 */
export const google = {
  placeId: import.meta.env.VITE_GOOGLE_PLACE_ID ?? '',
  reviewsUrl: import.meta.env.VITE_REVIEWS_URL ?? '',
}

export const writeReviewUrl = google.placeId ? `https://search.google.com/local/writereview?placeid=${google.placeId}` : ''

/** Páginas legales (cada una es su propio HTML en el build). */
export const legalPaths = {
  privacy: '/avisodeprivacidad/',
  cookies: '/politicadecookies/',
} as const

export const whatsappUrl = (text: string) =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}` : ''
