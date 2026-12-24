// Espace V1 du tableau de bord : usage mesuré avec l'accord du visiteur (Big Five, campagnes, 5 pages).
import { useState, type ReactNode } from 'react'
import { BarChart3, FileDown, Flag, Gauge, Link2, PlayCircle, Share2, Target } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  actions, CONSENT_START, campaigns, consentedRate, consentedSeries, measuredFrom, pages, RATE_BASE, sources, sumCounts, withRemainder,
  type Action, type Campaign, type Filters, type Report, type ReportRow, type SeriesPoint,
} from '../../lib/siteAnalytics/model'
import { analyticsLocal } from '../../lib/siteAnalytics/client'
import States from './States'

const number = new Intl.NumberFormat('fr-FR')
const percentage = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 0 })

function formatDate(value: string) {
  const date = new Date((value.length === 7 ? value + '-01' : value) + 'T12:00:00Z')
  return new Intl.DateTimeFormat('fr-FR', { day: value.length === 7 ? undefined : 'numeric', month: 'short', timeZone: 'Europe/Paris' }).format(date)
}

function Metric({ label, value, icon, note }: { label: string; value: string; icon: ReactNode; note?: string }) {
  return <article className="analytics-metric">
    <i aria-hidden="true">{icon}</i><span>{label}</span><strong>{value}</strong>{note && <small>{note}</small>}
  </article>
}

