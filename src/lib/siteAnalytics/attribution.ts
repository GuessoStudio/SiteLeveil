import { campaignAllows, campaignForCode, contentAllowed, hasKey, sources, type Attribution, type Source } from './model'

const referralHosts: ReadonlyArray<readonly [Source, readonly string[]]> = [
  ['instagram', ['instagram.com']],
  ['facebook', ['facebook.com', 'fb.com']],
  ['tiktok', ['tiktok.com']],
  ['youtube', ['youtube.com', 'youtu.be']],
  ['google', ['google.com', 'google.fr']],
]

export function readAttribution(query: string, referrer: string): Attribution {
  const params = new URLSearchParams(query)
  const sourceCode = params.get('utm_source')
  const campaignCode = params.get('utm_campaign')
  const content = params.get('utm_content')
  let source: Source = 'unknown'
  if (hasKey(sources, sourceCode) && sourceCode !== 'unknown') {
    source = sourceCode
  } else {
    try {
      const host = new URL(referrer).hostname
      source = referralHosts.find(([, hosts]) =>
        hosts.some(domain => host === domain || host.endsWith('.' + domain)),
      )?.[0] ?? 'unknown'
    } catch { /* Accès direct ou provenance indisponible. */ }
  }

  const campaign = campaignForCode(campaignCode)
  if (!campaign || source === 'unknown' || !campaignAllows(campaign, source)) return { source }
  return contentAllowed(campaign, source, content) ? { source, campaign, content } : { source, campaign }
}
