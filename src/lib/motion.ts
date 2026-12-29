import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

interface TypewriterOptions {
  /** Empieza a escribir solo cuando es true. */
  enabled?: boolean
  /** Milisegundos promedio entre letras. */
  speed?: number
  /** Espera antes de la primera letra. */
  delay?: number
  onDone?: () => void
}

/**
 * Escribe `text` letra por letra con un ritmo irregular (como una persona).
 * Si el usuario prefiere menos movimiento, o ya terminó de escribir y cambia
 * el idioma, devuelve el texto completo al instante.
 */
export function useTypewriter(text: string, { enabled = true, speed = 38, delay = 0, onDone }: TypewriterOptions = {}) {
  const [reduced] = useState(prefersReducedMotion)
  const [count, setCount] = useState(0)
  const [done, setDone] = useState(false)
  const doneCb = useRef(onDone)
  useEffect(() => {
    doneCb.current = onDone
  })

  useEffect(() => {
    if (reduced || done || !enabled) return
    let i = 0
    let timer: number
    const step = () => {
      i += 1
      setCount(i)
      if (i >= text.length) {
        setDone(true)
        doneCb.current?.()
        return
      }
      const prev = text[i - 1]
      const pause = prev === ' ' ? 1.6 : /[.,]/.test(prev) ? 5 : 1
      timer = window.setTimeout(step, speed * pause * (0.55 + Math.random() * 0.9))
    }
    timer = window.setTimeout(() => {
      setCount(0)
      step()
    }, delay)
    return () => window.clearTimeout(timer)
  }, [text, enabled, speed, delay, reduced, done])

  const finished = reduced || done
  const shown = finished ? text.length : Math.min(count, text.length)
  const typing = !finished && enabled && count > 0
  return { shown, finished, typing }
}

/** Selectores de lo que se va "construyendo" al llegar con el scroll. */
const REVEAL = [
  '.section .kicker',
  '.section .display',
  '.section .lead',
  '.section .label',
  '.service',
  '.about-copy > *',
  '.about-copy .norms li',
  '.split > .photo',
  '.split > div > .photo',
  '.split > figure',
  // El número no se anima: al desvanecerse junto con el paso, la línea se veía encima de él.
  '.timeline__step > :not(.timeline__num)',
  '.reason',
  '.faq-item',
  '.review',
  '.facts > div',
  '.quote',
  '.reach > div',
  '.locale > *',
  '.footer-grid > *',
].join(',')

/** Marca los bloques de la página y los revela cuando entran a la pantalla. */
export function useScrollReveal() {
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) return
    const items = Array.from(document.querySelectorAll<HTMLElement>(REVEAL))
    const hero = document.querySelector('.hero')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-in')
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
    // Registro por montaje (no por clase): en StrictMode el efecto corre dos veces
    // y el segundo montaje debe volver a observar todo.
    const seen = new WeakSet<HTMLElement>()
    const prepare = (el: HTMLElement) => {
      if (hero?.contains(el) || seen.has(el) || el.classList.contains('is-in')) return
      seen.add(el)
      // Escalonado: hermanos consecutivos entran con 70 ms de diferencia.
      const index = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0
      el.style.setProperty('--rd', `${Math.min(index, 5) * 70}ms`)
      el.classList.add('reveal')
      observer.observe(el)
    }
    items.forEach(prepare)
    // Bloques que aparecen después (p. ej. reseñas cargadas desde la red) también se animan.
    const mutations = new MutationObserver((records) => {
      records.forEach((record) =>
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return
          if (node.matches(REVEAL)) prepare(node)
          node.querySelectorAll<HTMLElement>(REVEAL).forEach(prepare)
        }),
      )
    })
    mutations.observe(document.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      mutations.disconnect()
    }
  }, [])
}
