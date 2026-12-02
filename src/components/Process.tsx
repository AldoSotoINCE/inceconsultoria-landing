import { useI18n } from '../i18n/context'

const lowerFirst = (s: string) => (/^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s)

/** Línea de tiempo vertical: el título queda fijo y la línea se va llenando con el scroll. */
export function Process() {
  const { t, lang } = useI18n()
  const { process } = t
  const list = new Intl.ListFormat(lang, { type: 'conjunction' })

  return (
    <section id="process" className="section section--band" aria-labelledby="process-title">
      <div className="container split split--top">
        <div className="sticky">
          <h2 id="process-title" className="display">
            {process.title}
          </h2>
          <p className="lead">{process.lead}</p>
        </div>

        <ol className="timeline" aria-label={process.region}>
          {process.steps.map((step, i) => (
            <li key={step.title} className="timeline__step">
              <span className="timeline__num" aria-hidden="true">
                {i + 1}
              </span>
              <h3>
                <span className="sr-only">
                  {process.step} {i + 1}:{' '}
                </span>
                {step.title}
              </h3>
              <p>{step.text}</p>
              <p className="timeline__includes">
                {process.includes} {list.format(step.items.map(lowerFirst))}.
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
