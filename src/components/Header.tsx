import { useEffect, useState } from 'react'
import { site } from '../config'
import { useI18n } from '../i18n/context'
import type { Lang } from '../i18n/context'
import { useTheme } from '../theme/context'
import logo from '../assets/images/logo.webp'

const links = ['services', 'about', 'process', 'why', 'faq', 'contact'] as const
const languages: Lang[] = ['es', 'en']

function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [ids])
  return active
}

export function LanguageSwitch() {
  const { lang, setLang, t } = useI18n()
  return (
    <div className="lang" role="group" aria-label={t.ui.language}>
      {languages.map((code) => (
        <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)}>
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export function ThemeButton() {
  const { theme, toggle } = useTheme()
  const { t } = useI18n()
  const dark = theme === 'dark'
  return (
    <button type="button" className="theme-btn" onClick={toggle} aria-label={dark ? t.ui.toLight : t.ui.toDark}>
      {dark ? t.ui.light : t.ui.dark}
    </button>
  )
}

function useScrolled() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return scrolled
}

export function Header() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const active = useActiveSection(links)
  const scrolled = useScrolled()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    // El panel va encima de la página: el fondo no debe desplazarse mientras está abierto.
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // Si la ventana pasa a escritorio con el panel abierto, se cierra.
    const desktop = window.matchMedia('(min-width: 64rem)')
    const onChange = () => desktop.matches && setOpen(false)
    desktop.addEventListener('change', onChange)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      desktop.removeEventListener('change', onChange)
    }
  }, [open])

  return (
    <>
      <div className="topbar">
        <div className="container topbar__row">
          <p>{t.nav.accredited}</p>
          <div className="topbar__tools">
            {site.phone && <a href={site.phoneHref}>{site.phone}</a>}
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
            <LanguageSwitch />
            <ThemeButton />
          </div>
        </div>
      </div>

      <header className={`nav-bar${scrolled || open ? ' nav-bar--scrolled' : ''}`}>
        <div className="container bar">
          <a className="brand" href="#top" aria-label="INCE Consultoría">
            <img src={logo} alt="INCE Consultoría" width={645} height={233} />
          </a>

          <nav className="nav" aria-label={t.ui.mainNav}>
            {links.map((id) => (
              <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined}>
                {t.nav[id]}
              </a>
            ))}
          </nav>

          <a className="pill pill--fill bar__cta" href="#contact">
            {t.nav.cta}
          </a>

          <button
            type="button"
            className={`menu-btn${open ? ' is-open' : ''}`}
            aria-expanded={open}
            aria-controls="drawer"
            aria-label={open ? t.ui.close : t.ui.menu}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="menu-btn__bars" aria-hidden="true" />
          </button>
        </div>

        {/* El panel y el fondo van encima de la página (no la empujan); siempre montados para poder animar. */}
        <div className={`drawer-backdrop${open ? ' is-open' : ''}`} aria-hidden="true" onClick={() => setOpen(false)} />
        <div id="drawer" className={`drawer${open ? ' is-open' : ''}`} inert={!open}>
          <div className="container">
            <nav aria-label={t.ui.mainNav}>
              {links.map((id, i) => (
                <a key={id} href={`#${id}`} style={{ '--i': i } as React.CSSProperties} onClick={() => setOpen(false)}>
                  {t.nav[id]}
                </a>
              ))}
            </nav>
            <div className="drawer-tools">
              <LanguageSwitch />
              <ThemeButton />
            </div>
            <a className="pill pill--fill" href="#contact" onClick={() => setOpen(false)}>
              {t.nav.cta}
            </a>
          </div>
        </div>
      </header>
    </>
  )
}
