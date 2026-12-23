import { handlePublished } from '../../server/analytics-gateway'

export default handlePublished

export const config = {
  path: [
    '/api/leveil-analytics/consent', '/api/leveil-analytics/collect',
    '/api/leveil-analytics/content', '/api/leveil-analytics/opposition',
  ],
  method: 'POST',
  rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
