import { site, whatsappUrl } from '../config'
import { useI18n } from '../i18n/context'
import { SocialIcon } from './SocialIcon'
import { QuoteWizard } from './QuoteWizard'
import whatsappLogo from '../assets/images/whatsapp.svg'

/**
 * Contacto en azul profundo y a todo el ancho: cabecera, asistente de cotización
 * (una pregunta a la vez), franja de canales y redes sociales.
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

  const stroke = { viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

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

        {/* Solo en celular, en lugar de la franja de canales: tres acciones para el pulgar. */}
        {channels.length > 0 && (
          <nav className="quick" aria-label={c.channels}>
            <p>{c.direct}</p>
            <div>
              {site.phone && (
                <a href={site.phoneHref}>
                  <svg {...stroke}>
                    <path d="M8.2 3.8 5.6 4.4A2 2 0 0 0 4 6.5C4.4 13.7 10.3 19.6 17.5 20a2 2 0 0 0 2.1-1.6l.6-2.6-4.4-2-1.9 2.2a12.5 12.5 0 0 1-5.9-5.9l2.2-1.9z" />
                  </svg>
                  {c.call}
                </a>
              )}
              {site.whatsapp && (
                <a href={whatsappUrl(c.whatsappText)} {...external}>
                  <img src={whatsappLogo} alt="" width={24} height={24} />
                  {c.whatsapp}
                  <span className="sr-only"> {t.ui.newTab}</span>
                </a>
              )}
              {site.email && (
                <a href={`mailto:${site.email}`}>
                  <svg {...stroke}>
                    <path d="M4 5.5h16v13H4zM4 6.5l8 6.5 8-6.5" />
                  </svg>
                  {c.email}
                </a>
              )}
            </div>
          </nav>
        )}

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

        {site.social.length > 0 && (
          <div className="locale">
            <h3 className="locale__label">{c.follow}</h3>
            <ul className="locale__social">
              {site.social.map((s) => (
                <li key={s.name}>
                  <a href={s.href} {...external}>
                    <SocialIcon name={s.name} />
                    <span className="locale__name">{s.name}</span>
                    <span className="sr-only"> {t.ui.newTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
