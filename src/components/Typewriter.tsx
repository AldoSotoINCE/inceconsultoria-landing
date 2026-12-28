import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useTypewriter } from '../lib/motion'

interface Props {
  text: string
  enabled?: boolean
  speed?: number
  delay?: number
  /** Deja el cursor parpadeando un momento al terminar. */
  endCaret?: boolean
  onDone?: () => void
}

interface Line {
  start: number
  end: number
}

/** Cómo se parte el texto completo en renglones con el ancho actual (se mide una vez, antes de escribir). */
function measureLines(el: HTMLElement, text: string): Line[] {
  const node = el.firstChild
  if (!node || node.nodeType !== Node.TEXT_NODE) return []
  const range = document.createRange()
  const lines: Line[] = []
  let top = Number.NaN
  for (const m of text.matchAll(/\S+/g)) {
    const start = m.index
    const end = start + m[0].length
    range.setStart(node, start)
    range.setEnd(node, end)
    const rect = range.getClientRects()[0] ?? range.getBoundingClientRect()
    const t = Math.round(rect.top)
    if (lines.length === 0 || Math.abs(t - top) > 2) {
      lines.push({ start, end })
      top = t
    } else {
      lines[lines.length - 1].end = end
    }
  }
  return lines
}

const sameLines = (a: Line[] | null, b: Line[]) =>
  !!a && a.length === b.length && a.every((l, i) => l.start === b[i].start && l.end === b[i].end)

/**
 * Texto que se escribe solo con cursor parpadeante.
 * Primero se calcula cómo se verá el texto completo (en qué palabra cae cada salto de línea)
 * y después cada renglón se escribe en su lugar, sin corte posible: así nada se reacomoda mientras se escribe.
 * Los lectores de pantalla reciben el texto íntegro desde el inicio.
 */
export function Typewriter({ text, enabled = true, speed, delay, endCaret = false, onDone }: Props) {
  const { shown, finished, typing } = useTypewriter(text, { enabled, speed, delay, onDone })
  const caret = !finished && enabled ? (typing ? 'caret caret--typing' : 'caret') : finished && endCaret ? 'caret caret--end' : ''

  const measureRef = useRef<HTMLSpanElement>(null)
  const [lines, setLines] = useState<Line[] | null>(null)
  const measure = useCallback(() => {
    const el = measureRef.current
    if (!el) return
    const next = measureLines(el, text)
    setLines((prev) => (sameLines(prev, next) ? prev : next))
  }, [text])

  // Se mide antes de pintar, y de nuevo si cambia el ancho o termina de cargar la tipografía.
  useLayoutEffect(() => {
    measure()
    const el = measureRef.current
    if (!el) return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    void document.fonts?.ready.then(measure)
    document.fonts?.addEventListener('loadingdone', measure)
    return () => {
      observer.disconnect()
      document.fonts?.removeEventListener('loadingdone', measure)
    }
  }, [measure])

  // Renglón donde está el cursor: el primero que aún no termina de escribirse (o el último).
  const found = lines ? lines.findIndex((l) => shown <= l.end) : -1
  const caretLine = lines ? (found === -1 ? lines.length - 1 : found) : 0

  return (
    <>
      <span className="sr-only">{text}</span>
      {/* Medidor: el texto completo con el ancho real del contenedor, invisible y sin altura. */}
      <span ref={measureRef} className="tw-measure" aria-hidden="true">
        {text}
      </span>
      <span aria-hidden="true">
        {lines && lines.length > 0 ? (
          lines.map((line, i) => {
            const typed = Math.min(Math.max(shown - line.start, 0), line.end - line.start)
            return (
              <span key={line.start} className="tw-line">
                {text.slice(line.start, line.start + typed)}
                {caret && i === caretLine && <span className={caret} />}
                <span className="ghost">{text.slice(line.start + typed, line.end)}</span>
              </span>
            )
          })
        ) : (
          <>
            {text.slice(0, shown)}
            {caret && <span className={caret} />}
            <span className="ghost">{text.slice(shown)}</span>
          </>
        )}
      </span>
    </>
  )
}
