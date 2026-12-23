import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Shield } from 'lucide-react'
import {
  getReceipt, getServerReceipt, initializePreferences, markNavigation, savePreferences, sendAction, subscribe,
} from '../lib/siteAnalytics/client'
import { pageForPath, type Consent } from '../lib/siteAnalytics/model'
import './analytics-privacy.css'

const openEvent = 'leveil:open-privacy'

export default function SiteAnalytics() {
  const { pathname, key } = useLocation()
  const receipt = useSyncExternalStore(subscribe, getReceipt, getServerReceipt)
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [choices, setChoices] = useState<Consent>({ audience: false, marketing: false })
  const panel = useRef<HTMLElement>(null)
  const currentView = useRef<string>()
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    initializePreferences()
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
    if (page) sendAction(page, 'view')
  }, [pathname, key])

  useEffect(() => {
    if (open) panel.current?.focus()
  }, [open])

  if (!ready) return null
  const initial = !receipt && !!pageForPath(pathname)
  if (!initial && !open) return null

  function close() {
    setOpen(false)
    opener.current?.focus()
  }

  function apply(value: Consent) {
    savePreferences(value)
    close()
  }

  return (
    <section className="privacy-panel" ref={panel} tabIndex={-1} aria-labelledby="analytics-privacy-title"
      onKeyDown={event => { if (event.key === 'Escape' && open) close() }}>
      <div className="privacy-heading">
        <span className="privacy-icon"><Shield size={20} aria-hidden="true" /></span>
        <div>
          <h2 id="analytics-privacy-title">Votre confidentialité</h2>
          <p>Choisissez les statistiques auxquelles vous souhaitez contribuer. Le site et les questionnaires restent accessibles sans accord.</p>
        </div>
      </div>
      <fieldset className="privacy-choices">
        <legend className="sr-only">Finalités des statistiques facultatives</legend>
        <label><input type="checkbox" checked={choices.audience}
          onChange={event => setChoices({ ...choices, audience: event.currentTarget.checked })} />
          <span><strong>Audience du site</strong><small>Mesurer les pages consultées, l’usage des questionnaires et l’affichage et l’envoi du formulaire du guide.</small></span>
        </label>
        <label><input type="checkbox" checked={choices.marketing}
          onChange={event => setChoices({ ...choices, marketing: event.currentTarget.checked })} />
          <span><strong>Mesure des campagnes</strong><small>Relier les actions à une source ou une campagne pendant 30 minutes, sans rechargement.</small></span>
        </label>
      </fieldset>
      <div className="privacy-actions">
        <button type="button" onClick={() => apply({ audience: false, marketing: false })}>Tout refuser</button>
        <button type="button" onClick={() => apply({ audience: true, marketing: true })}>Tout accepter</button>
        <button type="button" className="privacy-save" onClick={() => apply(choices)}>Enregistrer mes choix</button>
      </div>
      <Link to="/legal/#privacy" className="privacy-notice" onClick={() => setOpen(false)}>Politique de confidentialité</Link>
    </section>
  )
}
