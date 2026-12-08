import { BFAS_VERSION } from './bfas40'

type Milestone = 10 | 20 | 30
type Method = 'native' | 'copy' | 'shortcut' | 'file'
type Event =
  | { name: 'bigfive_view' | 'bigfive_start' | 'bigfive_resume' | 'bigfive_complete' | 'bigfive_link_copied' | 'bigfive_card_download' | 'bigfive_resource_click' }
  | { name: 'bigfive_progress'; milestone: Milestone }
  | { name: 'bigfive_share_click'; method: Method }

type Payload = { version: typeof BFAS_VERSION; milestone?: Milestone; method?: Method }
type Options = {
  enabled?: boolean
  hasConsent?: () => boolean
  send?: (name: Event['name'], payload: Payload) => void
}

export function createBfasAnalytics({ enabled = false, hasConsent, send }: Options = {}) {
  const reported = new Set<string>()
  let viewed = false

  return {
    newAttempt() { reported.clear() },
    emit(event: Event) {
      // Mark an action on arrival, including before consent, to prevent replay.
      if (event.name === 'bigfive_view') {
        if (viewed) return
        viewed = true
      }
      if (event.name === 'bigfive_progress' || event.name === 'bigfive_start' ||
          event.name === 'bigfive_resume' || event.name === 'bigfive_complete') {
        const key = event.name === 'bigfive_progress' ? String(event.milestone) : event.name
        if (reported.has(key)) return
        reported.add(key)
      }
      if (!enabled || !hasConsent?.() || !send) return

      const payload: Payload = { version: BFAS_VERSION }
      if (event.name === 'bigfive_progress') payload.milestone = event.milestone
      if (event.name === 'bigfive_share_click') payload.method = event.method
      send(event.name, payload)
    },
  }
}

export type BfasAnalytics = ReturnType<typeof createBfasAnalytics>
