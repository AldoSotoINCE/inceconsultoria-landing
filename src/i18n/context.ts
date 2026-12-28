import { createContext, useContext } from 'react'
import type { Dict } from './es'

export type Lang = 'es' | 'en'

export interface I18n {
  lang: Lang
  t: Dict
  setLang: (lang: Lang) => void
}

export const I18nContext = createContext<I18n | null>(null)

export function useI18n(): I18n {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n requiere <I18nProvider>')
  return value
}
