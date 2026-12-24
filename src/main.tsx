import { ViteReactSSG } from 'vite-react-ssg'
import { routes } from './routes'
import './index.css'
import { LEGACY_BFAS_DRAFT_KEY, removeLegacyBfasDraft } from './lib/bfas40LegacyStorage'
import { legacyAnalyticsDisabled } from './lib/legacyAnalyticsMode'
import { suivreLiensApresPublication } from './lib/liensApresPublication'

if (!import.meta.env.SSR) suivreLiensApresPublication()

if (!import.meta.env.SSR && legacyAnalyticsDisabled) {
  removeLegacyBfasDraft()
  window.addEventListener('storage', event => {
    if (event.key === LEGACY_BFAS_DRAFT_KEY && event.newValue !== null) removeLegacyBfasDraft()
  })
}

// Export requis par vite-react-ssg pour le pré-rendu SSG.
// ViteReactSSG gère le routing et le rendu serveur — App est défini dans routes.tsx.
export const createRoot = ViteReactSSG({ routes })
