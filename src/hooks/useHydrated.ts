import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * false pendant le pré-rendu et l'hydratation, true ensuite (et dès le premier rendu
 * lors d'une navigation interne).
 *
 * À utiliser pour tout rendu qui dépend d'une donnée inconnue du HTML pré-rendu
 * (ancre, paramètres d'URL) : le premier rendu doit être identique au HTML servi,
 * sinon React abandonne l'hydratation (erreurs 418 et 423).
 */
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false)
