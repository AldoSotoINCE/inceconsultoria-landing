import type { GoogleReviews } from '../api'

/**
 * SOLO DESARROLLO (VITE_REVIEWS_MOCK=1): datos de ejemplo para revisar el diseño.
 * No son reseñas reales; Vite excluye este archivo del build de producción.
 */
export function reviewsMock(lang: string): GoogleReviews {
  const es = lang === 'es'
  return {
    rating: 4.8,
    count: 37,
    mapsUri: 'https://maps.google.com/',
    reviews: [
      { author: 'Ejemplo Uno', rating: 5, relativeTime: es ? 'hace 2 semanas' : '2 weeks ago', text: es ? 'Texto de ejemplo para revisar el diseño. Atención puntual y el dictamen llegó a tiempo para el trámite.' : 'Sample text to review the layout. Punctual service and the certificate arrived in time.' },
      { author: 'Ejemplo Dos', rating: 5, relativeTime: es ? 'hace 1 mes' : '1 month ago', text: es ? 'Texto de ejemplo largo para comprobar el recorte de líneas. '.repeat(6) : 'Long sample text to check line clamping. '.repeat(6) },
      { author: 'Ejemplo Tres', rating: 4, relativeTime: es ? 'hace 3 meses' : '3 months ago', text: es ? 'Texto de ejemplo con calificación de cuatro estrellas.' : 'Sample text with a four-star rating.', translated: !es },
      { author: 'Ejemplo Cuatro', rating: 5, relativeTime: es ? 'hace 5 meses' : '5 months ago', text: es ? 'Texto de ejemplo breve.' : 'Short sample text.' },
      { author: 'Ejemplo Cinco', rating: 5, relativeTime: es ? 'hace un año' : 'a year ago', text: es ? 'Otro texto de ejemplo para completar la fila.' : 'Another sample text to fill the row.' },
    ],
  }
}
