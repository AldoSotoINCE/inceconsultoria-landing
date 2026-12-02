// Los valores que recibe el backend se conservan en español; solo cambian las etiquetas visibles.
export const REASONS = [
  ['new', 'Instalacion nueva'],
  ['internal', 'Proceso interno'],
  ['cfe', 'Contratacion CFE'],
  ['permits', 'Permisos'],
  ['other', 'Otro'],
] as const

export const STANDARDS = [
  ['electric', 'NOM-001-SEDE-2012'],
  ['gas', 'NOM-004-SEDG-2004'],
  ['energy', 'NOM-007-ENER-2014'],
] as const

export const SITES = [
  ['industry', 'Industria'],
  ['retail', 'Local comercial'],
  ['gasStation', 'Gasolinera'],
  ['daycare', 'Guarderia'],
  ['food', 'Preparacion de alimentos y bebidas'],
  ['office', 'Oficinas'],
  ['other', 'otro'],
] as const

export const RECEIPT_RULES = { exts: ['.pdf', '.jpg', '.jpeg', '.png'], maxMb: 10 }
export const PLANS_RULES = { exts: ['.pdf', '.jpg', '.jpeg', '.png', '.dwg'], maxMb: 100 }

export const PHONE_RE = /^(?:\d{10}|\d{3}[-\s]?\d{3}[-\s]?\d{4})$/
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
