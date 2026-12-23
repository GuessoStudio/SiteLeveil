import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Shield } from 'lucide-react'
import {
  arrivedFromCampaign, getReceipt, getServerReceipt, initializePreferences, markNavigation, savePreferences, sendAction, subscribe,
} from '../lib/siteAnalytics/client'
import { readOpposition, readServerOpposition, saveOpposition, startView, subscribeOpposition } from '../lib/siteAnalytics/content'
import { pageForPath, type Consent } from '../lib/siteAnalytics/model'
import './analytics-privacy.css'

const openEvent = 'leveil:open-privacy'

export default function SiteAnalytics() {
  const { pathname, key } = useLocation()
  const receipt = useSyncExternalStore(subscribe, getReceipt, getServerReceipt)
  const opposition = useSyncExternalStore(subscribeOpposition, readOpposition, readServerOpposition)
  const [ready, setReady] = useState(false)
  const [campaign, setCampaign] = useState(false)
  const [open, setOpen] = useState(false)
  const [choices, setChoices] = useState<Consent>({ audience: false, marketing: false })
  const panel = useRef<HTMLElement>(null)
  const currentView = useRef<string>()
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    initializePreferences()
    setCampaign(arrivedFromCampaign())
    setReady(true)
    function show() {
      const current = getReceipt()
      setChoices({ audience: current?.audience ?? false, marketing: current?.marketing ?? false })
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setOpen(true)
    }
    window.addEventListener(openEvent, show)
    return () => window.removeEventListener(openEvent, show)
  }, [])

  useEffect(() => {
    markNavigation(pathname)
    const page = pageForPath(pathname)
    // Une navigation d'ancre ne représente pas une nouvelle page.
    if (currentView.current === pathname) return
    currentView.current = pathname
    startView(pathname)
    if (page) sendAction(page, 'view')
  }, [pathname, key])

  useEffect(() => {
    if (open) panel.current?.focus()
  }, [open])

  if (!ready) return null
  // Le bandeau ne s'affiche de lui-même que là où un accord est utile : sur le test
  // Big Five, ou à l'arrivée depuis une publication. Sinon : lien du pied de page.
  const page = pageForPath(pathname)
  const initial = !receipt && !!page && (page === 'bfas40' || campaign)
  if (!initial && !open) return null

  function close() {
    setOpen(false)
    opener.current?.focus()
  }

  function apply(value: Consent) {
    // Fige l'état de la mesure anonyme : refuser ces statistiques-ci ne vaut pas opposition à celle-là.
    if (opposition !== 'browser') saveOpposition(opposition === 'chosen')
    savePreferences(value)
    close()
  }

  // Barre courte à l'arrivée. Masquée pendant les questions du Big Five (analytics-privacy.css) :
  // sans réponse du visiteur, aucune statistique facultative n'est envoyée.
  if (!open) return (
    <section className="privacy-bar" aria-label="Statistiques facultatives">
      <p><strong>Statistiques facultatives.</strong> Pouvons-nous compter l’usage du test Big Five et la publication qui vous a conduit ici ? Jamais vos réponses. Une mesure anonyme des pages existe aussi.{' '}
        <button type="button" className="privacy-more" onClick={() => window.dispatchEvent(new Event(openEvent))}>Personnaliser ou m’opposer</button></p>
      <div className="privacy-actions">
        <button type="button" onClick={() => apply({ audience: false, marketing: false })}>Refuser</button>
        <button type="button" onClick={() => apply({ audience: true, marketing: true })}>Accepter</button>
      </div>
    </section>
  )

  return (
    <section className="privacy-panel" ref={panel} tabIndex={-1} aria-labelledby="analytics-privacy-title"
      onKeyDown={event => { if (event.key === 'Escape') close() }}>
      <div className="privacy-heading">
        <span className="privacy-icon"><Shield size={20} aria-hidden="true" /></span>
        <div>
          <h2 id="analytics-privacy-title">Votre confidentialité</h2>
          <p>Le site et les questionnaires fonctionnent quels que soient vos choix.</p>
        </div>
      </div>
      <h3 className="privacy-title">Avec votre accord seulement</h3>
      <fieldset className="privacy-choices">
        <legend className="sr-only">Statistiques soumises à votre accord</legend>
        <label><input type="checkbox" checked={choices.audience}
          onChange={event => setChoices({ ...choices, audience: event.currentTarget.checked })} />
          <span><strong>Usage du test Big Five</strong><small>Débuts, fins, partages et visites de cinq pages. Jamais vos réponses ni vos résultats.</small></span>
        </label>
        <label><input type="checkbox" checked={choices.marketing}
          onChange={event => setChoices({ ...choices, marketing: event.currentTarget.checked })} />
          <span><strong>Mesure des campagnes</strong><small>Quelle publication vous a conduit ici, pendant 30 minutes.</small></span>
        </label>
      </fieldset>
      <div className="privacy-actions">
        <button type="button" onClick={() => apply({ audience: false, marketing: false })}>Refuser les deux</button>
        <button type="button" onClick={() => apply({ audience: true, marketing: true })}>Accepter les deux</button>
        <button type="button" className="privacy-save" onClick={() => apply(choices)}>Enregistrer mes choix</button>
      </div>
      <div className="privacy-anonymous">
        <h3 className="privacy-title">Mesure d’audience anonyme</h3>
        <p>Compte, par mois, les pages lues, le défilement, le temps de lecture et les fiches téléchargées.</p>
        <p role="status">{opposition === 'none'
          ? 'Active, sans cookie de suivi ni identifiant. Elle ne demande pas d’accord, mais vous pouvez vous y opposer.'
          : opposition === 'chosen' ? 'Vous vous y êtes opposé : rien n’est compté.'
            : 'Inactive : votre navigateur demande à ne pas être suivi ou bloque le stockage.'}</p>
        {opposition !== 'browser' && (
          <button type="button" onClick={() => saveOpposition(opposition === 'none')}>
            {opposition === 'none' ? 'M’opposer' : 'Ne plus m’opposer'}
          </button>
        )}
      </div>
      <Link to="/legal/#privacy" className="privacy-notice" onClick={() => setOpen(false)}>Politique de confidentialité</Link>
    </section>
  )
}
