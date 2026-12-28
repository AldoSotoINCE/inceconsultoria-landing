import { useEffect, useState } from 'react'
import { fetchReviews, type GoogleReviews } from '../api'

// Una sola petición por idioma, compartida entre Contacto y la sección de reseñas.
const cache = new Map<string, Promise<GoogleReviews | null>>()

export function useGoogleReviews(lang: string) {
  const [data, setData] = useState<{ lang: string; value: GoogleReviews | null } | null>(null)

  useEffect(() => {
    let alive = true
    if (!cache.has(lang)) cache.set(lang, fetchReviews(lang))
    void cache.get(lang)!.then((value) => alive && setData({ lang, value }))
    return () => {
      alive = false
    }
  }, [lang])

  // Mientras carga el nuevo idioma, conserva el anterior para que la sección no parpadee.
  return data?.value ?? null
}

export const formatRating = (rating: number, lang: string) =>
  new Intl.NumberFormat(lang === 'en' ? 'en' : 'es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(rating)
