import { useState } from 'react'
import type { GoogleReview } from '../api'
import { google, writeReviewUrl } from '../config'
import { useI18n } from '../i18n/context'
import { useGoogleReviews } from '../lib/reviews'
import { RatingSummary } from './RatingSummary'
import { Stars } from './Stars'

const LONG = 260
const external = { target: '_blank', rel: 'noopener noreferrer' } as const

function Review({ review }: { review: GoogleReview }) {
  const { t } = useI18n()
  const r = t.reviews
  const [expanded, setExpanded] = useState(false)
  const long = review.text.length > LONG

  return (
    <article className="review">
      <Stars rating={review.rating} label={r.starsLabel(review.rating)} size="sm" />
      <p className={`review__text${long && !expanded ? ' is-clamped' : ''}`}>{review.text}</p>
      {long && (
        <button type="button" className="link-btn review__more" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
          {expanded ? r.readLess : r.readMore}
        </button>
      )}
      <footer className="review__author">
        {review.photoUri && <img src={review.photoUri} alt="" width={32} height={32} loading="lazy" referrerPolicy="no-referrer" />}
        <div>
          {review.authorUri ? (
            <a href={review.authorUri} {...external}>
              {review.author}
              <span className="sr-only"> {t.ui.newTab}</span>
            </a>
          ) : (
            <span>{review.author}</span>
          )}
          <span className="review__meta">
            {review.relativeTime}
            {review.translated && ` · ${r.translated}`}
          </span>
        </div>
      </footer>
    </article>
  )
}

/** Reseñas reales de Google. Si no hay datos, la sección no se muestra. */
export function Reviews() {
  const { t, lang } = useI18n()
  const r = t.reviews
  const data = useGoogleReviews(lang)
  if (!data || data.reviews.length === 0) return null
  const write = data.writeReviewUri || writeReviewUrl
  const mapsUri = data.mapsUri || google.placeUrl

  return (
    <section id="reviews" className="section" aria-labelledby="reviews-title">
      <div className="container split split--top reviews-split">
        <div className="sticky">
          <h2 id="reviews-title" className="display">
            {r.title}
          </h2>
          <RatingSummary data={{ ...data, mapsUri }} size="lg" />
          <div className="reviews-actions">
            <a className="pill pill--soft" href={mapsUri} {...external}>
              {r.seeAll}
              <span className="sr-only"> {t.ui.newTab}</span>
            </a>
            {write && (
              <a className="pill pill--soft" href={write} {...external}>
                {r.write}
                <span className="sr-only"> {t.ui.newTab}</span>
              </a>
            )}
          </div>
        </div>

        <div>
          <div className="reviews">
            {data.reviews.map((review, i) => (
              <Review key={`${review.author}-${i}`} review={review} />
            ))}
          </div>
          <p className="reviews-source">{r.source}</p>
        </div>
      </div>
    </section>
  )
}
