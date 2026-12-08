import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'url'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { BIG_FIVE_PATH, getBigFiveMetadata } from './src/data/bigFiveMetadata'
import { localAnalyticsPlugin } from './server/analytics-local'

// Slugs des articles — doit rester synchronisé avec src/data/blog-articles.ts
const ARTICLE_SLUGS = [
  'surmonter-rejet-social',
  'neuroplasticite-cerveau',
  'confiance-en-soi-durable',
  'neuro-dopamine-routine',
  'attention-fragmentee-concentration-numerique',
  'rumination-mentale-pensees-obsessionnelles',
  'procrastination-cerveau-agir-neurosciences',
  'methode-acr-repondre-aux-bonnes-nouvelles',
  'syndrome-imposteur-solutions',
  'sommeil-reparateur-7-strategies-validees',
  'lumiere-naturelle-cerveau-sommeil-sante-mentale',
  'bdnf-augmenter-naturellement-neurosciences',
  'systeme-limbique-cerveau-emotionnel',
  'plasticite-synaptique-apprentissage-cerveau',
  'empathie-neurones-miroirs-connexion-humaine',
  'neurotransmetteurs-humeur-cerveau',
  'cortisol-stress-chronique-cerveau-memoire',
  'communication-non-violente-cnv',
  'ecoute-active-technique-carl-rogers',
  'mindset-de-croissance-psychologie-dweck',
  'routine-matinale-scientifique-cerveau',
  'regulation-emotionnelle-techniques-psychologie',
  'resoudre-un-conflit-methodes-psychologie',
  'objectifs-smart-methode-neurosciences',
  'formation-habitudes-cerveau-neurosciences',
  'concentration-profonde-deep-work-neurosciences',
  'biais-cognitifs-liste-psychologie',
  'dissonance-cognitive-definition-exemples',
  'anxiete-mecanismes-neurologiques-solutions-scientifiques',
  'burn-out-signaux-neurobiologiques-recuperation',
  'meditation-effets-cerveau',
  'axe-intestin-cerveau-microbiote-humeur',
  'resilience-psychologique-developper',
  'intelligence-sociale-competences-relationnelles',
  'influence-sociale-conformisme',
  'pensee-critique-developper',
  'guide-communication-interpersonnelle',
]

function disablesLegacyAnalytics(env: Record<string, string>) {
  return env.VITE_LEGACY_GA_DISABLED === 'true' || env.VITE_BFAS40_LOCAL_PREVIEW === 'true' ||
    env.VITE_BIG_FIVE_VERSION === 'bfas40'
}

function stripLegacyAnalytics(html: string) {
  return html.replace(/<!-- Google tag \(gtag\.js\)[\s\S]*?<\/script>\s*(?=<!-- SEO Meta Tags de base -->)/, '')
}

function renderBigFiveHead(html: string, siteUrl?: string, version: 'v1' | 'bfas40', privatePreview: boolean) {
  const { title, canonical, meta } = getBigFiveMetadata(siteUrl, version, privatePreview)
  const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  // data-rh permet à Helmet de prendre en charge les balises déjà dans le head.
  const tags = [
    `<link data-rh="true" rel="canonical" href="${escape(canonical)}">`,
    ...meta.map(({ name, property, content }) =>
      `<meta data-rh="true" ${name ? `name="${name}"` : `property="${property}"`} content="${escape(content)}">`
    ),
  ].join('')
  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, '')
    .replace('</head>', () => `${tags}</head>`)
}

