import { analyticsEnabled } from './lib/siteAnalytics/client'
import { Outlet } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { ThemeProvider } from './contexts/ThemeContext'
import { ReadingProvider } from './contexts/ReadingContext'
import { NotificationProvider } from './contexts/NotificationContext'
import { PageTransition } from './components/ui/animations/PageTransition'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import { useLenis } from './hooks/useLenis'
import { useHydrated } from './hooks/useHydrated'
import { lazy, Suspense } from 'react'

const SiteAnalytics = analyticsEnabled
  ? lazy(() => import('./components/SiteAnalytics'))
  : null

// Montée après l'hydratation : une frontière Suspense encore en attente de son module
// serait refaite par React au premier changement de thème (erreur 421).
function ConsentAndAnalytics() {
  const hydrated = useHydrated()
  if (!SiteAnalytics || !hydrated) return null
  return <Suspense fallback={null}><SiteAnalytics /></Suspense>
}

// App est le layout racine. ViteReactSSG (vite-react-ssg) injecte le router
// en amont — pas besoin de BrowserRouter ici.
function App() {
  useLenis();
  
  return (
    <HelmetProvider>
    <ThemeProvider>
      <ReadingProvider>
        <NotificationProvider>
          <ScrollToTop />
          <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 transition-colors duration-300">
            <Header />
            <main id="main">
              <PageTransition>
                <Outlet />
              </PageTransition>
            </main>
            <Footer />
            <ConsentAndAnalytics />
          </div>
        </NotificationProvider>
      </ReadingProvider>
    </ThemeProvider>
    </HelmetProvider>
  )
}

export default App
