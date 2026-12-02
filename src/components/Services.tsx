import { useI18n } from '../i18n/context'

/** Índice editorial de servicios: filas numeradas separadas por líneas finas, sin tarjetas. */
export function Services() {
  const { t } = useI18n()
  const { services } = t

  return (
    <section id="services" className="section section--band" aria-labelledby="services-title" style={{ marginTop: 'clamp(4rem, 8vw, 5.625rem)' }}>
      <div className="container">
        <div className="head-row">
          <h2 id="services-title" className="display">
            {services.title}
          </h2>
          <a className="more" href="#contact">
            {services.cta}
          </a>
        </div>
        <div className="service-index">
          {services.items.map((item, i) => (
            <article key={item.title} className="service">
              <span className="service__num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="service__head">
                <h3>{item.title}</h3>
                <p className="service__code">{item.kicker}</p>
              </div>
              <p className="service__text">{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
