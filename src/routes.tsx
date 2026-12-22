import { analyticsEnabled } from './lib/siteAnalytics/client'
import type { ComponentType } from 'react'
import type { RouteRecord } from 'vite-react-ssg'
import App from './App'
import { articles } from './data/blog-articles'

// Home reste en import statique : c'est la page d'entrée principale et l'élément
// LCP critique — on ne veut pas de chunk dynamique sur le premier rendu.
import Home from './pages/Home'

// NeuroJournalLayout : shell léger des sous-routes app, gardé eager (petit).
import NeuroJournalLayout from './pages/NeuroJournal/NeuroJournalLayout'

// Toutes les autres pages sont chargées en lazy (code-splitting par route).
// Avant : routes.tsx importait statiquement les ~20 pages → toutes dans app-*.js
// (chargé sur la home). Les pages lourdes (neuro-journal → recharts + jspdf,
// big-five, landing pages) gonflaient le bundle initial inutilement.
// React Router résout `lazy` avant le rendu ; en SSG, renderToPipeableStream +
// onAllReady attend la résolution → HTML pré-rendu complet (SEO intact).
const lazyPage = (
  importer: () => Promise<{ default: ComponentType }>,
) => async () => ({ Component: (await importer()).default })

// Charge l'article avec la page : tous au pré-rendu, celui de l'adresse dans le navigateur
// (vite-react-ssg attend ce chargement avant d'hydrater). Voir content/index.ts.
// Garder les import() hors de lazyArticle : au build, vite-react-ssg cherche les import()
// dans le texte de la fonction `lazy` et boucle sur ceux-ci (« Maximum call stack »).
const loadArticlePage = lazyPage(() => import('./pages/Article'))
const loadContent = () => import('./content/index')

const lazyArticle = async () => {
  const slugs = import.meta.env.SSR
    ? articles.map(a => a.slug)
    : /^\/blog\/([^/]+)\/?$/.exec(window.location.pathname)?.slice(1) ?? []
  const [page] = await Promise.all([
    loadArticlePage(),
    slugs.length && loadContent().then(({ preloadArticle }) => Promise.all(slugs.map(preloadArticle))),
  ])
  return page
}

export const routes: RouteRecord[] = [
  {
    // App est le layout racine : fournit Header, Footer et tous les providers.
    // ViteReactSSG injecte un router autour, pas besoin de BrowserRouter dans App.
    path: '/',
    element: <App />,
    children: [
      // Pages principales
      { index: true, element: <Home /> },
      { path: 'blog', lazy: lazyPage(() => import('./pages/Blog')) },
      {
        path: 'blog/:slug',
        lazy: lazyArticle,
        // getStaticPaths indique à vite-react-ssg les URLs concrètes à pré-rendre
        getStaticPaths: () => articles.map(a => `/blog/${a.slug}`),
      },
      { path: 'a-propos', lazy: lazyPage(() => import('./pages/About')) },
      { path: 'ressources', lazy: lazyPage(() => import('./pages/Resources')) },
      { path: 'contact', lazy: lazyPage(() => import('./pages/Contact')) },
      { path: 'legal', lazy: lazyPage(() => import('./pages/Legal')) },
      { path: 'methodologie', lazy: lazyPage(() => import('./pages/Methodologie')) },

      // Outils & landing pages
      { path: 'calculateur-sommeil', lazy: lazyPage(() => import('./pages/SleepCalculator')) },
      { path: 'hydromind/privacy-policy', lazy: lazyPage(() => import('./pages/HydroMindPrivacy')) },
      { path: 'hydromind/delete-account', lazy: lazyPage(() => import('./pages/HydroMindDeleteAccount')) },
      {
        path: 'test-personnalite-big-five',
        lazy: lazyPage(() => import.meta.env.VITE_BIG_FIVE_VERSION === 'bfas40'
          ? import('./pages/Bfas40Test')
          : import('./pages/BigFiveTest')),
      },
      { path: 'habit-tracker', lazy: lazyPage(() => import('./pages/HabitTracker')) },
      { path: 'merci-inscription', lazy: lazyPage(() => import('./pages/MerciInscription')) },

      // Pages admin/dev — exclues du pré-rendu via ssgOptions.includedRoutes
      { path: 'og-test', lazy: lazyPage(() => import('./pages/OGTest')) },
      ...(analyticsEnabled || (import.meta.env.PROD && import.meta.env.VITE_LEVEIL_ANALYTICS_ADMIN === '1')
        ? [{ path: 'admin/analytics', lazy: lazyPage(() => import('./pages/AnalyticsDashboard')) }]
        : []),

      // NeuroJournal : landing page (index) + sous-routes de l'application
      {
        path: 'neuro-journal',
        children: [
          { index: true, lazy: lazyPage(() => import('./pages/NeuroJournalLanding')) },
          {
            // Layout pathless : s'applique uniquement aux sous-routes dashboard/checkin
            element: (
              <div className="bg-gray-50 dark:bg-neutral-900 min-h-screen">
                <NeuroJournalLayout />
              </div>
            ),
            children: [
              { path: 'onboarding', lazy: lazyPage(() => import('./pages/NeuroJournal/Onboarding')) },
              { path: 'dashboard', lazy: lazyPage(() => import('./pages/NeuroJournal/Dashboard')) },
              { path: 'checkin', lazy: lazyPage(() => import('./pages/NeuroJournal/DailyCheckIn')) },
            ],
          },
        ],
      },

      // 404
      { path: '*', lazy: lazyPage(() => import('./pages/NotFound')) },
    ],
  },
]
