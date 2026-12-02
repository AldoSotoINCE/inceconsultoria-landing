import { useEffect, useMemo, useRef, useState } from 'react'
import pin from '../assets/images/pin-mascota.png'
import { MAP_ZOOM, directionsUrl, google as googleConfig, mapEmbedUrl, mapPoint, mapsUrl, site } from '../config'
import { useI18n } from '../i18n/context'

declare global {
  interface Window {
    __initGoogleMaps?: () => void
    gm_authFailure?: () => void
  }
}

/** Tamaño del pin en pantalla (la imagen es @2x). El ancla es la punta, abajo al centro. */
const PIN = { w: 56, h: 70 }
const TILE = 256
const MIN_ZOOM = 12
const MAX_ZOOM = 19
const worldAt = (zoom: number) => 2 ** zoom * TILE

/** Dónde queremos que caiga el negocio dentro del marco (fracción del ancho y del alto), libre de la tarjeta. */
const anchorFor = (w: number) => (w <= 560 ? { x: 0.5, y: 0.68 } : { x: 0.76, y: 0.66 })

let loading: Promise<void> | null = null
/** Carga la API de JavaScript de Google Maps una sola vez. */
function loadGoogleMaps(key: string, lang: string): Promise<void> {
  if (typeof window.google !== 'undefined' && typeof window.google.maps?.importLibrary === 'function') return Promise.resolve()
  loading ??= new Promise<void>((resolve, reject) => {
    window.__initGoogleMaps = () => resolve()
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&language=${lang}&loading=async&callback=__initGoogleMaps`
    script.async = true
    script.onerror = () => reject(new Error('No se pudo cargar Google Maps'))
    document.head.appendChild(script)
  })
  return loading
}

/** Coordenadas → píxel del "mundo" al zoom del mapa (Web Mercator, igual que Google). */
function project(lat: number, lng: number, zoom: number) {
  const world = worldAt(zoom)
  const sin = Math.sin((lat * Math.PI) / 180)
  return { x: ((lng + 180) / 360) * world, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * world }
}

/** Píxel del "mundo" → coordenadas. */
function unproject(x: number, y: number, zoom: number) {
  const world = worldAt(zoom)
  return { lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / world))) * 180) / Math.PI, lng: (x / world) * 360 - 180 }
}

/**
 * El icono del negocio que dibuja Google en el embed cae unos píxeles al este del punto que dan las coordenadas
 * (medido al zoom del mapa). Solo se usa en el respaldo sin clave, para que el pin propio lo tape exactamente.
 */
const POI_NUDGE = { x: 18, y: 30 }
/** Zoom al que se midió `POI_NUDGE`. */
const NUDGE_ZOOM = 17

/**
 * Mapa de Google que se carga solo, sin pedir permiso (la política de cookies y el aviso de privacidad lo dicen).
 *
 * - Con `VITE_GOOGLE_MAPS_KEY`: Maps JavaScript API. Mapa interactivo (gestos cooperativos), marcador
 *   propio (`icon` con la cabeza de la mascota), que es nativo y se mueve con el mapa al hacer zoom o arrastrar.
 *   Si la clave falla o Google rechaza la carga, cae al respaldo.
 * - Sin clave (respaldo): embed público de Google, SIN interacción propia (el pin es una capa encima y se desfasaría si
 *   el mapa se moviera), con botones de acercar/alejar que recalculan la vista y la posición del pin.
 * En ambos modos una tarjeta propia compacta (nombre, dirección y acciones) va arriba a la izquierda.
 */
export function LocationMap() {
  const { t, lang } = useI18n()
  const m = t.map
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const [fallback, setFallback] = useState(!googleConfig.mapsKey)
  const [zoom, setZoom] = useState(MAP_ZOOM)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)

  // Mide el marco; en el respaldo solo se recalcula (y se recarga el embed) si el tamaño cambia de forma notable.
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width)
      const h = Math.round(entry.contentRect.height)
      setSize((prev) => (prev && Math.abs(prev.w - w) < 60 && Math.abs(prev.h - h) < 60 ? prev : { w, h }))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Modo API: crea el mapa con estilo y marcador propios cuando el marco está por mostrarse.
  useEffect(() => {
    const host = canvas.current
    const box = frame.current
    if (fallback || !host || !box || !mapPoint) return
    const point = mapPoint
    let cancelled = false

    const start = async () => {
      try {
        window.gm_authFailure = () => setFallback(true)
        await loadGoogleMaps(googleConfig.mapsKey, lang)
        const [{ Map }] = await Promise.all([
          google.maps.importLibrary('maps') as Promise<google.maps.MapsLibrary>,
          google.maps.importLibrary('marker'),
        ])
        if (cancelled) return
        // El centro de la vista se calcula de antemano para que el negocio caiga fuera de la tarjeta, no al centro.
        const a = anchorFor(box.clientWidth)
        const c = project(point.lat, point.lng, MAP_ZOOM)
        const map = new Map(host, {
          center: unproject(c.x - (a.x - 0.5) * box.clientWidth, c.y - (a.y - 0.5) * box.clientHeight, MAP_ZOOM),
          zoom: MAP_ZOOM,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: 'cooperative',
          clickableIcons: false,
        })
        new google.maps.Marker({
          map,
          position: point,
          title: m.name,
          icon: { url: pin, scaledSize: new google.maps.Size(PIN.w, PIN.h), anchor: new google.maps.Point(PIN.w / 2, PIN.h) },
        })
      } catch {
        if (!cancelled) setFallback(true)
      }
    }

    const visible = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          visible.disconnect()
          void start()
        }
      },
      { rootMargin: '300px 0px' },
    )
    visible.observe(box)
    return () => {
      cancelled = true
      visible.disconnect()
    }
  }, [fallback, lang, m.name])

  // Respaldo: centro del embed desplazado para que el negocio caiga donde queremos, y posición del pin propio.
  const view = useMemo(() => {
    if (!fallback || !size || !mapPoint) return null
    const a = anchorFor(size.w)
    const dx = (a.x - 0.5) * size.w
    const dy = (a.y - 0.5) * size.h
    const c = project(mapPoint.lat, mapPoint.lng, zoom)
    // El desfase del icono se midió a NUDGE_ZOOM: en píxeles escala con el zoom.
    const k = 2 ** (zoom - NUDGE_ZOOM)
    return { dx, dy, center: unproject(c.x + POI_NUDGE.x * k - dx, c.y + POI_NUDGE.y * k - dy, zoom) }
  }, [fallback, size, zoom])

  return (
    <div className="locale-map" ref={frame}>
      {fallback ? (
        view && (
          <>
            <iframe title={m.title} src={mapEmbedUrl(lang, view.center, zoom)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" tabIndex={-1} />
            <img className="locale-map__pin" src={pin} alt="" width={PIN.w} height={PIN.h} style={{ left: `calc(50% + ${view.dx}px)`, top: `calc(50% + ${view.dy}px)` }} />
            <div className="locale-map__zoom">
              <button type="button" aria-label={m.zoomIn} disabled={zoom >= MAX_ZOOM} onClick={() => setZoom((z) => Math.min(z + 1, MAX_ZOOM))}>
                +
              </button>
              <button type="button" aria-label={m.zoomOut} disabled={zoom <= MIN_ZOOM} onClick={() => setZoom((z) => Math.max(z - 1, MIN_ZOOM))}>
                −
              </button>
            </div>
          </>
        )
      ) : (
        <div className="locale-map__canvas" ref={canvas} role="region" aria-label={m.title} />
      )}

      <div className="locale-map__card">
        <p className="locale-map__name">{m.name}</p>
        {site.address && <p className="locale-map__address">{site.address}</p>}
        <div className="locale-map__actions">
          {mapsUrl && (
            <a className="pill pill--fill pill--sm" href={mapsUrl} target="_blank" rel="noopener noreferrer">
              {m.open}
              <span className="sr-only"> {t.ui.newTab}</span>
            </a>
          )}
          {directionsUrl && (
            <a className="locale-map__route" href={directionsUrl} target="_blank" rel="noopener noreferrer">
              {m.directions}
              <span className="sr-only"> {t.ui.newTab}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
