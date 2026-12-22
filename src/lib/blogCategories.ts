export const allCategories = 'Tous'
export const blogCategories = [allCategories, 'Psychologie', 'Neurosciences', 'Développement Personnel', 'Relations Humaines']

const slug = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[\s_-]+/g, '-')

/**
 * Catégorie désignée par `?category=…`, quelle que soit l'écriture : les boutons du blog
 * utilisent le nom exact, les fils d'Ariane une forme simplifiée (« relations-humaines »).
 * Une valeur inconnue affiche tous les articles.
 */
export function categoryFromParam(param: string | null): string {
  return blogCategories.find(category => slug(category) === slug(param ?? '')) ?? allCategories
}
