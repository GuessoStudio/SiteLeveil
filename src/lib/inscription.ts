// Règles de saisie du formulaire du guide, partagées par le navigateur
// (src/components/GuideSignupForm.tsx) et la fonction serveur
// (netlify/functions/subscribe.ts) : une seule source, donc aucun écart entre
// ce que le formulaire accepte et ce que le serveur accepte.
//
// - L'adresse e-mail est obligatoire : invalide, la demande est refusée avec un
//   message explicite.
// - Le prénom est facultatif : il est normalisé (espaces, apostrophes, traits
//   d'union typographiques) ; s'il reste invalide, il est simplement ignoré et
//   l'inscription continue, sans prénom transmis à Brevo.
// - Seuls des lettres (tous alphabets, accents compris), apostrophes, points,
//   espaces et traits d'union sont admis dans un prénom : ni chiffres, ni liens,
//   ni balises. Aucune donnée saisie n'est journalisée.

export const EMAIL_MAX = 254
export const PRENOM_MAX = 50

const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,24}$/i
// Une lettre d'abord, puis lettres, marques diacritiques, apostrophe, point,
// espace ou trait d'union (après normalisation).
const PRENOM = /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u
// Apostrophes typographiques et assimilées (courbes, modificatives, accent grave et aigu, prime)
const APOSTROPHES = /[\u2019\u2018\u02BC\u02BB\u0060\u00B4\u2032]/g
// Traits d'union et tirets typographiques (insécable, numérique, demi-cadratin, cadratin, barre horizontale)
const TIRETS = /[\u2010\u2011\u2012\u2013\u2014\u2015]/g
// Caractères invisibles parfois collés avec une saisie : espace de largeur
// nulle, jointures, marque d'ordre des octets.
const INVISIBLES = /[\u200B-\u200D\u2060\uFEFF]/g
const BORDS = /^[\s\u200B-\u200D\u2060\uFEFF]+|[\s\u200B-\u200D\u2060\uFEFF]+$/g

/**
 * Adresse e-mail débarrassée des seuls espaces et caractères invisibles placés
 * au début ou à la fin. Rien d'autre n'est modifié (ni casse, ni accents, ni
 * apostrophes) : corriger une adresse en silence enverrait le guide à quelqu'un
 * d'autre. Un caractère invisible à l'intérieur rend l'adresse invalide.
 */
export function normaliserEmail(valeur: string): string {
  return valeur.replace(BORDS, '')
}

/** Vrai si l'adresse, déjà normalisée, est acceptable. */
export function emailValide(email: string): boolean {
  return email.length <= EMAIL_MAX && email.search(INVISIBLES) === -1 && EMAIL.test(email)
}

/** Prénom normalisé : apostrophes et tirets typographiques, espaces multiples. */
export function normaliserPrenom(valeur: string): string {
  return valeur
    .normalize('NFC')
    .replace(INVISIBLES, '')
    .replace(APOSTROPHES, "'")
    .replace(TIRETS, '-')
    .replace(/\s+/gu, ' ')
    .trim()
}

/**
 * Prénom à transmettre : la forme normalisée s'il est acceptable, sinon une
 * chaîne vide (prénom ignoré, inscription maintenue).
 */
export function prenomRetenu(valeur: string): string {
  const prenom = normaliserPrenom(valeur)
  return prenom.length <= PRENOM_MAX && PRENOM.test(prenom) ? prenom : ''
}

export const MESSAGE_EMAIL_INVALIDE =
  'Adresse e-mail invalide : vérifiez son orthographe (exemple : prenom@domaine.fr).'
export const MESSAGE_EMAIL_REFUSE =
  "Cette adresse e-mail n'a pas été acceptée : vérifiez son orthographe."
