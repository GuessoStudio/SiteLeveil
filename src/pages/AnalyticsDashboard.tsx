import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Activity, ArrowUpRight, BarChart3, Download, Eye, FileDown, Flag, Gauge, Link2, Lock, LogOut, Mail, PlayCircle, RefreshCw, Share2, Target } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { actions, API, campaigns, pages, sources, type Action, type Campaign, type Filters, type Report, type ReportRow } from '../lib/siteAnalytics/model'
import { analyticsLocal } from '../lib/siteAnalytics/client'
import './analytics-dashboard.css'

const number = new Intl.NumberFormat('fr-FR')
const percentage = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 })
const defaults: Filters = { days: 'today', grain: 'week', stream: 'audience' }
const refreshInterval = 5 * 60 * 1000
const refreshTime = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short', timeZone: 'Europe/Paris' })

function formatDate(value: string) {
  const date = new Date((value.length === 7 ? value + '-01' : value) + 'T12:00:00Z')
  return new Intl.DateTimeFormat('fr-FR', { day: value.length === 7 ? undefined : 'numeric', month: 'short', timeZone: 'Europe/Paris' }).format(date)
}

function Metric({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return <article className="analytics-metric">
    <i aria-hidden="true">{icon}</i><span>{label}</span><strong>{value}</strong>
  </article>
}

function Table({ title, rows, columns, label }: { title: string; rows: ReportRow[]; columns: Action[]; label: string }) {
  return (
    <section className="analytics-card">
      <h2>{title}</h2>
      {rows.length ? <div className="analytics-table-scroll" tabIndex={0} role="region" aria-label={title}>
        <table><thead><tr><th scope="col">{label}</th>
          {columns.map(column => <th key={column} scope="col">{actions[column]}</th>)}
        </tr></thead><tbody>
          {rows.map(row => <tr key={row.key}><th scope="row">{row.label}</th>
            {columns.map(column => <td key={column}>{row.counts[column] ? number.format(row.counts[column]) : '—'}</td>)}
          </tr>)}
        </tbody></table>
      </div> : <p className="analytics-muted">Aucun volume publiable sur cette sélection.</p>}
    </section>
  )
}

export default function AnalyticsDashboard() {
  const [filters, setFilters] = useState<Filters>(defaults)
  const [report, setReport] = useState<Report>()
  const [auth, setAuth] = useState<'loading' | 'guest' | 'member'>('loading')
  const [refresh, setRefresh] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [mfa, setMfa] = useState(false)
  const [trend, setTrend] = useState<'view' | 'test'>('view')
  const [loadedQuery, setLoadedQuery] = useState('')
  const [updatedAt, setUpdatedAt] = useState<Date>()
  const [refreshing, setRefreshing] = useState(false)
  const reportRequest = useRef<AbortController>()
  const lastRequestAt = useRef(0)
  const query = new URLSearchParams(Object.entries(filters)
    .filter(([, value]) => value !== undefined).map(([name, value]) => [name, String(value)])).toString()

  useEffect(() => {
    const controller = new AbortController()
    reportRequest.current = controller
    lastRequestAt.current = Date.now()
    setRefreshing(true)
    setError('')
    fetch(API + '/report?' + query, {
      signal: controller.signal, referrerPolicy: 'no-referrer', cache: 'no-store',
    }).then(async response => {
      if (controller.signal.aborted) return
      if (response.status === 401) {
        setReport(undefined)
        setUpdatedAt(undefined)
        setAuth('guest')
        return
      }
      if (!response.ok) throw new Error()
      const next = await response.json() as Report
      if (controller.signal.aborted) return
      setReport(next)
      setLoadedQuery(query)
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
  }, [query, refresh])

  useEffect(() => {
    if (auth !== 'member' || busy || refreshing) return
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
  }, [auth, busy, refreshing])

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
      setReport(undefined)
      setUpdatedAt(undefined)
      setAuth('guest')
      setError('')
    } catch { setError('La déconnexion n’a pas abouti. Réessayez.') }
    finally { setBusy(false) }
  }

  if (auth !== 'member' || !report) return (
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
      </div>
    </div>
  )

  const marketing = filters.stream === 'marketing'
  const stale = loadedQuery !== query
  const completion = report.completion.starts ? percentage.format(report.completion.finishes / report.completion.starts) : '—'
  const coverage = report.coverage.total ? percentage.format(report.coverage.known / report.coverage.total) : '—'
  const counts = (action: Action) => report.totalsExact || report.totals[action] ? number.format(report.totals[action]) : '—'
  const activeContents = filters.campaign ? Object.keys(campaigns[filters.campaign].contents) : []
  const reportTitle = trend === 'view' ? 'Évolution des vues' : 'Évolution des débuts et fins'
  return (
    <div className="analytics-workspace">
      <div className="analytics-container">
        <header className="analytics-header">
          <div className="analytics-title">
            <span className="analytics-heading-icon"><Activity size={25} aria-hidden="true" /></span>
            <div><h1>L’Éveil Analytics</h1><p>{report.synthetic ? 'Données fictives · ' : ''}{report.collecting ? 'Collecte activée' : 'Collecte arrêtée'}</p></div>
          </div>
          <div className="analytics-header-actions">
            <button type="button" className="analytics-secondary" disabled={busy || refreshing}
              onClick={() => setRefresh(value => value + 1)}><RefreshCw size={17} aria-hidden="true" /> Actualiser</button>
            {stale ? <span className="analytics-secondary" aria-disabled="true"><Download size={17} /> Exporter le CSV</span>
              : <a className="analytics-secondary" href={API + '/export?' + query} referrerPolicy="no-referrer"><Download size={17} aria-hidden="true" /> Exporter le CSV</a>}
            <button type="button" className="analytics-secondary" onClick={logout} disabled={busy}><LogOut size={17} aria-hidden="true" /> Déconnexion</button>
          </div>
        </header>
        <nav className="analytics-views" aria-label="Périmètre du rapport">
          <button type="button" aria-pressed={!marketing} onClick={() => setFilters({ ...filters, stream: 'audience', source: undefined, campaign: undefined, content: undefined })}><BarChart3 size={17} aria-hidden="true" /> Audience du site</button>
          <button type="button" aria-pressed={marketing} onClick={() => setFilters({ ...filters, stream: 'marketing' })}><Target size={17} aria-hidden="true" /> Acquisition et campagnes</button>
        </nav>
        <div className="analytics-filters">
          <label>Période<select value={filters.days} onChange={event => {
            const value = event.target.value
            setFilters({ ...filters, days: (value === 'today' || value === 'week' ? value : Number(value)) as Filters['days'] })
          }}>
            <option value="today">Aujourd’hui</option><option value="week">Semaine en cours</option>
            <option value="7">7 derniers jours clos</option><option value="28">28 derniers jours clos</option><option value="90">90 derniers jours clos</option>
          </select></label>
          <label>Regroupement<select value={filters.grain} onChange={event => setFilters({ ...filters, grain: event.target.value as Filters['grain'] })}>
            <option value="day">{analyticsLocal ? 'Par jour' : 'Par jour (détails regroupés)'}</option>
            <option value="week">Par semaine</option><option value="month">Par mois</option>
          </select></label>
          <label>Page<select value={filters.page ?? ''} onChange={event => setFilters({ ...filters, page: (event.target.value || undefined) as Filters['page'] })}>
            <option value="">Toutes les pages</option>
            {Object.entries(pages).map(([key, page]) => <option value={key} key={key}>{page.label}</option>)}
          </select></label>
          <label>Questionnaire<select value={filters.test ?? ''} onChange={event => setFilters({ ...filters, test: event.target.value ? 'bfas40' : undefined })}>
            <option value="">Tous les tests</option><option value="bfas40">Big Five · BFAS-40</option>
          </select></label>
          {marketing && <>
            <label>Source<select value={filters.source ?? ''} onChange={event => setFilters({ ...filters, source: (event.target.value || undefined) as Filters['source'] })}>
              <option value="">Toutes les sources</option>{Object.entries(sources).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
            </select></label>
            <label>Campagne<select value={filters.campaign ?? ''} onChange={event => setFilters({ ...filters, campaign: (event.target.value || undefined) as Campaign | undefined, content: undefined })}>
              <option value="">Toutes les campagnes</option>{Object.entries(campaigns).map(([key, campaign]) => <option key={key} value={key}>{campaign.label}</option>)}
            </select></label>
            <label>Contenu<select disabled={!filters.campaign} value={filters.content ?? ''} onChange={event => setFilters({ ...filters, content: event.target.value || undefined })}>
              <option value="">Tous les contenus</option>{activeContents.map(key => <option key={key} value={key}>{key}</option>)}
            </select></label>
          </>}
        </div>
        {!stale && <p className="analytics-footnote" role="status">{refreshing ? 'Actualisation du rapport…' :
          updatedAt && `Rapport actualisé à ${refreshTime.format(updatedAt)} (Paris).`}</p>}
        {error && <p role="alert" className="analytics-error">{error}</p>}
        {stale ? <p role="status" className="analytics-card">Actualisation du rapport…</p> : <>
          <p className="analytics-footnote">{report.totalsExact ? 'Totaux globaux exacts pour le périmètre sélectionné.' :
            'Volumes filtrés publiables pour la sélection.'}</p>
          <section aria-label="Indicateurs" className="analytics-metrics">
            <Metric label="Vues" icon={<BarChart3 size={18} />} value={counts('view')} />
            <Metric label="Tests commencés" icon={<PlayCircle size={18} />} value={counts('start')} />
            <Metric label="Tests terminés" icon={<Flag size={18} />} value={counts('finish')} />
            <Metric label="Rapport de complétion" icon={<Gauge size={18} />} value={completion} />
            <Metric label="Clics de téléchargement PNG" icon={<FileDown size={18} />} value={counts('png')} />
            <Metric label="Actions de partage" icon={<Share2 size={18} />} value={counts('share')} />
            <Metric label="Liens copiés" icon={<Link2 size={18} />} value={counts('copy')} />
            <Metric label="Formulaire du guide vu" icon={<Eye size={18} />} value={counts('exposure')} />
            <Metric label="Inscriptions demandées (guide)" icon={<Mail size={18} />} value={counts('request')} />
            {marketing && <Metric label="Vues d’origine connue" icon={<Target size={18} />} value={coverage} />}
          </section>
          <section className="analytics-card analytics-chart">
            <div className="analytics-chart-heading"><div><h2>{reportTitle}</h2>
              <p>{formatDate(report.start)} – {formatDate(report.end)} · Europe/Paris</p></div>
              <select aria-label="Indicateur du graphique" value={trend} onChange={event => setTrend(event.target.value as typeof trend)}>
                <option value="view">Vues</option><option value="test">Débuts et fins</option>
              </select>
            </div>
            {report.samples.length === 0 ? <p className="analytics-muted">{filters.days === 'today'
              ? 'Les détails du jour sont regroupés avec ceux des jours suivants.'
              : 'Aucun volume détaillé publiable sur cette période.'}</p> : <div className="analytics-plot">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={report.samples} margin={{ top: 12, right: 12, bottom: 1, left: 0 }}>
                  <defs><linearGradient id="analytics-wash" x1="0" x2="0" y1="0" y2="1">
                    <stop stopColor="#7855da" stopOpacity={.26} /><stop offset="100%" stopColor="#7855da" stopOpacity={.02} />
                  </linearGradient></defs>
                  <CartesianGrid vertical={false} stroke="#b3a5cc44" />
                  <XAxis dataKey="key" tick={{ fill: 'var(--quiet)', fontSize: 12 }} tickFormatter={formatDate} tickLine={false} minTickGap={34} />
                  <YAxis width={48} tick={{ fill: 'var(--quiet)', fontSize: 12 }} tickLine={false} axisLine={false} allowDecimals={false} tickFormatter={value => number.format(value)} />
                  <Tooltip labelFormatter={value => formatDate(String(value))} contentStyle={{ color: '#28213d', borderRadius: 10 }} />
                  {trend === 'view' ? <Area type="monotone" dataKey="counts.view" name="Vues" stroke="#7954da" strokeWidth={2} fill="url(#analytics-wash)" isAnimationActive={false} />
                    : <><Area type="monotone" dataKey="counts.start" name="Débuts" stroke="#7954da" strokeWidth={2} fill="url(#analytics-wash)" isAnimationActive={false} />
                      <Area type="monotone" dataKey="counts.finish" name="Fins" stroke="#008274" strokeWidth={2} fill="transparent" isAnimationActive={false} /></>}
                </AreaChart>
              </ResponsiveContainer>
            </div>}
            <details><summary>Voir les données du graphique</summary>
              <Table title={reportTitle} label="Période" rows={report.samples.map(row => ({ ...row, label: formatDate(row.label) }))}
                columns={trend === 'view' ? ['view'] : ['start', 'finish']} />
            </details>
          </section>
          <div className="analytics-grid">
            <Table title="Pages et articles" label="Page" rows={report.pages.filter(row => row.key !== 'guide')} columns={['view']} />
            <Table title="Questionnaires" label="Questionnaire" rows={report.pages.filter(row => row.key === 'bfas40')} columns={['start', 'finish', 'png', 'share', 'copy']} />
            <Table title="Guide « Le deuxième regard »" label="Formulaire" rows={report.pages.filter(row => row.key === 'guide')} columns={['exposure', 'request']} />
            {marketing && <>
              <Table title="Sources et réseaux" label="Origine" rows={report.sources} columns={['view', 'start', 'finish', 'request']} />
              <Table title="Campagnes" label="Campagne" rows={report.campaigns} columns={['view', 'start', 'finish', 'request']} />
              <Table title="Contenus" label="Code de contenu" rows={report.contents} columns={['view', 'start', 'finish', 'request']} />
            </>}
          </div>
          <p className="analytics-footnote">{report.minimumGrain === 'week'
            ? 'Les graphiques, les ventilations et les totaux filtrés utilisent les périodes closes et des volumes arrondis par paliers de cinq. Les volumes les plus faibles sont regroupés ou masqués.'
            : 'Simulation des détails sur les jours clos.'} Le rapport de complétion divise les fins par les débuts dans les groupes où les deux valeurs sont publiables. Les indicateurs comptent des événements. Un tiret indique une valeur non publiable. Le guide : « Formulaire vu » compte au plus un affichage par formulaire et par chargement du site, « Inscriptions demandées » une réponse positive du serveur. Les confirmations, les téléchargements et les désabonnements se lisent dans Brevo.</p>
          {marketing && <p className="analytics-footnote">L’origine connue est calculée sur les vues publiables, avant les filtres d’acquisition. L’attribution se limite au même document, pendant 30 minutes.</p>}
        </>}
      </div>
    </div>
  )
}
