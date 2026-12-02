import { useState, type CSSProperties } from 'react'
import { site, whatsappUrl } from '../config'
import { useI18n } from '../i18n/context'
import { prefersReducedMotion } from '../lib/motion'
import { Typewriter } from './Typewriter'
import photo from '../assets/images/hero.webp'
import ema from '../assets/images/ema.webp'

const delay = (d: string) => ({ '--d': d }) as CSSProperties

export function Hero() {
  const { t } = useI18n()
  const { hero } = t
  // 1: se escribe el título (el kicker queda fijo) · 2: aparece el resto
  const [stage, setStage] = useState(() => (prefersReducedMotion() ? 2 : 1))
  const advance = (to: number) => setStage((s) => Math.max(s, to))

  return (
    <>
      <section id="top" className={`hero${stage >= 1 ? ' hero--s1' : ''}${stage >= 2 ? ' hero--s2' : ''}`}>
        <div className="container">
          <p className="hero-kicker">
            <img className="hero-kicker__logo" src={ema} alt="" width={644} height={500} />
            <span>{hero.kicker}</span>
          </p>
          <h1>
            <Typewriter text={hero.title} delay={450} speed={36} endCaret onDone={() => advance(2)} />
          </h1>
          <p className="hero-sub rise" style={delay('0s')}>
            {hero.text}
          </p>
          <div className="hero-actions rise" style={delay('0.12s')}>
            <a className="pill pill--fill pill--lg" href="#contact">
              {hero.primary}
            </a>
            {site.whatsapp && (
              <a className="text-link" href={whatsappUrl(hero.whatsappText)} target="_blank" rel="noopener noreferrer">
                {hero.secondary}
                <span className="sr-only"> {t.ui.newTab}</span>
              </a>
            )}
          </div>

          <div className="hero-stage">
            <figure className="hero-photo">
              <img src={photo} alt={hero.alt} width={1024} height={768} fetchPriority="high" />
            </figure>
          </div>
        </div>
      </section>

      <section className="section" aria-label="INCE" style={{ paddingBlock: 'clamp(3rem, 6vw, 4.5rem) 0' }}>
        <div className="container">
          <dl className="facts">
            {t.facts.map((fact) => (
              <div key={fact.value}>
                <dt>
                  <strong>{fact.value}</strong>
                </dt>
                <dd>
                  <span>{fact.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  )
}
