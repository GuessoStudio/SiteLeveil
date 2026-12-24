import { useEffect, useState, useSyncExternalStore } from 'react'
import { analyticsEnabled, getReceipt, getServerReceipt, initializePreferences, subscribe } from '../lib/siteAnalytics/client'
import { saveConsent } from '../lib/siteAnalytics/content'
import './analytics-privacy.css'

/**
 * Barre courte des statistiques facultatives. Superposée au bas de l'écran, sauf sur
 * l'accueil du Big Five jusqu'à 380 px de large : `inline` la place alors dans la page,
 * sous les boutons, pour ne jamais couvrir « Commencer le test ». Pendant les questions,
 * `inline` la garde disponible sous le questionnaire à toutes les tailles (analytics-privacy.css).
 */
export default function ConsentBar({ inline = false }: { inline?: boolean }) {
  const receipt = useSyncExternalStore(subscribe, getReceipt, getServerReceipt)
  const [ready, setReady] = useState(false)
  useEffect(() => { initializePreferences(); setReady(true) }, [])
  if (!analyticsEnabled || !ready || receipt) return null

  return (
    <section className={inline ? 'privacy-bar privacy-bar-inline' : 'privacy-bar'} aria-label="Statistiques facultatives">
      <p><strong>Statistiques facultatives.</strong> Pouvons-nous compter l’usage du test Big Five et la publication qui vous a conduit ici ? Jamais vos réponses. Les pages lues peuvent aussi être comptées de façon anonyme.{' '}
        <button type="button" className="privacy-more" onClick={() => window.dispatchEvent(new Event('leveil:open-privacy'))}>Personnaliser ou m’opposer</button></p>
      <div className="privacy-actions">
        <button type="button" onClick={() => saveConsent({ audience: false, marketing: false })}>Refuser</button>
        <button type="button" onClick={() => saveConsent({ audience: true, marketing: true })}>Accepter</button>
      </div>
    </section>
  )
}
