import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext, type Lang } from './context'
import { es, type Dict } from './es'
import { en } from './en'

const dictionaries = { es, en }

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem('ince-lang')
    if (saved === 'es' || saved === 'en') return saved
  } catch {
    // sin almacenamiento disponible
  }
  return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'es'
}

export function I18nProvider({ children, pageTitle }: { children: ReactNode; pageTitle?: (t: Dict) => string }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const t = dictionaries[lang]

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'es-MX'
    document.title = pageTitle ? pageTitle(t) : t.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description)
    try {
      localStorage.setItem('ince-lang', lang)
    } catch {
      // ignorar
    }
  }, [lang, t, pageTitle])

  const value = useMemo(() => ({ lang, t, setLang }), [lang, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
