import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { useI18n } from '../i18n/context'
import { loadTurnstile, turnstileSiteKey } from '../lib/turnstile'
import { useTheme } from '../theme/context'

/**
 * Verificación humana de Cloudflare Turnstile en la revisión del asistente.
 * La casilla de Cloudflare siempre se ve ("always") y ocupa el ancho de la hoja; casi siempre se marca sola y solo pide clic si Cloudflare tiene dudas.
 * El token dura 300 s y sirve una sola vez: Cloudflare lo renueva solo al vencer y, tras cada envío, se pide `reset()`.
 */

export interface HumanCheckHandle {
  /** Espera el token (hasta `WAIT_MS`). Devuelve '' si no hay llave, si Turnstile no cargó o si no llegó a tiempo. */
  token: () => Promise<string>
  /** Descarta el token usado y pide uno nuevo. */
  reset: () => void
}

const WAIT_MS = 15_000

export function HumanCheck({ ref }: { ref: Ref<HumanCheckHandle> }) {
  const { lang } = useI18n()
  const { theme } = useTheme()
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const current = useRef('')
  const failed = useRef(false)
  const waiting = useRef<((token: string) => void)[]>([])

  const settle = (token: string) => {
    current.current = token
    if (token || failed.current) waiting.current.splice(0).forEach((resolve) => resolve(token))
  }

  useEffect(() => {
    if (!turnstileSiteKey) return
    let alive = true
    failed.current = false
    loadTurnstile()
      .then((api) => {
        if (!alive || !box.current) return
        widget.current = api.render(box.current, {
          sitekey: turnstileSiteKey,
          action: 'cotizacion',
          appearance: 'always',
          // La ancha mide 300 px como mínimo: en celulares angostos se saldría de la hoja y va la compacta.
          size: box.current.clientWidth < 300 ? 'compact' : 'flexible',
          theme,
          language: lang,
          callback: settle,
          'expired-callback': () => settle(''),
          'error-callback': () => settle(''),
        })
      })
      .catch(() => {
        // Sin Turnstile (bloqueado o sin red) se envía sin token y el servidor decide.
        failed.current = true
        settle('')
      })
    return () => {
      alive = false
      if (widget.current) window.turnstile?.remove(widget.current)
      widget.current = null
      current.current = ''
    }
  }, [theme, lang])

  useImperativeHandle(ref, () => ({
    token: () => {
      if (!turnstileSiteKey || failed.current) return Promise.resolve('')
      if (current.current) return Promise.resolve(current.current)
      return new Promise<string>((resolve) => {
        const timeout = window.setTimeout(() => {
          waiting.current = waiting.current.filter((r) => r !== done)
          resolve('')
        }, WAIT_MS)
        const done = (token: string) => {
          window.clearTimeout(timeout)
          resolve(token)
        }
        waiting.current.push(done)
      })
    },
    reset: () => {
      current.current = ''
      if (widget.current) window.turnstile?.reset(widget.current)
    },
  }), [])

  if (!turnstileSiteKey) return null
  return <div ref={box} className="quote-human" />
}
