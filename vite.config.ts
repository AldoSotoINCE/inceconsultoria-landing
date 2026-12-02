import { resolve } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Datos estructurados (schema.org) armados con las variables de entorno; lo que falte se omite. */
function structuredData(env: Record<string, string>): Plugin {
  return {
    name: 'ince-structured-data',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        // Solo la landing; las páginas legales no llevan datos estructurados.
        if (!ctx.filename.endsWith('/index.html') || ctx.filename.includes('/avisodeprivacidad/') || ctx.filename.includes('/politicadecookies/')) {
          return html
        }
        const digits = (env.VITE_PHONE_NUMBER ?? '').replace(/\D/g, '')
        const data = {
          '@context': 'https://schema.org',
          '@type': 'ProfessionalService',
          name: 'INCE Consultoría, S.C.',
          description:
            'Unidad de verificación de instalaciones eléctricas, de gas LP y eficiencia energética conforme a la Norma Oficial Mexicana.',
          ...(env.VITE_EMAIL ? { email: env.VITE_EMAIL } : {}),
          ...(digits ? { telephone: `+${digits}` } : {}),
          ...(env.VITE_ADDRESS ? { address: env.VITE_ADDRESS } : {}),
        }
        return html.replace('</head>', `    <script type="application/ld+json">${JSON.stringify(data)}</script>\n  </head>`)
      },
    },
  }
}

// Multi-página: la landing y cada página legal salen como HTML propio,
// así /avisodeprivacidad/ funciona en cualquier hosting estático.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_')
  return {
    plugins: [react(), structuredData(env)],
    build: {
      rollupOptions: {
        input: {
          main: resolve(import.meta.dirname, 'index.html'),
          privacidad: resolve(import.meta.dirname, 'avisodeprivacidad/index.html'),
          cookies: resolve(import.meta.dirname, 'politicadecookies/index.html'),
        },
      },
    },
  }
})
