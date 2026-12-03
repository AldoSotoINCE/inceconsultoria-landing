import type { GoogleReviews } from '../api'
import { useI18n } from '../i18n/context'
import { formatRating } from '../lib/reviews'
import { Stars } from './Stars'

/** Calificación promedio de Google: número, estrellas y total de reseñas. */
export function RatingSummary({ data, size = 'md' }: { data: GoogleReviews; size?: 'md' | 'lg' }) {
  const { t, lang } = useI18n()
  const r = t.reviews
  const value = formatRating(data.rating, lang)

  return (
    <div className={`rating-summary rating-summary--${size}`}>
      <span className="rating-summary__value" aria-hidden="true">
        {value}
      </span>
      <div>
        <Stars rating={data.rating} label={r.ratingLabel(value, data.count)} size={size === 'lg' ? 'md' : 'sm'} />
        <span className="rating-summary__count">{r.count(data.count)}</span>
      </div>
    </div>
  )
}
