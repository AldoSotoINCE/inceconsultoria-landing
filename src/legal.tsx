import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import { LegalPage, type LegalDoc } from './components/LegalPage'
import { I18nProvider } from './i18n/Provider'
import type { Dict } from './i18n/es'
import { ThemeProvider } from './theme/Provider'

// Cada página legal indica su documento en <body data-doc="privacy|cookies">.
const doc: LegalDoc = document.body.dataset.doc === 'cookies' ? 'cookies' : 'privacy'
const pageTitle = (t: Dict) => `${t[doc].title} | INCE Consultoría`

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <I18nProvider pageTitle={pageTitle}>
        <LegalPage doc={doc} />
      </I18nProvider>
    </ThemeProvider>
  </StrictMode>,
)
