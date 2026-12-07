export const LEGACY_BFAS_DRAFT_KEY = 'leveil-bigfive:bfas40:v2'

// Ce brouillon existait dans la V2 de recette. Ne lire aucune ancienne réponse.
export function removeLegacyBfasDraft() {
  try {
    window.localStorage.removeItem(LEGACY_BFAS_DRAFT_KEY)
  } catch {
    // Une politique de stockage restrictive ne doit pas empêcher le chargement du site.
  }
}
