import { google, site } from './config'

/** El servidor no pudo comprobar que quien envía es una persona (Cloudflare Turnstile). */
export class HumanCheckError extends Error {}

export async function sendRequest(body: FormData): Promise<void> {
  const res = await fetch(site.apiUrl + site.endpoint, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(90_000),
  })
  if (res.ok) return
  const data: unknown = await res.json().catch(() => null)
  if ((data as { code?: string } | null)?.code === 'verificacion_humana') throw new HumanCheckError()
  throw new Error(`HTTP ${res.status}`)
}

export interface GoogleReview {
  author: string
  authorUri?: string
  photoUri?: string
  rating: number
  text: string
  relativeTime: string
  uri?: string
  /** true si Google tradujo el texto al idioma solicitado. */
  translated?: boolean
}

export interface GoogleReviews {
  rating: number
  count: number
  /** Lo manda el backend, pero el sitio no enlaza al perfil de Google Maps (muestra la dirección). */
  mapsUri: string
  /** Lo manda el backend, pero el sitio no muestra «Escribir una reseña» (abre la ficha con la dirección). */
  writeReviewUri?: string
  reviews: GoogleReview[]
}

const isReviews = (d: unknown): d is GoogleReviews => {
  const r = d as GoogleReviews
  return !!r && typeof r.rating === 'number' && typeof r.count === 'number' && Array.isArray(r.reviews)
}

/** Calificación y reseñas de Google desde el endpoint propio (el backend consulta a Google y las cachea). Devuelve null si no hay datos. */
export async function fetchReviews(lang: string): Promise<GoogleReviews | null> {
  if (import.meta.env.DEV && import.meta.env.VITE_REVIEWS_MOCK === '1') {
    const { reviewsMock } = await import('./dev/reviews-mock')
    return reviewsMock(lang)
  }
  if (!google.reviewsUrl) return null
  try {
    const url = new URL(google.reviewsUrl, location.href)
    url.searchParams.set('lang', lang)
    const res = await fetch(url, { signal: AbortSignal.timeout(8_000) })
    if (!res.ok) return null
    const data: unknown = await res.json()
    return isReviews(data) && data.count > 0 ? data : null
  } catch {
    return null
  }
}
