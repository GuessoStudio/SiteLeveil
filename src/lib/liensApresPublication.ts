const CLE = 'leveil:page-rechargee'

// Une page ouverte avant une publication garde les anciens noms de fichiers. Si l'un d'eux
// n'existe plus, le lien cliqué est ouvert normalement au lieu d'afficher une erreur.
// Sans clic récent, rien n'est rechargé : un test Big Five en cours n'est jamais perdu.
export function suivreLiensApresPublication(
  fenetre: Window = window,
  ouvrir: (url: string) => void = url => fenetre.location.assign(url),
) {
  let clic: { url: string; quand: number } | undefined

  fenetre.document.addEventListener('click', event => {
    const lien = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    clic = lien && lien.origin === fenetre.location.origin && !lien.target
      ? { url: lien.href, quand: Date.now() }
      : undefined
  }, true)

  fenetre.addEventListener('vite:preloadError', () => {
    if (!clic || Date.now() - clic.quand > 15_000) return
    const { url } = clic
    try {
      // Une seule tentative par adresse, pour ne jamais tourner en boucle.
      if (fenetre.sessionStorage.getItem(CLE) === url) return
      fenetre.sessionStorage.setItem(CLE, url)
    } catch {
      return
    }
    ouvrir(url)
  })
}
