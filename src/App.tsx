import { About } from './components/About'
import { Contact } from './components/Contact'
import { CookieNotice } from './components/CookieNotice'
import { Faq } from './components/Faq'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Process } from './components/Process'
import { Reviews } from './components/Reviews'
import { Services } from './components/Services'
import { WhatsAppBubble } from './components/WhatsAppBubble'
import { Why } from './components/Why'
import { useI18n } from './i18n/context'
import { useScrollReveal } from './lib/motion'

export default function App() {
  const { t } = useI18n()
  useScrollReveal()

  return (
    <>
      <a className="skip" href="#main">
        {t.ui.skip}
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Services />
        <About />
        <Process />
        <Why />
        <Reviews />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <CookieNotice />
      <WhatsAppBubble />
    </>
  )
}
