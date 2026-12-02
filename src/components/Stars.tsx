const STAR = 'M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95z'

function Row() {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" aria-hidden="true">
          <path d={STAR} />
        </svg>
      ))}
    </>
  )
}

/** Cinco estrellas con relleno proporcional (admite medias estrellas). Colores de INCE, nunca amarillo. */
export function Stars({ rating, label, size = 'md' }: { rating: number; label: string; size?: 'sm' | 'md' | 'lg' }) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100))
  return (
    <span className={`stars stars--${size}`} role="img" aria-label={label}>
      <span className="stars__base">
        <Row />
      </span>
      <span className="stars__fill" style={{ width: `${pct}%` }}>
        <Row />
      </span>
    </span>
  )
}