// Rôles explicites : sur mobile, chaque ligne devient un bloc et les navigateurs oublieraient le tableau.
function Table({ title, rows, columns, label, plain }: { title: string; rows: (Omit<ReportRow, 'counts'> & { counts: ReportRow['counts'] | null })[]; columns: Action[]; label: string; plain?: boolean }) {
  const table = <table role="table" className={columns.length > 1 ? 'analytics-stack' : undefined}>
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">{label}</th>
      {columns.map(column => <th role="columnheader" key={column} scope="col">{actions[column]}</th>)}
    </tr></thead>
    <tbody role="rowgroup">{rows.map(row => <tr role="row" key={row.key}><th role="rowheader" scope="row">{row.label}</th>
      {columns.map(column => <td role="cell" key={column} data-label={actions[column]}>{row.counts?.[column] ? number.format(row.counts[column]) : 'Masqué'}</td>)}
    </tr>)}</tbody>
  </table>
  if (plain) return table
  return (
    <section className="analytics-card">
      <h2>{title}</h2>
      {rows.length ? table : <p className="analytics-muted">Aucun volume assez élevé pour être détaillé sur cette sélection.</p>}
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
    return value === undefined ? 'Non affiché' : 'env. ' + percentage.format(value)
  }
  const counts = (action: Action) => report.totalsExact || report.totals[action] ? number.format(report.totals[action]) : 'Masqué'
  const { points, monthly } = consentedSeries(report, filters.grain)
  const detailed = sumCounts(report.samples)
  const { starts, finishes } = report.completion
  const unmeasured = report.start < CONSENT_START
  const rows = (list: ReportRow[], label: string) => withRemainder(list, report.samples, label)
  // Point creux : période partielle, à ne pas comparer aux autres.
  const dot = (color: string) => ({ cx, cy, payload }: { cx?: number; cy?: number | null; payload?: SeriesPoint }) => typeof cy !== 'number' ? <g key={payload?.key} />
    : <circle key={payload?.key} cx={cx} cy={cy} r={4} stroke={color} strokeWidth={2} fill={payload?.partial ? 'var(--surface)' : color} />
  // Un volume masqué interrompt la courbe : il n'est jamais tracé à zéro.
  const plotted = (action: Action) => (point: SeriesPoint) => point.counts?.[action] || null
  const drawn: Action[] = trend === 'view' ? ['view'] : ['start', 'finish']
  const empty = points.every(point => drawn.every(action => !point.counts?.[action]))
  const reportTitle = trend === 'view' ? 'Évolution des vues' : 'Évolution des débuts et fins'
  return <>
    <p className="analytics-footnote">{report.totalsExact
      ? 'Indicateurs : totaux exacts. Courbe, tableaux et taux : volumes détaillés, arrondis à la baisse et sans les petits nombres, donc toujours inférieurs ou égaux.'
      : 'Avec un filtre, les indicateurs ne comptent que les volumes détaillés, arrondis à la baisse et sans les petits nombres.'}
      {unmeasured && ' Avant le 9 décembre 2026 : non mesuré, et non sans trafic.'}</p>
    <section aria-label="Indicateurs" className="analytics-metrics">
      <Metric label="Vues" icon={<BarChart3 size={18} />} value={counts('view')} />
      <Metric label="Tests commencés" icon={<PlayCircle size={18} />} value={counts('start')} />
      <Metric label="Tests terminés" icon={<Flag size={18} />} value={counts('finish')} />
      <Metric label="Rapport de complétion" icon={<Gauge size={18} />} value={rate(finishes, starts)}
        note={starts >= RATE_BASE && finishes <= starts ? number.format(finishes) + ' fins pour ' + number.format(starts) + ' débuts détaillés' : 'il faut au moins ' + RATE_BASE + ' débuts détaillés'} />
      <Metric label="Clics de téléchargement PNG" icon={<FileDown size={18} />} value={counts('png')} />
      <Metric label="Actions de partage" icon={<Share2 size={18} />} value={counts('share')} />
      <Metric label="Liens copiés" icon={<Link2 size={18} />} value={counts('copy')} />
      {marketing && <Metric label="Vues d’origine connue" icon={<Target size={18} />} value={rate(report.coverage.known, report.coverage.total)} />}
    </section>
    <section className="analytics-card analytics-chart">
      <div className="analytics-chart-heading"><div><h2>{reportTitle}</h2>
        <p>{formatDate(measuredFrom(report.start))} au {formatDate(report.end)}, heure de Paris</p></div>
        <select aria-label="Indicateur du graphique" value={trend} onChange={event => setTrend(event.target.value as typeof trend)}>
          <option value="view">Vues</option><option value="test">Débuts et fins</option>
        </select>
      </div>
      {empty ? <p className="analytics-muted">{filters.days === 'today'
        ? 'Les détails du jour sont regroupés avec ceux des jours suivants.'
        : 'Aucun volume détaillé publiable sur cette période.'}</p> : <div className="analytics-plot">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 12, right: 12, bottom: 1, left: 0 }}>
            <defs><linearGradient id="analytics-wash" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="var(--series-1)" stopOpacity={.26} /><stop offset="100%" stopColor="var(--series-1)" stopOpacity={.02} />
            </linearGradient></defs>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="key" tick={{ fill: 'var(--quiet)', fontSize: 12 }} tickFormatter={formatDate} tickLine={false} minTickGap={34} />
            <YAxis width={48} tick={{ fill: 'var(--quiet)', fontSize: 12 }} tickLine={false} axisLine={false} allowDecimals={false} tickFormatter={value => number.format(value)} />
            <Tooltip labelFormatter={value => formatDate(String(value)) + (points.find(point => point.key === value)?.partial ? ', période partielle' : '')} contentStyle={{ color: '#28213d', borderRadius: 10 }} />
            {trend === 'view' ? <Area type="linear" dataKey={plotted('view')} name="Vues" dot={dot('var(--series-1)')} stroke="var(--series-1)" strokeWidth={2} fill="url(#analytics-wash)" isAnimationActive={false} />
              : <><Area type="linear" dataKey={plotted('start')} name="Débuts" dot={dot('var(--series-1)')} stroke="var(--series-1)" strokeWidth={2} fill="url(#analytics-wash)" isAnimationActive={false} />
                <Area type="linear" dataKey={plotted('finish')} name="Fins" dot={dot('var(--series-2)')} stroke="var(--series-2)" strokeWidth={2} fill="transparent" isAnimationActive={false} /></>}
          </AreaChart>
        </ResponsiveContainer>
      </div>}
      {trend === 'test' && !empty && <p className="analytics-legend"><span><i data-series="1" /> Débuts</span><span><i data-series="2" /> Fins</span></p>}
      {!empty && <p className="analytics-muted">
        {points.some(point => point.partial) && 'Point creux : période partielle, à ne pas comparer. '}
        {points.some(point => drawn.some(action => !point.counts?.[action])) && 'Interruption de la courbe : volume masqué ou pas encore clos, et non zéro. '}
        {report.totalsExact && trend === 'view' && 'Cette courbe et ce tableau détaillent ' + number.format(detailed.view) + ' vues sur ' + number.format(report.totals.view) + '. '}
        {report.totalsExact && trend === 'test' && 'Débuts détaillés : ' + number.format(detailed.start) + ' sur ' + number.format(report.totals.start) + '. Fins : ' + number.format(detailed.finish) + ' sur ' + number.format(report.totals.finish) + '. '}
        {monthly.length > 0 && 'Certains petits volumes ne sont connus qu’au mois : ils figurent dans les données, pas sur la courbe.'}
      </p>}
      <details><summary>Voir les données du graphique</summary>
        <Table plain title={reportTitle} label="Période" columns={trend === 'view' ? ['view'] : ['start', 'finish']} rows={[
          ...points.map(point => ({ key: point.key, label: formatDate(point.key) + (point.partial ? ' (partielle)' : ''), counts: point.counts })),
          ...monthly.map(row => ({ ...row, label: formatDate(row.key) + ', petits volumes du mois' })),
        ]} />
      </details>
    </section>
    <div className="analytics-grid">
      <Table title="Pages et articles" label="Page" rows={rows(report.pages, 'Non attribué à une page')} columns={['view']} />
      <Table title="Questionnaires" label="Questionnaire" rows={report.pages.filter(row => row.key === 'bfas40')} columns={['start', 'finish', 'png', 'share', 'copy']} />
      {marketing && <>
        <Table title="Sources et réseaux" label="Origine" rows={rows(report.sources, 'Non attribué à une source')} columns={['view', 'start', 'finish']} />
        <Table title="Campagnes" label="Campagne" rows={rows(report.campaigns, 'Sans campagne')} columns={['view', 'start', 'finish']} />
        <Table title="Contenus" label="Code de contenu" rows={rows(report.contents, 'Contenu non précisé')} columns={['view', 'start', 'finish']} />
      </>}
    </div>
    <section className="analytics-card analytics-reading">
      <h2>Le rapport de complétion du Big Five</h2>
      <p className="analytics-muted">Tests terminés divisés par tests commencés, sur les volumes détaillés des mêmes périodes. Un début compte à l’ouverture du questionnaire, une fin à l’affichage des résultats.</p>
      <ul>
        <li><b>Des tests, pas des personnes.</b> « Recommencer » compte un nouveau test.</li>
        <li><b>Seulement avec accord.</b> Un refus, un bandeau ignoré ou masqué par le navigateur (Brave, par exemple) : le test n’est pas compté.</li>
        <li><b>Plutôt optimiste.</b> Un accord donné pendant le test compte le début à cet instant : les abandons survenus avant sont invisibles.</li>
        <li><b>Parfois pessimiste.</b> Un accord retiré en cours de test laisse un début sans fin.</li>
        <li><b>Approximatif.</b> Les volumes sont arrondis et un test à cheval sur deux périodes est séparé. Il s’affiche à partir de {RATE_BASE} débuts détaillés.</li>
        <li><b>Aucune explication.</b> Il ne dit ni pourquoi un test est abandonné, ni à quelle question.</li>
      </ul>
    </section>
    <section className="analytics-card analytics-reading">
      <h2>Lire ces chiffres</h2>
      <States low="Masqué" lowText="Volume nul ou trop faible pour être montré, sans préciser lequel." since="le 9 décembre 2026" />
    </section>
    {marketing && <p className="analytics-footnote">L’origine connue est calculée sur les vues détaillées, avant les filtres d’acquisition. L’attribution se limite au même document, pendant 30 minutes.</p>}
  </>
}
