// Espace V2 du tableau de bord : mesure anonyme des contenus. Ne reçoit que des valeurs
// déjà masquées et des périodes terminées (src/lib/siteAnalytics/contentReport.ts).
import { useState, type CSSProperties } from 'react'
import { ArrowDownRight, ArrowUpRight, CalendarClock, ChevronDown, Equal } from 'lucide-react'
import { articles } from '../../data/blog-articles'
import { toolPaths } from '../../lib/siteAnalytics/contentModel'
import {
  daysIn, milestones, RATE_MINIMUM, readOneMinute, scrolledMost, variation,
  type ContentReport, type Masked, type MonthStats, type PageStats, type Share, type Variation, type WeekStats,
} from '../../lib/siteAnalytics/contentReport'
import { shiftDay } from '../../lib/siteAnalytics/model'
import States from './States'

const number = new Intl.NumberFormat('fr-FR')
const show = (value: Masked) => value === '< 10' ? '< 10' : number.format(value)
const size = (value: Masked) => value === '< 10' ? 0 : value
const format = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' }).format(new Date(day + 'T12:00:00Z'))
export const monthName = (month: string) => format(month + '-01', { month: 'long', year: 'numeric' })
const capital = (text: string) => text[0].toUpperCase() + text.slice(1)
const shortMonth = (month: string) => format(month + '-01', { month: 'short' })
const longDay = (day: string) => format(day, { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ')
const shortDay = (day: string) => format(day, { day: 'numeric', month: 'short' })
const percent = (value: number) => (value > 0 ? '+' : '−') + number.format(Math.abs(value)) + ' %'

const names: Record<string, string> = {
  '/': 'Accueil', '/blog/': 'Blog', '/a-propos/': 'À propos', '/ressources/': 'Ressources', '/contact/': 'Contact',
  '/methodologie/': 'Méthodologie', '/test-personnalite-big-five/': 'Test Big Five', '/calculateur-sommeil/': 'Calculateur de sommeil',
  '/habit-tracker/': 'Habit Tracker', '/neuro-journal/': 'Neuro-Journal',
  ...Object.fromEntries(articles.map(article => ['/blog/' + article.slug + '/', article.title])),
}
const kinds = { all: 'Tout', article: 'Articles', page: 'Pages', tool: 'Outils' } as const
type Kind = keyof typeof kinds
const kindOf = (path: string): Kind => toolPaths.includes(path) ? 'tool' : /^\/blog\/.+/.test(path) ? 'article' : 'page'

const times = [['t0', 'Moins de 10 s'], ['t10', '10 à 30 s'], ['t30', '30 s à 1 min'], ['t60', '1 à 3 min'], ['t180', '3 à 10 min'], ['t600', '10 min et plus']] as const
const scrolls = [['25', 'Un quart'], ['50', 'La moitié'], ['75', 'Trois quarts'], ['100', 'Jusqu’en bas']] as const

function Delta({ value, reference }: { value: Variation; reference?: string }) {
  if (value.kind === 'stable') return <span className="analytics-delta"><Equal size={15} aria-hidden="true" /> Stable</span>
  if (value.kind === 'change') {
    const Icon = value.percent > 0 ? ArrowUpRight : ArrowDownRight
    return <span className="analytics-delta" data-trend={value.percent > 0 ? 'up' : 'down'}>
      <Icon size={15} aria-hidden="true" /> env. {percent(value.percent)}{reference && <small> à durée égale, contre {monthName(reference)}</small>}
    </span>
  }
  return null
}

function Weeks({ weeks }: { weeks: WeekStats[] }) {
  const top = Math.max(...weeks.map(week => size(week.views)), 10)
  const step = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(candidate => top <= candidate * 4) ?? 10_000
  const max = Math.ceil(top / step) * step
  const ticks = Array.from({ length: max / step + 1 }, (_, index) => index * step)
  const peak = weeks.findIndex(week => size(week.views) === top)
  return (
    <section className="analytics-card">
      <h2>Vues du site par semaine</h2>
      <p className="analytics-muted">Semaines terminées, du lundi au dimanche. Une semaine peut chevaucher deux mois : leur somme ne redonne pas le total d’un mois.</p>
      <div className="analytics-columns" role="list" aria-label="Vues par semaine">
        <div className="analytics-scale" aria-hidden="true">
          {ticks.map(tick => <span key={tick} style={{ bottom: tick / max * 100 + '%' }}><b>{number.format(tick)}</b></span>)}
        </div>
        {weeks.map((week, index) => {
          const label = 'Semaine du ' + shortDay(week.week) + ' au ' + shortDay(shiftDay(week.week, 6))
          return <div key={week.week} role="listitem" tabIndex={0} className="analytics-column"
            data-partial={week.partial || undefined} data-low={week.views === '< 10' || undefined}
            aria-label={label + ' : ' + show(week.views) + ' vues' + (week.partial ? ', semaine partielle' : '')}>
            <i style={{ height: size(week.views) / max * 100 + '%' }}>
              {(index === peak || index === weeks.length - 1) && <b>{show(week.views)}</b>}
            </i>
            <span data-shown={(weeks.length - 1 - index) % Math.ceil(weeks.length / 5) === 0 || undefined}>{shortDay(week.week)}</span>
            <em aria-hidden="true"><strong>{show(week.views)} vues</strong>{label}{week.partial && <><br />Semaine partielle</>}</em>
          </div>
        })}
      </div>
      <p className="analytics-legend">
        {weeks.some(week => week.partial) && <span><i data-partial /> Semaine partielle, à ne pas comparer. Avant le 24 décembre 2026 : non mesuré</span>}
        {weeks.some(week => week.views === '< 10') && <span><i data-low /> Moins de 10 vues, zéro compris</span>}
      </p>
      <details><summary>Voir les données du graphique</summary>
        <div className="analytics-table-scroll" tabIndex={0} role="region" aria-label="Vues par semaine">
          <table><thead><tr><th scope="col">Semaine du</th><th scope="col">Vues</th><th scope="col">Couverture</th></tr></thead>
            <tbody>{weeks.map(week => <tr key={week.week}><th scope="row">{longDay(week.week)}</th><td>{show(week.views)}</td>
              <td>{week.partial ? 'Partielle' : 'Complète'}</td></tr>)}</tbody></table>
        </div>
      </details>
    </section>
  )
}

function Distribution({ title, page, metric, bins }: { title: string; page: PageStats; metric: 'time' | 'scroll'; bins: readonly (readonly [string, string])[] }) {
  const values = bins.map(([detail, label]) => ({ label, value: page.engagement?.find(row => row.metric === metric && row.detail === detail)?.value ?? '< 10' as const }))
  const max = Math.max(...values.map(row => size(row.value)), 10)
  return <div><h4>{title}</h4><dl className="analytics-bins">
    {values.map(row => <div key={row.label}><dt>{row.label}</dt>
      <dd><i style={{ width: size(row.value) / max * 100 + '%' }} /><b>{show(row.value)}</b></dd></div>)}
  </dl></div>
}

const perDay = (stats: MonthStats) => number.format(Math.round(size(stats.site) / daysIn(stats.month)))
const rate = (value: Share) => value.kind === 'share' ? 'environ ' + value.percent + ' %' : undefined

function Details({ page }: { page: PageStats }) {
  if (kindOf(page.path) === 'tool') return <p className="analytics-muted">Sur les outils, seule la vue de la page est comptée : ni temps, ni défilement, ni usage.</p>
  if (!page.engagement) return <p className="analytics-muted">Le détail de lecture s’affiche à partir de 30 vues dans le mois.</p>
  const rates = ([['Lue au moins une minute', readOneMinute(page)], ['Parcourue aux trois quarts ou plus', scrolledMost(page)]] as const)
  return <>
    <div className="analytics-rates">
      {rates.map(([label, value]) => <p key={label}>{label}
        {value.kind === 'share' ? <><strong>{rate(value)}</strong><small>des vues, entre {value.low} et {value.high} %</small></>
          : <><strong>Non affiché</strong><small>{size(page.views) < RATE_MINIMUM ? 'il faut au moins ' + RATE_MINIMUM + ' vues' : 'arrondis trop larges pour ce volume'}</small></>}
      </p>)}
    </div>
    <div className="analytics-split">
      <Distribution title="Temps de lecture" page={page} metric="time" bins={times} />
      <Distribution title="Défilement le plus loin" page={page} metric="scroll" bins={scrolls} />
    </div>
    {page.downloads.length > 0 && <p className="analytics-muted">Fiches téléchargées : {page.downloads.map(row => row.detail + ' (' + show(row.value) + ')').join(', ')}.</p>}
  </>
}

function Calendar() {
  const dates = milestones()
  return <section className="analytics-card analytics-calendar">
    <h2><CalendarClock size={20} aria-hidden="true" /> Quand les chiffres deviennent lisibles</h2>
    <ol>
      <li><time>{longDay(dates.week)}</time>Première semaine, partielle</li>
      <li><time>{longDay(dates.month)}</time>Décembre 2026, partiel</li>
      <li><time>{longDay(dates.fullMonth)}</time>Janvier 2027, premier mois complet</li>
      <li><time>{longDay(dates.comparison)}</time>Première comparaison : février contre janvier</li>
    </ol>
  </section>
}

export default function ContentSpace({ report }: { report: ContentReport }) {
  const [kind, setKind] = useState<Kind>('all')
  const [open, setOpen] = useState<string>()
  const { current, previous } = report
  const earlier = (path: string): Masked | undefined => previous ? previous.pages.find(page => page.path === path)?.views ?? '< 10' : undefined
  const comparable = report.months.filter(month => !month.partial).length > 1
  const pages = [...current?.pages ?? []].sort((a, b) => size(b.views) - size(a.views) || a.path.localeCompare(b.path))
  const shown = pages.filter(page => kind === 'all' || kindOf(page.path) === kind)
  const max = Math.max(...pages.map(page => Math.max(size(page.views), previous && !previous.partial ? size(earlier(page.path) ?? 0) : 0)), 10)
  const ticks = Boolean(previous && !previous.partial && current && !current.partial)
  const total = current && variation(current.site, previous?.site, current.month, previous?.month)
  return <>
    {!current && <section className="analytics-card analytics-empty">
      <h2>{report.weeks.length ? 'Premières semaines disponibles, aucun mois terminé' : 'Aucun mois terminé pour l’instant'}</h2>
      <p>La mesure a été mise en service le 24 décembre 2026 à 13 h 41. La semaine et le mois en cours ne sont jamais affichés : relus plusieurs fois, ils permettraient de dater une lecture.</p>
    </section>}
    {current && <section className="analytics-hero">
      <div className="analytics-card analytics-total">
        <h2>Vues du site, {monthName(current.month)}</h2>
        <strong>{show(current.site)}</strong>
        {total && <Delta value={total} reference={previous?.month} />}
        <p className="analytics-muted">
          {current.partial ? 'Mois partiel : la mesure a commencé le 24 décembre à 13 h 41. Ne le comparez pas à un mois entier.'
            : total?.kind === 'none' && total.reason === 'partial' ? 'Mois complet. Pas de comparaison : ' + monthName(previous!.month) + ' est partiel.'
              : total?.kind === 'none' && total.reason === 'volume' ? 'Mois complet. L’écart s’affiche à partir de ' + RATE_MINIMUM + ' vues par mois.'
                : 'Mois complet, ' + daysIn(current.month) + ' jours'
                  + (previous ? ', soit environ ' + perDay(current) + ' vues par jour, contre ' + perDay(previous) + '.' : '.')}
        </p>
      </div>
      <div className="analytics-card analytics-total">
        <h2>Mois précédent</h2>
        <strong className="analytics-reference">{previous ? show(previous.site) : 'Non mesuré'}</strong>
        <p className="analytics-muted">{previous ? capital(monthName(previous.month)) + (previous.partial ? ', partiel' : ', ' + daysIn(previous.month) + ' jours')
          : 'La mesure n’existait pas avant le 24 décembre 2026. Ce n’est pas un mois sans trafic.'}</p>
      </div>
      <div className="analytics-card analytics-total">
        <h2>Pages à 10 vues ou plus</h2>
        <strong className="analytics-reference">{pages.length}</strong>
        <p className="analytics-muted">Les autres pages comptent dans le total, sans être nommées.</p>
      </div>
    </section>}
    {report.weeks.length > 0 && <Weeks weeks={report.weeks} />}
    {!comparable && <Calendar />}
    {current && <section className="analytics-card">
      <div className="analytics-chart-heading">
        <div><h2>Contenus les plus vus</h2><p className="analytics-muted">{capital(monthName(current.month))}{current.partial && ', mois partiel'}. Ouvrez une page pour voir comment elle est lue. La somme des pages peut différer du total : chaque nombre est arrondi, et les pages sous 10 vues ne sont pas listées.</p></div>
        <div className="analytics-kinds" role="group" aria-label="Type de contenu">
          {(Object.keys(kinds) as Kind[]).map(key => <button key={key} type="button" aria-pressed={kind === key} onClick={() => setKind(key)}>{kinds[key]}</button>)}
        </div>
      </div>
      {ticks && <p className="analytics-legend"><span><i /> {monthName(current.month)}</span><span><i data-tick /> {monthName(previous!.month)}</span>
        {daysIn(current.month) !== daysIn(previous!.month) && <span>Écarts calculés par jour, car ces mois n’ont pas la même durée.</span>}</p>}
      {shown.length ? <ul className="analytics-ranking">
        {shown.map(page => {
          const before = earlier(page.path)
          const change = variation(page.views, before, current.month, previous?.month)
          const expanded = open === page.path
          return <li key={page.path}>
            <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? undefined : page.path)}>
              <span className="analytics-name">{names[page.path] ?? page.path}<small>{page.path}</small></span>
              <span className="analytics-track" aria-hidden="true" style={{ '--value': size(page.views) / max, '--before': size(before ?? 0) / max } as CSSProperties}>
                <i />{ticks && size(before ?? 0) > 0 && <b />}
              </span>
              <strong>{show(page.views)}<span className="sr-only"> vues</span></strong>
              <span className="analytics-change"><Delta value={change} />
                {ticks && before !== undefined && <small>{show(before)} en {shortMonth(previous!.month)}</small>}</span>
              <ChevronDown size={18} aria-hidden="true" />
            </button>
            {expanded && <div className="analytics-details"><Details page={page} /></div>}
          </li>
        })}
      </ul> : <p className="analytics-muted">Aucune page de ce type n’atteint 10 vues ce mois-ci.</p>}
      {pages.length > 0 && <details><summary>Voir le tableau complet</summary>
        <div className="analytics-table-scroll" tabIndex={0} role="region" aria-label="Tableau des contenus">
          <table><thead><tr><th scope="col">Page</th><th scope="col">Vues</th>{previous && <th scope="col">{monthName(previous.month)}{previous.partial && ' (partiel)'}</th>}
            <th scope="col">Lue 1 min ou plus</th><th scope="col">Aux trois quarts ou plus</th></tr></thead>
            <tbody>{pages.map(page => <tr key={page.path}><th scope="row">{names[page.path] ?? page.path}</th><td>{show(page.views)}</td>
              {previous && <td>{show(earlier(page.path) ?? '< 10')}</td>}
              <td>{rate(readOneMinute(page)) ?? 'Non affiché'}</td><td>{rate(scrolledMost(page)) ?? 'Non affiché'}</td></tr>)}</tbody></table>
        </div>
      </details>}
    </section>}
    <section className="analytics-card analytics-reading">
      <h2>Lire ces chiffres</h2>
      <States low="< 10" lowText="Entre 0 et 9 vues, sans préciser. Les autres nombres sont arrondis à la dizaine."
        since="le 24 décembre 2026" />
      <ul>
        <li><b>Des vues, jamais des visiteurs.</b> Une même personne peut en produire plusieurs.</li>
        <li><b>Statistiques non exhaustives.</b> Brave, les bloqueurs, les oppositions et certaines fenêtres privées ne sont pas comptés.</li>
        <li><b>Taux et écarts à partir de {RATE_MINIMUM} vues.</b> En dessous, l’arrondi les rendrait trompeurs. Un écart plus petit que l’arrondi est noté « Stable ».</li>
      </ul>
    </section>
  </>
}
