// Corrige à la source l'encodage du flux HTML produit par React 18 pendant le build.
//
// renderToPipeableStream écrit dans des blocs de 2 048 octets. Quand un caractère
// de 2 à 4 octets (é, ’, emoji) ne tient plus à la fin d'un bloc, React envoie le bloc
// entier : les 1 à 3 octets restés libres partent comme des octets nuls. L'analyseur
// HTML (jsdom) les change ensuite en « � » dans les attributs et les scripts, donc dans
// les descriptions et le JSON-LD. Corrigé dans React 19 (facebook/react, PR 26228),
// pas dans React 18.3.1 : ce fichier pourra disparaître avec le passage à React 19.
//
// Seul ce remplissage est retiré, avant tout décodage. Aucun « � » n'est effacé :
// c'est scripts/verifier-encodage.mjs qui bloque le build s'il en reste.
import { StringDecoder } from 'node:string_decoder'

export const TAILLE_BLOC = 2048
const REMPLISSAGE_MAX = 3

/** Retire les octets nuls de remplissage à la fin d'un bloc React complet. */
export function retirerRemplissage(bloc) {
  if (typeof bloc === 'string' || bloc.byteLength !== TAILLE_BLOC) return bloc
  let fin = TAILLE_BLOC
  while (fin > TAILLE_BLOC - REMPLISSAGE_MAX && bloc[fin - 1] === 0) fin--
  return fin === TAILLE_BLOC ? bloc : bloc.subarray(0, fin)
}

/**
 * Adapte le flux de destination : remplissage retiré, puis décodage UTF-8 continu,
 * qui garde en attente un caractère réparti entre deux blocs.
 */
export function fluxUtf8(destination, surCorrection = () => {}) {
  const decodeur = new StringDecoder('utf8')
  const ecrire = destination.write.bind(destination)
  const terminer = destination.end.bind(destination)
  destination.write = (bloc) => {
    const propre = retirerRemplissage(bloc)
    if (propre !== bloc) surCorrection(bloc.byteLength - propre.byteLength)
    const texte = typeof propre === 'string' ? propre : decodeur.write(Buffer.from(propre))
    return texte ? ecrire(texte) : true
  }
  destination.end = () => {
    if (decodeur.end()) {
      destination.destroy(new Error('Flux React interrompu au milieu d’un caractère UTF-8.'))
      return destination
    }
    return terminer()
  }
  return destination
}

/** Fait passer tous les rendus de react-dom/server par fluxUtf8. */
export function corrigerServeurReact(serveur, surCorrection) {
  const rendre = serveur.renderToPipeableStream
  serveur.renderToPipeableStream = (...args) => {
    const rendu = rendre(...args)
    return {
      ...rendu,
      pipe(destination) {
        rendu.pipe(fluxUtf8(destination, surCorrection))
        return destination
      },
    }
  }
}
