import { useI18n } from '../i18n/context'
import photo from '../assets/images/about.webp'

export function About() {
  const { t } = useI18n()
  const { about } = t

  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container split">
        <div className="about-copy">
          <p className="kicker">{about.kicker}</p>
          <h2 id="about-title" className="display">
            {about.title}
          </h2>
          <p>{about.p1}</p>
          <p>{about.p2}</p>
          <h3 className="norms-title">{about.normsTitle}</h3>
          <ul className="norms">
            {about.norms.map((norm) => (
              <li key={norm.code}>
                <b>{norm.code}</b>
                <span>{norm.name}</span>
              </li>
            ))}
          </ul>
        </div>
        <img className="photo" src={photo} alt={about.alt} width={1024} height={768} loading="lazy" />
      </div>
    </section>
  )
}
