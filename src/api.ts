import { google, site } from './config'

export async function sendRequest(body: FormData): Promise<void> {
  const res = await fetch(site.apiUrl + site.endpoint, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(90_000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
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
  mapsUri: string
  writeReviewUri?: string
  reviews: GoogleReview[]
}

const isReviews = (d: unknown): d is GoogleReviews => {
  const r = d as GoogleReviews
  return !!r && typeof r.rating === 'number' && typeof r.count === 'number' && Array.isArray(r.reviews)
}

interface PlacesText {
  text?: string
  languageCode?: string
}

interface PlacesResponse {
  rating?: number
  userRatingCount?: number
  googleMapsUri?: string
  reviews?: {
    rating?: number
    text?: PlacesText
    originalText?: PlacesText
    relativePublishTimeDescription?: string
    googleMapsUri?: string
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string }
  }[]
}

/** Places API (New) desde el navegador: la clave va restringida por dominio y a esta sola API. */
async function fetchFromPlaces(lang: string): Promise<GoogleReviews | null> {
  const url = new URL(`https://places.googleapis.com/v1/places/${google.placeId}`)
  url.searchParams.set('fields', 'rating,userRatingCount,googleMapsUri,reviews')
  url.searchParams.set('languageCode', lang)
  url.searchParams.set('key', google.placesKey)
  const res = await fetch(url, { signal: AbortSignal.timeout(8_000) })
  if (!res.ok) return null
  const d = (await res.json()) as PlacesResponse
  if (typeof d.rating !== 'number' || typeof d.userRatingCount !== 'number') return null
  const reviews: GoogleReview[] = (d.reviews ?? []).flatMap((r) => {
    const text = r.text?.text?.trim()
    if (!text || typeof r.rating !== 'number' || !r.authorAttribution?.displayName) return []
    return [
      {
        author: r.authorAttribution.displayName,
        authorUri: r.authorAttribution.uri,
        photoUri: r.authorAttribution.photoUri,
        rating: r.rating,
        text,
        relativeTime: r.relativePublishTimeDescription ?? '',
        uri: r.googleMapsUri,
        translated: !!r.originalText?.languageCode && r.originalText.languageCode !== r.text?.languageCode,
      },
    ]
  })
  return { rating: d.rating, count: d.userRatingCount, mapsUri: d.googleMapsUri ?? '', reviews }
}

/** Calificación y reseñas de Google: directo de Places API si hay clave, o del endpoint propio. Devuelve null si no hay datos. */
export async function fetchReviews(lang: string): Promise<GoogleReviews | null> {
  if (import.meta.env.DEV && import.meta.env.VITE_REVIEWS_MOCK === '1') {
    const { reviewsMock } = await import('./dev/reviews-mock')
    return reviewsMock(lang)
  }
  try {
    if (google.placeId && google.placesKey) {
      // Caché por pestaña (1 h): cada consulta a Places se cobra, así que no repetirla en cada recarga.
      const key = `ince-reviews-${lang}`
      const hit = sessionStorage.getItem(key)
      if (hit) {
        const { at, data } = JSON.parse(hit) as { at: number; data: GoogleReviews }
        if (Date.now() - at < 3_600_000 && isReviews(data)) return data
      }
      const data = await fetchFromPlaces(lang)
      if (!data || data.count === 0) return null
      sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data }))
      return data
    }
    if (!google.reviewsUrl) return null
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
