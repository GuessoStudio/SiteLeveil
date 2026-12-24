import { handlePublished } from '../../server/analytics-gateway'

export default handlePublished

export const config = {
  path: [
    '/api/leveil-analytics/login', '/api/leveil-analytics/mfa', '/api/leveil-analytics/logout',
    '/api/leveil-analytics/report', '/api/leveil-analytics/export',
    '/api/leveil-analytics/content-report', '/api/leveil-analytics/content-export',
  ],
  method: ['GET', 'POST'],
  // Règle volontairement différente de celle de la collecte (12) : avec deux règles identiques,
  // les visites de l'administrateur épuisaient aussi son accès au tableau de bord.
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
