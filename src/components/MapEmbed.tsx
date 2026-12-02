import { useState } from 'react'
import { mapEmbedUrl, mapsUrl, site } from '../config'
import { useI18n } from '../i18n/context'

/**
 * Mapa con fachada: el iframe de Google (que instala cookies) solo se carga
 * cuando la persona lo pide, para respetar la política de cookies del sitio.
 */
export function MapEmbed() {
  const { t, lang } = useI18n()
  const m = t.map
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="map-embed">
      {loaded ? (
        <iframe
          title={m.title}
          src={mapEmbedUrl(lang)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="map-facade">
          <p className="map-facade__address">{site.address}</p>
          <p className="map-facade__notice">{m.notice}</p>
          <div className="map-facade__actions">
            <button type="button" className="pill pill--line" onClick={() => setLoaded(true)}>
              {m.load}
            </button>
            <a className="text-link" href={mapsUrl} target="_blank" rel="noopener noreferrer">
              {m.open}
              <span className="sr-only"> {t.ui.newTab}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
