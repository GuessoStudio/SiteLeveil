// Espace V1 du tableau de bord : usage mesuré avec l'accord du visiteur (Big Five, campagnes, 5 pages).
import { useState, type ReactNode } from 'react'
import { BarChart3, FileDown, Flag, Gauge, Link2, PlayCircle, Share2, Target } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  actions, campaigns, consentedRate, pages, RATE_BASE, shiftDay, sources,
  type Action, type Campaign, type Filters, type Report, type ReportRow,
} from '../../lib/siteAnalytics/model'
import { analyticsLocal } from '../../lib/siteAnalytics/client'

const number = new Intl.NumberFormat('fr-FR')
const percentage = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 0 })
const CONSENT_START = '2026-12-09'

function formatDate(value: string) {
  const date = new Date((value.length === 7 ? value + '-01' : value) + 'T12:00:00Z')
  return new Intl.DateTimeFormat('fr-FR', { day: value.length === 7 ? undefined : 'numeric', month: 'short', timeZone: 'Europe/Paris' }).format(date)
}

/** Une semaine ou un mois coupé par la période choisie, ou par le début de la mesure, n'est pas comparable. */
function partialPeriod(key: string, grain: Filters['grain'], report: Report) {
  const month = key.length === 7
  if (!month && grain === 'day' && report.minimumGrain !== 'week') return false
  const from = month ? key + '-01' : key
  const to = month ? shiftDay(shiftDay(from, 31).slice(0, 7) + '-01', -1) : shiftDay(from, 6)
  return from < report.start || to > report.end || from < CONSENT_START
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

export function ConsentedFilters({ filters, setFilters }: { filters: Filters; setFilters: (filters: Filters) => void }) {
  const marketing = filters.stream === 'marketing'
  const activeContents = filters.campaign ? Object.keys(campaigns[filters.campaign].contents) : []
  return <>
    <nav className="analytics-views" aria-label="Périmètre du rapport">
      <button type="button" aria-pressed={!marketing} onClick={() => setFilters({ ...filters, stream: 'audience', source: undefined, campaign: undefined, content: undefined })}><BarChart3 size={17} aria-hidden="true" /> Big Five et pages suivies</button>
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
  </>
}

export default function ConsentedSpace({ report, filters }: { report: Report; filters: Filters }) {
  const [trend, setTrend] = useState<'view' | 'test'>('view')
  const marketing = report.stream === 'marketing'
  const rate = (count: number, total: number) => {
    const value = consentedRate(count, total)
    return value === undefined ? '—' : percentage.format(value)
  }
  const counts = (action: Action) => report.totalsExact || report.totals[action] ? number.format(report.totals[action]) : '—'
  const partial = (key: string) => partialPeriod(key, filters.grain, report)
  // Point creux : période partielle, à ne pas comparer aux autres.
  const dot = (color: string) => ({ cx, cy, payload }: { cx?: number; cy?: number; payload?: ReportRow }) =>
    <circle key={payload?.key} cx={cx} cy={cy} r={4} stroke={color} strokeWidth={2} fill={payload && partial(payload.key) ? 'var(--surface)' : color} />
  const reportTitle = trend === 'view' ? 'Évolution des vues' : 'Évolution des débuts et fins'
  return <>
    <p className="analytics-footnote">{report.totalsExact ? 'Totaux globaux exacts pour le périmètre sélectionné.' :
      'Volumes filtrés publiables pour la sélection.'}</p>
    <section aria-label="Indicateurs" className="analytics-metrics">
      <Metric label="Vues" icon={<BarChart3 size={18} />} value={counts('view')} />
      <Metric label="Tests commencés" icon={<PlayCircle size={18} />} value={counts('start')} />
      <Metric label="Tests terminés" icon={<Flag size={18} />} value={counts('finish')} />
      <Metric label="Rapport de complétion" icon={<Gauge size={18} />} value={rate(report.completion.finishes, report.completion.starts)} />
      <Metric label="Clics de téléchargement PNG" icon={<FileDown size={18} />} value={counts('png')} />
      <Metric label="Actions de partage" icon={<Share2 size={18} />} value={counts('share')} />
      <Metric label="Liens copiés" icon={<Link2 size={18} />} value={counts('copy')} />
      {marketing && <Metric label="Vues d’origine connue" icon={<Target size={18} />} value={rate(report.coverage.known, report.coverage.total)} />}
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
              <stop stopColor="var(--series-1)" stopOpacity={.26} /><stop offset="100%" stopColor="var(--series-1)" stopOpacity={.02} />
            </linearGradient></defs>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="key" tick={{ fill: 'var(--quiet)', fontSize: 12 }} tickFormatter={formatDate} tickLine={false} minTickGap={34} />
            <YAxis width={48} tick={{ fill: 'var(--quiet)', fontSize: 12 }} tickLine={false} axisLine={false} allowDecimals={false} tickFormatter={value => number.format(value)} />
            <Tooltip labelFormatter={value => formatDate(String(value)) + (partial(String(value)) ? ' · période partielle' : '')} contentStyle={{ color: '#28213d', borderRadius: 10 }} />
            {trend === 'view' ? <Area type="linear" dataKey="counts.view" name="Vues" dot={dot('var(--series-1)')} stroke="var(--series-1)" strokeWidth={2} fill="url(#analytics-wash)" isAnimationActive={false} />
              : <><Area type="linear" dataKey="counts.start" name="Débuts" dot={dot('var(--series-1)')} stroke="var(--series-1)" strokeWidth={2} fill="url(#analytics-wash)" isAnimationActive={false} />
                <Area type="linear" dataKey="counts.finish" name="Fins" dot={dot('var(--series-2)')} stroke="var(--series-2)" strokeWidth={2} fill="transparent" isAnimationActive={false} /></>}
          </AreaChart>
        </ResponsiveContainer>
      </div>}
      {trend === 'test' && report.samples.length > 0 && <p className="analytics-legend"><span><i data-series="1" /> Débuts</span><span><i data-series="2" /> Fins</span></p>}
      {report.samples.some(row => partial(row.key)) && <p className="analytics-muted">Points creux : périodes partielles, coupées par les dates choisies ou par le début de la mesure, le 9 décembre 2026. Ne les comparez pas aux autres.</p>}
      <details><summary>Voir les données du graphique</summary>
        <Table title={reportTitle} label="Période" rows={report.samples.map(row => ({ ...row, label: formatDate(row.label) + (partial(row.key) ? ' (partielle)' : '') }))}
          columns={trend === 'view' ? ['view'] : ['start', 'finish']} />
      </details>
    </section>
    <div className="analytics-grid">
      <Table title="Pages et articles" label="Page" rows={report.pages} columns={['view']} />
      <Table title="Questionnaires" label="Questionnaire" rows={report.pages.filter(row => row.key === 'bfas40')} columns={['start', 'finish', 'png', 'share', 'copy']} />
      {marketing && <>
        <Table title="Sources et réseaux" label="Origine" rows={report.sources} columns={['view', 'start', 'finish']} />
        <Table title="Campagnes" label="Campagne" rows={report.campaigns} columns={['view', 'start', 'finish']} />
        <Table title="Contenus" label="Code de contenu" rows={report.contents} columns={['view', 'start', 'finish']} />
      </>}
    </div>
    <p className="analytics-footnote">{report.minimumGrain === 'week'
      ? 'Les graphiques, les ventilations et les totaux filtrés utilisent les périodes closes et des volumes arrondis par paliers de cinq. Les volumes les plus faibles sont regroupés ou masqués.'
      : 'Simulation des détails sur les jours clos.'} Le rapport de complétion divise les fins par les débuts publiables ; il s’affiche à partir de {RATE_BASE} débuts. Les indicateurs comptent des événements. Un tiret indique une valeur non publiable.</p>
    {marketing && <p className="analytics-footnote">L’origine connue est calculée sur les vues publiables, avant les filtres d’acquisition. L’attribution se limite au même document, pendant 30 minutes.</p>}
  </>
}
