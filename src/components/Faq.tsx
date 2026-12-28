import { useId, useState } from 'react'
import { useI18n } from '../i18n/context'

/** Acordeón: solo una pregunta abierta a la vez, con altura animada. */
export function Faq() {
  const { t } = useI18n()
  const { faq } = t
  const [open, setOpen] = useState<number | null>(null)
  const base = useId()

  return (
    <section id="faq" className="section section--band" aria-labelledby="faq-title">
      <div className="container split split--top">
        <div className="sticky">
          <p className="kicker">{faq.kicker}</p>
          <h2 id="faq-title" className="display">
            {faq.title}
          </h2>
        </div>
        <div className="faq">
          {faq.items.map((item, i) => {
            const isOpen = open === i
            const btn = `${base}-q${i}`
            const panel = `${base}-a${i}`
            return (
              <div key={item.q} className="faq-item" data-open={isOpen || undefined}>
                <h3>
                  <button
                    id={btn}
                    type="button"
                    className="faq-q"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span>{item.q}</span>
                    <span className="faq-icon" aria-hidden="true" />
                  </button>
                </h3>
                <div id={panel} className="faq-a" role="region" aria-labelledby={btn} inert={!isOpen}>
                  <div>
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
