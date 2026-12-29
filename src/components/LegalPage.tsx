import { legalPaths } from '../config'
import { useI18n } from '../i18n/context'
import logo from '../assets/images/logo.webp'
import { CookieNotice } from './CookieNotice'
import { Footer } from './Footer'
import { LanguageSwitch, ThemeButton } from './Header'
import { WhatsAppBubble } from './WhatsAppBubble'

export type LegalDoc = 'privacy' | 'cookies'

/** Página legal independiente: aviso de privacidad o política de cookies. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  const { t } = useI18n()
  const content = t[doc]
  const other: LegalDoc = doc === 'privacy' ? 'cookies' : 'privacy'

  return (
    <>
      <a className="skip" href="#main">
        {t.ui.skip}
      </a>
      <header className="nav-bar nav-bar--scrolled">
        <div className="container bar legal-bar">
          <a className="brand" href="/" aria-label="INCE Consultoría">
            <img src={logo} alt="INCE Consultoría" width={645} height={233} />
          </a>
          <div className="legal-tools">
            <LanguageSwitch />
            <ThemeButton />
            <a className="pill pill--line pill--sm" href="/">
              {t.ui.home}
            </a>
          </div>
        </div>
      </header>

      <main id="main" className="legal-page">
        <div className="container legal-wrap">
          <article>
            <p className="kicker">INCE Consultoría, S.C.</p>
            <h1 className="display">{content.title}</h1>
            <p className="legal-updated">{t.privacy.updated}</p>

            {content.sections.map((section) => (
              <section key={section.title} className="legal-section">
                <h2>{section.title}</h2>
                {section.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </section>
            ))}

            <p className="legal-see">
              <a className="more" href={legalPaths[other]}>
                {t[other].title}
              </a>
            </p>
          </article>
        </div>
      </main>

      <Footer />
      <CookieNotice />
      <WhatsAppBubble />
    </>
  )
}
