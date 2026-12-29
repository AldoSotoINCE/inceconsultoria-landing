import { useEffect } from 'react'
import { site, whatsappUrl } from '../config'
import { useI18n } from '../i18n/context'
import logo from '../assets/images/whatsapp.svg'

/** Botón fijo en todas las páginas: abre el chat con un mensaje ya escrito. Sin número configurado no se muestra. */
export function WhatsAppBubble() {
  const { t } = useI18n()

  // En celular taparía "Continuar": mientras Contacto pasa por su esquina se guarda (styles.css) y WhatsApp queda debajo de la hoja.
  useEffect(() => {
    const contact = document.getElementById('contact')
    if (!contact || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => document.documentElement.classList.toggle('is-quoting', entry.isIntersecting), { rootMargin: '-85% 0px 0px' })
    observer.observe(contact)
    return () => observer.disconnect()
  }, [])

  if (!site.whatsapp) return null
  return (
    <a className="wa-bubble" href={whatsappUrl(t.contact.whatsappText)} target="_blank" rel="noopener noreferrer">
      <span className="wa-bubble__text">
        <span>{t.contact.whatsappAsk}</span>
      </span>
      <span className="wa-bubble__icon">
        <img src={logo} alt="" width={32} height={32} />
      </span>
      <span className="sr-only"> {t.ui.newTab}</span>
    </a>
  )
}
