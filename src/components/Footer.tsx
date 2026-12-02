import { legalPaths, site } from '../config'
import { useI18n } from '../i18n/context'
import logo from '../assets/images/logo.webp'

const links = ['services', 'about', 'process', 'why', 'faq', 'contact'] as const

export function Footer() {
  const { t } = useI18n()
  const { footer } = t

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <img className="footer-logo" src={logo} alt="INCE Consultoría" width={645} height={233} />
          <p>{footer.text}</p>
        </div>

        <nav aria-label={footer.navigate}>
          <h2>{footer.navigate}</h2>
          <ul>
            {links.map((id) => (
              <li key={id}>
                <a href={`/#${id}`}>{t.nav[id]}</a>
              </li>
            ))}
          </ul>
        </nav>

        {(site.email || site.phone || site.address) && (
          <div>
            <h2>{footer.contact}</h2>
            <address>
              {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
              {site.phone && <a href={site.phoneHref}>{site.phone}</a>}
              {site.address && <span>{site.address}</span>}
            </address>
          </div>
        )}
      </div>

      <div className="legal">
        <div className="container">
          <span>
            © {new Date().getFullYear()} INCE Consultoría, S.C. {footer.rights}
          </span>
          <nav className="legal-links" aria-label={footer.legal}>
            <a href={legalPaths.privacy}>{footer.privacy}</a>
            <a href={legalPaths.cookies}>{footer.cookies}</a>
          </nav>
        </div>
      </div>
    </footer>
  )
}
