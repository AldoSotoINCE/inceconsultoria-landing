import { mapsUrl, site, whatsappUrl } from '../config'
import { useI18n } from '../i18n/context'
import { useGoogleReviews } from '../lib/reviews'
import { ContactForm } from './ContactForm'
import { MapEmbed } from './MapEmbed'
import { RatingSummary } from './RatingSummary'

export function Contact() {
  const { t, lang } = useI18n()
  const { contact } = t
  const reviews = useGoogleReviews(lang)
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container split split--top">
        <div>
          <p className="kicker">{contact.kicker}</p>
          <h2 id="contact-title" className="display">
            {contact.title}
          </h2>
          <p className="lead">{contact.lead}</p>

          <dl className="contact-list">
            <div>
              <dt>{contact.whatsapp}</dt>
              <dd>
                <a href={whatsappUrl(contact.whatsappText)} {...external}>
                  {site.whatsappLabel}
                </a>
              </dd>
            </div>
            <div>
              <dt>{contact.email}</dt>
              <dd>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </dd>
            </div>
            <div>
              <dt>{contact.phone}</dt>
              <dd>
                <a href={site.phoneHref}>{site.phone}</a>
              </dd>
            </div>
            <div>
              <dt>{contact.address}</dt>
              <dd>
                <a href={mapsUrl} {...external}>
                  {site.address}
                </a>
              </dd>
            </div>
          </dl>

          <MapEmbed />
          {reviews && <RatingSummary data={reviews} />}

          <ul className="social" aria-label={contact.follow}>
            {site.social.map((s) => (
              <li key={s.name}>
                <a className="more" href={s.href} {...external}>
                  {s.name}
                  <span className="sr-only"> {t.ui.newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <ContactForm />
      </div>
    </section>
  )
}
