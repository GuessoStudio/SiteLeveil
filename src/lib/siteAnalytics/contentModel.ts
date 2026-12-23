// Définitions de la mesure anonyme (V2), partagées par le navigateur et le serveur.
export const CONTENT_POLICY = 'content-1'
export const oppositionCookie = 'leveil_opposition'

// Outils : seule la vue est comptée, jamais le temps passé ni le défilement.
export const toolPaths: readonly string[] = [
  '/test-personnalite-big-five/', '/calculateur-sommeil/', '/habit-tracker/', '/neuro-journal/',
]
// Pages mesurées hors articles. Un nouvel article (/blog/…/) est mesuré d'office.
const pagePaths: readonly string[] = ['/', '/blog/', '/a-propos/', '/ressources/', '/contact/', '/methodologie/', ...toolPaths]
// Le guide envoyé par e-mail relève des conversions : son téléchargement n'est pas compté ici.
export const excludedDownload = 'le-deuxieme-regard-leveil-mental'

export type ContentEvent = { m: 'view' | 'scroll' | 'time' | 'download'; d?: string }

export function measuredPath(pathname: string): string | undefined {
  const path = pathname.endsWith('/') ? pathname : pathname + '/'
  return pagePaths.includes(path) || /^\/blog\/[a-z0-9]+(-[a-z0-9]+)*\/$/.test(path) ? path : undefined
}

export function timeBucket(ms: number): string {
  return ms < 10_000 ? 't0' : ms < 30_000 ? 't10' : ms < 60_000 ? 't30' : ms < 180_000 ? 't60' : ms < 600_000 ? 't180' : 't600'
}

export function scrollBucket(depth: number): string | undefined {
  return depth >= 0.98 ? '100' : depth >= 0.75 ? '75' : depth >= 0.5 ? '50' : depth >= 0.25 ? '25' : undefined
}

export function downloadName(href: string): string | undefined {
  const name = /^\/(?:Downloads|resources)\/([A-Za-z0-9-]+)\.pdf$/.exec(href)?.[1].toLowerCase()
  return name === excludedDownload ? undefined : name
}
