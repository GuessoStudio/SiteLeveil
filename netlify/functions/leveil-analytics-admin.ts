import { handlePublished } from '../../server/analytics-gateway'

export default handlePublished

export const config = {
  path: [
    '/api/leveil-analytics/login', '/api/leveil-analytics/mfa', '/api/leveil-analytics/logout',
    '/api/leveil-analytics/report', '/api/leveil-analytics/export',
  ],
  method: ['GET', 'POST'],
  rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
