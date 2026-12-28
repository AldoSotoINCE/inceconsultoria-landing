/**
 * Carga perezosa de Cloudflare Turnstile (verificación humana del formulario de cotización).
 * El script solo se pide cuando alguien llega al último paso del asistente; sin VITE_TURNSTILE_SITEKEY no se carga nunca.
 */

export interface TurnstileOptions {
  sitekey: string
  action: string
  appearance: 'always' | 'execute' | 'interaction-only'
  size: 'normal' | 'flexible' | 'compact'
  theme: 'light' | 'dark' | 'auto'
  language: string
  callback: (token: string) => void
  'expired-callback': () => void
  'error-callback': () => void
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileOptions) => string
  reset: (widgetId: string) => void
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

export const turnstileSiteKey: string = import.meta.env.VITE_TURNSTILE_SITEKEY ?? ''

let loading: Promise<TurnstileApi> | null = null

export function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.async = true
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile no se inicializó')))
    script.onerror = () => {
      loading = null // permite reintentar en el siguiente intento
      script.remove()
      reject(new Error('No se pudo cargar Turnstile'))
    }
    document.head.appendChild(script)
  })
  return loading
}
