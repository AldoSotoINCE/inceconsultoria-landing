import { useI18n } from '../i18n/context'
import photo from '../assets/images/team.webp'

/** Sección invertida en marino: declaración + foto del equipo y cuatro razones en fila. */
export function Why() {
  const { t } = useI18n()
  const { why } = t

  return (
    <section id="why" className="section section--ink" aria-labelledby="why-title">
      <div className="container">
        <div className="split">
          <div>
            <p className="kicker">{why.kicker}</p>
            <h2 id="why-title" className="display">
              {why.title}
            </h2>
            <p className="lead">{why.lead}</p>
          </div>
          <img className="photo" src={photo} alt={why.alt} width={800} height={586} loading="lazy" style={{ aspectRatio: '4 / 3' }} />
        </div>

        <div className="reasons">
          {why.items.map((item) => (
            <div key={item.title} className="reason">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
