import { hasMap, mapsUrl, site, whatsappUrl } from '../config'
import { useI18n } from '../i18n/context'
import { LocationMap } from './LocationMap'
import { SocialIcon } from './SocialIcon'
import { QuoteWizard } from './QuoteWizard'

/**
 * Contacto en azul profundo y a todo el ancho: cabecera, asistente de cotización
 * (una pregunta a la vez), franja de canales y banda de ubicación con mapa.
 * Cada dato de contacto sale de `site` y se oculta si falta.
 */
export function Contact() {
  const { t } = useI18n()
  const c = t.contact
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const

  const channels = [
    { label: c.whatsapp, value: site.whatsappLabel, href: whatsappUrl(c.whatsappText), newTab: true },
    { label: c.email, value: site.email, href: `mailto:${site.email}`, newTab: false },
    { label: c.phone, value: site.phone, href: site.phoneHref, newTab: false },
  ].filter((ch) => ch.value)

  const hasPlace = !!site.address || site.social.length > 0 || !!hasMap

  return (
    <section id="contact" className="section section--ink contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="contact-intro">
          <div>
            <p className="kicker">{c.kicker}</p>
            <h2 id="contact-title" className="display">
              {c.title}
            </h2>
          </div>
          <p className="lead">{c.lead}</p>
        </div>

        <QuoteWizard />

        {channels.length > 0 && (
          <dl className="reach" aria-label={c.channels}>
            {channels.map((ch) => (
              <div key={ch.label}>
                <dt>{ch.label}</dt>
                <dd>
                  <a href={ch.href} {...(ch.newTab ? external : {})}>
                    {ch.value}
                    {ch.newTab && <span className="sr-only"> {t.ui.newTab}</span>}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        )}

        {hasPlace && (
          <div className="locale">
            <div className="locale__text">
              {site.address && (
                <>
                  <h3 className="locale__label">{c.address}</h3>
                  <address className="locale__address">{site.address}</address>
                  {!hasMap && mapsUrl && (
                    <a className="locale__link" href={mapsUrl} {...external}>
                      {t.map.open}
                      <span className="sr-only"> {t.ui.newTab}</span>
                    </a>
                  )}
                </>
              )}
              {site.social.length > 0 && (
                <>
                  <h3 className="locale__label">{c.follow}</h3>
                  <ul className="locale__social">
                    {site.social.map((s) => (
                      <li key={s.name}>
                        <a href={s.href} {...external}>
                          <SocialIcon name={s.name} />
                          {s.name}
                          <span className="sr-only"> {t.ui.newTab}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            {hasMap && <LocationMap />}
          </div>
        )}
      </div>
    </section>
  )
}
