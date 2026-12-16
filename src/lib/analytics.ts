/**
 * Ancienne mesure des inscriptions newsletter dans GA4, neutralisée.
 *
 * GA4 a été retiré volontairement du site (décembre 2026, voir
 * docs/exploitation.md). `trackLead` garde sa signature pour ne pas modifier
 * les formulaires, mais n'envoie plus rien : il rappelle seulement `onDone`
 * pour que l'enchaînement (redirection après inscription) reste identique.
 */

type LeadSource = 'newsletter_section' | 'modal_lead_magnet'

export function trackLead(
  _source: LeadSource,
  _params: Record<string, unknown> = {},
  onDone?: () => void,
  _timeoutMs = 600,
): void {
  onDone?.()
}
