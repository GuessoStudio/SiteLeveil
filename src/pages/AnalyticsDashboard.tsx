import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Download, EyeOff, Lock, LogOut, RefreshCw, UserCheck } from 'lucide-react'
import ConsentedSpace, { ConsentedFilters } from '../components/analytics-dashboard/ConsentedSpace'
import ContentSpace, { monthName } from '../components/analytics-dashboard/ContentSpace'
import { analyticsLocal } from '../lib/siteAnalytics/client'
import { finishedMonths, type ContentReport } from '../lib/siteAnalytics/contentReport'
import { API, dayKey, type Filters, type Report } from '../lib/siteAnalytics/model'
import './analytics-dashboard.css'

// Deux mesures distinctes, deux espaces : jamais sur le même écran, jamais additionnées.
type Space = 'content' | 'consent'
type Loaded = { url: string } & ({ space: 'content'; report: ContentReport } | { space: 'consent'; report: Report })
const defaults: Filters = { days: 'today', grain: 'week', stream: 'audience' }
const refreshInterval = 5 * 60 * 1000
const refreshTime = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short', timeZone: 'Europe/Paris' })

export default function AnalyticsDashboard() {
  const [filters, setFilters] = useState<Filters>(defaults)
  const [space, setSpace] = useState<Space>(() => finishedMonths(dayKey(new Date())).length ? 'content' : 'consent')
  const [month, setMonth] = useState<string>()
  const [loaded, setLoaded] = useState<Loaded>()
  const [auth, setAuth] = useState<'loading' | 'guest' | 'member'>('loading')
  const [refresh, setRefresh] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [mfa, setMfa] = useState(false)
  const [updatedAt, setUpdatedAt] = useState<Date>()
  const [refreshing, setRefreshing] = useState(false)
  const reportRequest = useRef<AbortController>()
  const lastRequestAt = useRef(0)
  const query = new URLSearchParams(Object.entries(filters)
    .filter(([, value]) => value !== undefined).map(([name, value]) => [name, String(value)])).toString()
  const url = space === 'consent' ? '/report?' + query : '/content-report' + (month ? '?month=' + month : '')

  useEffect(() => {
    const controller = new AbortController()
    reportRequest.current = controller
    lastRequestAt.current = Date.now()
    setRefreshing(true)
    setError('')
    fetch(API + url, {
      signal: controller.signal, referrerPolicy: 'no-referrer', cache: 'no-store',
    }).then(async response => {
      if (controller.signal.aborted) return
      if (response.status === 401) {
        setLoaded(undefined)
        setUpdatedAt(undefined)
        setAuth('guest')
        return
      }
      if (response.status === 429) {
        setError('Trop de demandes en une minute. Attendez un instant, puis réessayez.')
        return
      }
      if (!response.ok) throw new Error()
      const report = await response.json()
      if (controller.signal.aborted) return
      setLoaded({ url, space, report } as Loaded)
      setUpdatedAt(new Date())
      setAuth('member')
    }).catch(() => {
      if (!controller.signal.aborted) setError('Le rapport est momentanément indisponible.')
    }).finally(() => {
      if (reportRequest.current === controller) {
        reportRequest.current = undefined
        if (!controller.signal.aborted) setRefreshing(false)
      }
    })
    return () => controller.abort()
  }, [url, space, refresh])

  useEffect(() => {
    // La mesure anonyme ne porte que sur des périodes terminées : inutile de la relire.
    if (auth !== 'member' || busy || refreshing || space !== 'consent') return
    let timer: number
    const schedule = () => {
      window.clearTimeout(timer)
      if (document.visibilityState !== 'visible') return
      const remaining = refreshInterval - (Date.now() - lastRequestAt.current)
      timer = window.setTimeout(() => {
        if (document.visibilityState === 'visible' && !reportRequest.current) {
          setRefresh(value => value + 1)
        }
      }, Math.max(remaining, 0))
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [auth, busy, refreshing, space])

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const endpoint = mfa ? '/mfa' : '/login'
    const body = analyticsLocal ? { secret: fields.get('secret') }
      : mfa ? { code: fields.get('code') } : { email: fields.get('email'), password: fields.get('secret') }
    setBusy(true)
    setError('')
    try {
      const response = await fetch(API + endpoint, {
        method: 'POST', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      if (response.status === 429) setError('Nombre de tentatives atteint. Réessayez dans quelques minutes.')
      else if (response.status === 503) setError('Le service est momentanément indisponible.')
      else if (!response.ok) setError(analyticsLocal ? 'Clé non reconnue.' : mfa ? 'Code refusé. Au besoin, reconnectez-vous.' : 'Connexion refusée.')
      else {
        form.reset()
        if (!analyticsLocal && !mfa) setMfa(true)
        else { setMfa(false); setRefresh(value => value + 1) }
      }
    } catch { setError('Le service est momentanément indisponible.') }
    finally { setBusy(false) }
  }

  async function logout() {
    setBusy(true)
    try {
      const response = await fetch(API + '/logout', { method: 'POST', referrerPolicy: 'no-referrer' })
      if (!response.ok && response.status !== 401) throw new Error()
      reportRequest.current?.abort()
      setRefreshing(false)
      setLoaded(undefined)
      setUpdatedAt(undefined)
      setAuth('guest')
      setError('')
    } catch { setError('La déconnexion n’a pas abouti. Réessayez.') }
    finally { setBusy(false) }
  }

  if (auth !== 'member' || !loaded) return (
    <div className="analytics-workspace analytics-login">
      <div className="analytics-card">
        <span className="analytics-heading-icon"><Lock size={22} aria-hidden="true" /></span>
        <h1>L’Éveil Analytics</h1>
        {auth === 'guest' ? <>
          <p className="analytics-muted">{analyticsLocal ? 'Accès privé au tableau de bord de simulation.' : 'Accès réservé à l’administration.'}</p>
          {!analyticsLocal && <p className="analytics-muted"><a href="/legal/#privacy" className="underline">Confidentialité et journaux de connexion</a></p>}
          <form onSubmit={login} key={mfa ? 'mfa' : 'login'}>
            {mfa ? <>
              <label htmlFor="analytics-code">Code de l’application d’authentification</label>
              <input id="analytics-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
            </> : <>
              {!analyticsLocal && <>
                <label htmlFor="analytics-email">Adresse e-mail</label>
                <input id="analytics-email" name="email" type="email" autoComplete="username" required />
              </>}
              <label htmlFor="analytics-secret">{analyticsLocal ? 'Clé de la session locale' : 'Mot de passe'}</label>
              <input id="analytics-secret" name="secret" type="password" autoComplete="current-password" required />
            </>}
            <button type="submit" className="analytics-primary" disabled={busy}>{mfa ? 'Vérifier le code' : 'Se connecter'} <ArrowUpRight size={17} aria-hidden="true" /></button>
            {mfa && <button type="button" className="analytics-secondary" disabled={busy} onClick={() => { setMfa(false); setError('') }}>Revenir à la connexion</button>}
          </form>
        </> : !error && <p role="status">Vérification de la session…</p>}
        {error && <p role="alert" className="analytics-error">{error}</p>}
        {error && auth !== 'guest' && <button type="button" className="analytics-secondary" disabled={refreshing}
          onClick={() => setRefresh(value => value + 1)}><RefreshCw size={17} aria-hidden="true" /> Réessayer</button>}
      </div>
    </div>
  )

  const stale = loaded.url !== url
  const shown = loaded.space === space
  const contentMonth = loaded.space === 'content' ? loaded.report.current?.month : undefined
  const exported = space === 'consent' ? '/export?' + query : contentMonth ? '/content-export?month=' + contentMonth
    : loaded.space === 'content' && loaded.report.weeks.length > 0 && '/content-export'
  const synthetic = loaded.report.synthetic
  return (
    <div className="analytics-workspace" data-space={space}>
      <div className="analytics-container">
        <header className="analytics-header">
          <div><h1>L’Éveil Analytics</h1>
            {synthetic && <p className="analytics-synthetic">Données fictives, pour simulation</p>}</div>
          <div className="analytics-header-actions">
            {space === 'consent' && <button type="button" className="analytics-secondary" disabled={busy || refreshing}
              onClick={() => setRefresh(value => value + 1)}><RefreshCw size={17} aria-hidden="true" /> Actualiser</button>}
            {stale || !exported ? <span className="analytics-secondary" aria-disabled="true"><Download size={17} aria-hidden="true" /> Exporter le CSV</span>
              : <a className="analytics-secondary" href={API + exported} referrerPolicy="no-referrer"><Download size={17} aria-hidden="true" /> Exporter le CSV</a>}
            <button type="button" className="analytics-secondary" onClick={logout} disabled={busy}><LogOut size={17} aria-hidden="true" /> Déconnexion</button>
          </div>
        </header>
        <nav className="analytics-spaces" aria-label="Mesure affichée">
          <button type="button" aria-pressed={space === 'content'} onClick={() => setSpace('content')}>
            <EyeOff size={22} aria-hidden="true" />
            <span><b>Contenus <small>V2 · mesure anonyme</small></b>Toutes les pages, depuis le 24 décembre 2026</span>
          </button>
          <button type="button" aria-pressed={space === 'consent'} onClick={() => setSpace('consent')}>
            <UserCheck size={22} aria-hidden="true" />
            <span><b>Big Five et campagnes <small>V1 · avec accord</small></b>5 pages, depuis le 9 décembre 2026</span>
          </button>
        </nav>
        <p className="analytics-footnote">Une même visite peut figurer dans les deux mesures. Leurs chiffres ne s’additionnent jamais.</p>
        {space === 'consent' ? <ConsentedFilters filters={filters} setFilters={setFilters} />
          : loaded.space === 'content' && loaded.report.months.length > 0 && <div className="analytics-filters">
            <label>Mois terminé<select value={month ?? contentMonth} onChange={event => setMonth(event.target.value)}>
              {[...loaded.report.months].reverse().map(entry => <option key={entry.month} value={entry.month}>{monthName(entry.month)}{entry.partial ? ' (partiel)' : ''}</option>)}
            </select></label>
          </div>}
        <p className="analytics-footnote" role="status">{refreshing || stale ? 'Actualisation du rapport…' : space === 'consent' && updatedAt &&
          `${loaded.space === 'consent' && loaded.report.collecting ? 'Collecte activée' : 'Collecte arrêtée'}. Rapport actualisé à ${refreshTime.format(updatedAt)} (Paris).`}</p>
        {error && <p role="alert" className="analytics-error">{error}</p>}
        {shown && <div className="analytics-report" aria-busy={stale} data-stale={stale || undefined}>
          {loaded.space === 'content' ? <ContentSpace report={loaded.report} /> : <ConsentedSpace report={loaded.report} filters={filters} />}
        </div>}
      </div>
    </div>
  )
}