export default defineConfig(({ isSsrBuild, mode }) => ({
  ...(mode === 'analytics' ? { cacheDir: 'node_modules/.vite-leveil-analytics' } : {}),
  preview: {
    headers: loadEnv(mode, process.cwd(), 'VITE_').VITE_BFAS40_LOCAL_PREVIEW === 'true'
      ? { 'X-Robots-Tag': 'noindex, follow' }
      : undefined,
  },
  ssgOptions: {
    mock: true,
    dirStyle: 'nested',
    // Critical CSS : vite-react-ssg lance `beasties` pendant le SSG (vrai DOM
    // pré-rendu) pour inliner le CSS critique dans le <head> et basculer le bundle
    // CSS (~150KB) en chargement asynchrone. Supprime le render-blocking qui
    // plombait FCP/LCP mobile.
    //   preload:'media' : <link rel=stylesheet media=print onload=this.media='all'>
    //     + <noscript> de secours. Pattern non-bloquant éprouvé (la stratégie 'swap'
    //     laissait rel=stylesheet => restait render-blocking).
    //   pruneSource:false : le CSS chargé en async reste complet
    //   inlineFonts/preloadFonts:false : on gère le preload des polices nous-mêmes
    //     (onPageRendered ci-dessous, home only)
    beastiesOptions: {
      preload: 'media',
      pruneSource: false,
      inlineFonts: false,
      preloadFonts: false,
      logLevel: 'silent',
    },
    includedRoutes(paths: string[]) {
      const EXCLUDE = ['/og-test', '/habit-tracker']
      const EXCLUDE_PREFIX = [
        '/admin',
        '/neuro-journal/onboarding',
        '/neuro-journal/dashboard',
        '/neuro-journal/checkin',
      ]
      return paths
        .flatMap(p =>
          p.includes(':slug')
            ? ARTICLE_SLUGS.map(s => `/blog/${s}`)
            : [p]
        )
        .filter(
          p =>
            p.replace(/^\//, '') !== 'admin/analytics' &&
          !EXCLUDE.includes(p) &&
            !EXCLUDE_PREFIX.some(x => p.startsWith(x)) &&
            !p.includes(':') &&
            !p.includes('*')
        )
    },
    // Preload des polices du hero UNIQUEMENT sur la home. Cormorant Garamond +
    // Outfit servent surtout sur la page d'accueil (hero + DailyQuote) ; les
    // précharger globalement gaspillerait du transfert sur chaque article. Ici
    // on les injecte au rendu SSG de la home seule → corrige le CLS de font-swap
    // sans pénaliser les autres pages. Polices self-hostées (same-origin), donc
    // le preload matche toujours le fichier réellement chargé (cf. src/index.css).
    onPageRendered(route: string, html: string) {
      const env = loadEnv(mode, process.cwd(), 'VITE_')
      const { VITE_SITE_URL, VITE_BIG_FIVE_VERSION, VITE_BFAS40_LOCAL_PREVIEW } = env
      const privatePreview = VITE_BFAS40_LOCAL_PREVIEW === 'true'
      const version = VITE_BIG_FIVE_VERSION === 'bfas40' ? 'bfas40' : 'v1'
      if (disablesLegacyAnalytics(env)) html = stripLegacyAnalytics(html)
      if (`/${route.replace(/^\/+|\/+$/g, '')}/` === BIG_FIVE_PATH) {
        return renderBigFiveHead(html, VITE_SITE_URL || undefined, version, privatePreview)
      }

      // react-helmet-async ne sérialise ni <title> ni meta description pendant le build
      // SSG (cf. SEO.tsx — toutes les balises critiques sont rendues hors Helmet). Sans
      // ce swap, TOUTES les pages servent le title + description génériques du template
      // index.html à Googlebot → signaux de duplication massifs sur ~50 URLs
      // (GSC « Explorée, non indexée » + « Page en double sans URL canonique »).
      //
      // ⚠️ RÈGLE : ne lire ici que des balises qui RESTENT dans le HTML, jamais en
      // retirer une. Ce hook s'exécute après le rendu React ; toute balise supprimée
      // décale le DOM par rapport à l'arbre que React réhydrate → hydratation en échec
      // et bascule de la racine entière en rendu client. C'est précisément ce que
      // faisait l'ancien marqueur <meta name="ssg:title">, recopié PUIS supprimé.
      //
      // On reconstruit donc le <title> depuis og:title, qui reste en place. Le suffixe
      // reproduit `pageTitle` de SEO.tsx : `${title} • ${SITE_NAME}`, sauf sur la home
      // (prop isHome, passée uniquement par src/pages/Home.tsx — donc route '/').
      // og:description porte déjà la description par page.
      const SITE_NAME = "L'Éveil Mental" // doit rester synchronisé avec SEO.tsx
      const isHome = route === '/' || route === ''
      const ogTitleMatch = html.match(/property="og:title" content="([^"]*)"/)
      if (ogTitleMatch) {
        const pageTitle = isHome ? ogTitleMatch[1] : `${ogTitleMatch[1]} • ${SITE_NAME}`
        html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${pageTitle}</title>`)
      }
      const descMatch = html.match(/property="og:description" content="([^"]*)"/)
      if (descMatch) {
        html = html.replace(
          /<meta name="description" content="[^"]*"\s*\/?>/,
          () => `<meta name="description" content="${descMatch[1]}" />`,
        )
      }
      if (route !== '/' && route !== '') return html
      const preloads =
        '<link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/cormorant-garamond-italic.woff2">' +
        '<link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/outfit-variable.woff2">'
      return html.replace('</head>', preloads + '</head>')
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    dedupe: ['react', 'react-dom', 'react-helmet-async'],
  },
  ssr: {
    noExternal: ['react-helmet-async'],
  },
  build: {
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // Fonction (et non objet) : la forme objet `{ 'vendor-motion': ['framer-motion'] }`
        // laissait Rollup ranger `react/jsx-runtime` (importé par framer) dans
        // vendor-motion. Comme TOUT le JSX de l'app importe le jsx-runtime, le chunk
        // framer (117 KB) devenait une dépendance eager de CHAQUE page → preload inutile
        // qui bloquait l'hydratation/LCP.
        //
        // Règle : on ne force en chunks nommés QUE les fondations eager (React + son
        // écosystème, icônes). framer-motion / recharts / d3 ne sont PAS listés : ils
        // ne sont importés que par des pages lazy, donc Rollup les place tout seul dans
        // des chunks async (chargés à la demande), jamais en eager sur la home.
        // Ne jamais router un gros lib lazy dans un chunk nommé : si une fondation
        // partagée (jsx-runtime, react-is…) y atterrit, elle traîne tout le lib en eager.
        manualChunks: isSsrBuild ? undefined : (id) => {
          if (!id.includes('node_modules')) return
          if (/[\\/]react[\\/]/.test(id) || id.includes('react/jsx-runtime') ||
              /[\\/]react-dom[\\/]/.test(id) || /[\\/]scheduler[\\/]/.test(id) ||
              id.includes('react-router') || /[\\/]react-is[\\/]/.test(id) ||
              id.includes('react-helmet')) return 'vendor-react'
          if (id.includes('lucide-react')) return 'vendor-icons'
        }
      }
    },
    chunkSizeWarningLimit: 600
  },
  plugins: [
    ...(mode === 'analytics' ? [localAnalyticsPlugin()] : []),
    {
      name: 'big-five-legacy-analytics',
      transformIndexHtml(html) {
        const env = loadEnv(mode, process.cwd(), 'VITE_')
        // Un script tiers exécuté sur une autre page de cette origine peut lire le brouillon.
        return disablesLegacyAnalytics(env)
          ? stripLegacyAnalytics(html)
          : html
      },
      writeBundle({ dir }) {
        if (!dir || isSsrBuild || !disablesLegacyAnalytics(loadEnv(mode, process.cwd(), 'VITE_'))) return
        // Ce document de public/ échappe à transformIndexHtml. Le modifier avant le précache.
        const file = resolve(dir, 'stress-zero/index.html')
        if (!existsSync(file)) return
        const html = readFileSync(file, 'utf8')
        const updated = html.replace(/<!-- Google Analytics \(Deferred\) -->\s*<script>[\s\S]*?<\/script>\s*/, '')
        if (updated.includes('www.googletagmanager.com/gtag')) throw new Error('Tag Google encore présent dans Stress Zéro')
        if (updated !== html) writeFileSync(file, updated)
      },
    },
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      manifest: {
        name: "L'Éveil – Psychologie & Développement Personnel",
        short_name: "L'Éveil",
        description:
          "Articles, outils et ressources pour votre bien-être mental, basés sur la science.",
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#6366f1',
        background_color: '#fafaf9',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },

      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],

        navigateFallback: null,
        navigateFallbackDenylist: [
          /^\/og(?:$|[\/?])/,   // ← match /og, /og/ et /og?...
          /\/assets\//,
          /\/images\//,
          /\/icons?\//,
          /\/manifest\.json(?:\?.*)?$/,
          /\/robots\.txt(?:\?.*)?$/,
          /\/sitemap\.xml(?:\?.*)?$/,
          /\.[^/]+$/,
        ],

        // Le bloc d’enregistrement script-defer ne déclenche pas l’activation automatique.
        skipWaiting: disablesLegacyAnalytics(loadEnv(mode, process.cwd(), 'VITE_')),
        cleanupOutdatedCaches: true,
        clientsClaim: true,

        runtimeCaching: [
          // ⚠️ NE JAMAIS cacher /og : on veut laisser l’Edge Function répondre
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/og'),
            handler: 'NetworkOnly',
          },

          {
            urlPattern: /^https:\/\/images\.pexels\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'pexels-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-styles' },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              expiration: { maxEntries: 30, maxAgeSeconds: 365 * 24 * 60 * 60 },
            },
          },
          {
            urlPattern: ({ request, sameOrigin }) => sameOrigin && request.destination === 'image',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'same-origin-images' },
          },
        ],
      },

    }),   // <- fin VitePWA
  ],      // <- fin plugins
}))       // <- fin defineConfig
