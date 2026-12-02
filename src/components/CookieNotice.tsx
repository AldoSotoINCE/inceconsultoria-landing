import { useState } from 'react'
import { legalPaths } from '../config'
import { useI18n } from '../i18n/context'

const KEY = 'ince-cookies'

function seen() {
  try {
    return localStorage.getItem(KEY) === 'ok'
  } catch {
    return true
  }
}

/**
 * Aviso informativo: el sitio no usa cookies de análisis ni publicidad; guarda idioma y tema, y el mapa de Google
 * de Contacto (que se carga solo) puede instalar sus propias cookies. No hay nada que aceptar o rechazar: basta con "Entendido".
 */
export function CookieNotice() {
  const { t } = useI18n()
  const c = t.cookies
  const [visible, setVisible] = useState(() => !seen())
  if (!visible) return null

  const dismiss = () => {
    try {
      localStorage.setItem(KEY, 'ok')
    } catch {
      // sin almacenamiento: se oculta solo en esta visita
    }
    setVisible(false)
  }

  return (
    <div className="cookie-notice" role="region" aria-label={c.title}>
      <p>
        {c.banner} <a href={legalPaths.cookies}>{c.more}</a>
      </p>
      <button type="button" className="pill pill--fill pill--sm" onClick={dismiss}>
        {c.accept}
      </button>
    </div>
  )
}
