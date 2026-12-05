import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import BigFiveSEO from '../components/BigFiveSEO'
import Bfas40Radar from '../components/Bfas40Radar'
import Bfas40Results from '../components/Bfas40Results'
import { DOMAINS, ITEMS, OPTIONS, type Answer } from '../data/bfas40Questions'
import { EDITORIAL } from '../data/bfas40Editorial'
import {
  answeredCount, BFAS_DRAFT_KEY, calculateBfas40, firstIncomplete, parseBfasDraft, serializeBfasDraft,
  type BfasAnswers, type BfasScores, type DomainScores,
} from '../lib/bfas40'
import { createBfasAnalytics } from '../lib/bfas40Analytics'
import './bfas40.css'

const EXAMPLE_SCORES: DomainScores = { O: 75, C: 56.25, E: 31.25, A: 81.25, N: 37.5 }
const EXAMPLE_PROFILE: BfasScores = {
  domains: EXAMPLE_SCORES,
  aspects: {
    'O.open': 68.75, 'O.intellect': 81.25,
    'C.industriousness': 50, 'C.orderliness': 62.5,
    'E.assertiveness': 37.5, 'E.enthusiasm': 25,
    'A.compassion': 87.5, 'A.politeness': 75,
    'N.volatility': 31.25, 'N.withdrawal': 43.75,
  },
}
const THEMES = {
  O: 'Idées, imagination et curiosité',
  C: 'Organisation et engagement',
  E: 'Expression et initiative sociale',
  A: 'Coopération et attention aux autres',
  N: 'Réactions émotionnelles au quotidien',
}
type Screen =
  | { kind: 'intro' }
  | { kind: 'question'; index: number; answers: BfasAnswers }
  | { kind: 'results'; scores: BfasScores; draft: string | null }

function Method() {
  return (
    <details className="bfas-paper bfas-method" id="bfas-method">
      <summary>Sources et limites du questionnaire</summary>
      <p>Le BFAS de DeYoung, Quilty et Peterson (2007) distingue cinq dimensions et dix aspects. La forme courte de 40 items a été développée par Gallagher et ses collègues (2023). Haehner, Krämer, Bleidorn et Hopwood ont étudié la traduction française auprès d’adultes résidant en Suisse. L’échantillon initial comptait 774 francophones. La forme courte a été administrée aux troisième et quatrième vagues de l’étude.</p>
      <p>Les réponses vont de 1 à 5. Après inversion des items concernés, on calcule une moyenne par échelle et on la convertit de 0 à 100. L’ordre suit les items retenus dans l’annexe. Les libellés de réponse et l’ordre de passation de cette interface sont des choix de présentation.</p>
      <p>Les aspects de quatre items demandent davantage de prudence, particulièrement l’ouverture. L’étude repose sur des auto-évaluations et ne fournit pas de norme de comparaison pour ce test. Les trois bandes et les pistes d’introspection sont des conventions éditoriales de L’Éveil.</p>
      <p>Les formulations françaises sont celles de l’annexe de Haehner et al. La traduction a été fournie par DeYoung et ses collègues et vérifiée par rétrotraduction indépendante.</p>
      <ul className="bfas-citations">
        <li>DeYoung, C. G., Quilty, L. C. et Peterson, J. B. (2007). <a href="https://doi.org/10.1037/0022-3514.93.5.880"><cite lang="en">Between Facets and Domains: 10 Aspects of the Big Five</cite></a>. Journal of Personality and Social Psychology, 93(5), 880–896.</li>
        <li>Gallagher, C. M., Stevenor, B. A., Samo, A. et McAbee, S. T. (2023). <a href="https://doi.org/10.1080/00223891.2022.2153690"><cite lang="en">A Short Measure of the Big Five Aspects: Development and Validation of the BFAS-40</cite></a>. Journal of Personality Assessment, 105(6), 719–732.</li>
        <li>Haehner, P., Krämer, M. D., Bleidorn, W. et Hopwood, C. J. (2025). <a href="https://doi.org/10.1177/27000710251391609"><cite lang="en">Validating the Big Five Aspect Scales (BFAS) and the Short Form (BFAS-40) in German, French, and Italian</cite></a>. Personality Science, 6. <a href="https://osf.io/8sv9k/">Matériel scientifique du projet</a>.</li>
      </ul>
    </details>
  )
}

export default function Bfas40Test() {
  const [analytics] = useState(createBfasAnalytics)
  const [screen, setScreen] = useState<Screen>({ kind: 'intro' })
  const [interactive, setInteractive] = useState(false)
  const [draft, setDraft] = useState<BfasAnswers | null>(null)
  const [message, setMessage] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const locked = useRef(true)
  const questionIndex = screen.kind === 'question' ? screen.index : -1

  useEffect(() => {
    analytics.emit({ name: 'bigfive_view' })
    setInteractive(true)
    try {
      const raw = localStorage.getItem(BFAS_DRAFT_KEY)
      if (raw === null) return
      const answers = parseBfasDraft(raw)
      if (answers === null) {
        setMessage('La sauvegarde n’a pas pu être lue. Vous pouvez commencer une nouvelle tentative.')
        if (localStorage.getItem(BFAS_DRAFT_KEY) === raw) localStorage.removeItem(BFAS_DRAFT_KEY)
        return
      }
      setDraft(answers)
    } catch {
      setMessage('La reprise locale est indisponible sur cet appareil. Vous pouvez tout de même répondre.')
    }
  }, [analytics])

  useEffect(() => {
    if (!moved.current) return
    heading.current?.focus({ preventScroll: true })
    heading.current?.closest('section')?.scrollIntoView({ block: 'start', behavior: 'instant' })
    if (questionIndex < 0) return
    const timer = window.setTimeout(() => { locked.current = false }, 180)
    return () => window.clearTimeout(timer)
  }, [screen.kind, questionIndex])

  useEffect(() => {
    if (screen.kind !== 'results' || screen.draft === null) return
    analytics.emit({ name: 'bigfive_complete' })
    try {
      if (localStorage.getItem(BFAS_DRAFT_KEY) === screen.draft) localStorage.removeItem(BFAS_DRAFT_KEY)
    } catch {
      setMessage('Le navigateur n’a pas permis de supprimer la sauvegarde. Vous pouvez effacer les données de ce site dans ses paramètres.')
    }
  }, [analytics, screen])

  function persist(answers: BfasAnswers) {
    const raw = serializeBfasDraft(answers)
    try { localStorage.setItem(BFAS_DRAFT_KEY, raw) } catch { /* La saisie reste utilisable. */ }
    return raw
  }

  function showQuestion(index: number, answers: BfasAnswers) {
    locked.current = true
    moved.current = true
    setScreen({ kind: 'question', index, answers })
  }

  function finish(answers: BfasAnswers, scores: BfasScores) {
    moved.current = true
    setMessage('')
    setDraft(null)
    setScreen({ kind: 'results', scores, draft: persist(answers) })
  }

  function start() {
    analytics.newAttempt()
    analytics.emit({ name: 'bigfive_start' })
    setMessage('')
    persist({})
    showQuestion(0, {})
  }

  function resume() {
    if (!draft) return
    analytics.newAttempt()
    analytics.emit({ name: 'bigfive_resume' })
    const scores = calculateBfas40(draft)
    if (scores) finish(draft, scores)
    else showQuestion(firstIncomplete(draft), draft)
  }

  function eraseDraft() {
    if (!window.confirm('Effacer les réponses enregistrées sur cet appareil ?')) return
    try {
      localStorage.removeItem(BFAS_DRAFT_KEY)
    } catch {
      setMessage('Le navigateur n’a pas permis de supprimer la sauvegarde. Vous pouvez effacer les données de ce site dans ses paramètres.')
      return
    }
    setDraft(null)
    setMessage('Sauvegarde effacée.')
  }

  function select(index: number, value: Answer) {
    if (screen.kind !== 'question' || screen.index !== index) return
    const item = ITEMS[index]
    const answers = { ...screen.answers, [item.id]: value }
    const count = answeredCount(answers)
    if (!screen.answers[item.id] && (count === 10 || count === 20 || count === 30)) {
      analytics.emit({ name: 'bigfive_progress', milestone: count })
    }
    persist(answers)
    setScreen({ ...screen, answers })
  }

  function advance(event: MouseEvent<HTMLButtonElement>) {
    if (screen.kind !== 'question' || locked.current || event.detail > 1 || !screen.answers[ITEMS[screen.index].id]) return
    locked.current = true
    if (screen.index + 1 < ITEMS.length) {
      showQuestion(screen.index + 1, screen.answers)
      return
    }
    const scores = calculateBfas40(screen.answers)
    if (scores) finish(screen.answers, scores)
    else showQuestion(firstIncomplete(screen.answers), screen.answers)
  }

  function previous(event: MouseEvent<HTMLButtonElement>) {
    if (screen.kind !== 'question' || locked.current || event.detail > 1 || screen.index === 0) return
    showQuestion(screen.index - 1, screen.answers)
  }

  function preventRepeat(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
  }

  const startButton = (
    <button className="bfas-primary" type="button" disabled={!interactive} onClick={draft ? resume : start}>
      {draft ? 'Reprendre le test' : 'Commencer le test'} <span aria-hidden="true">→</span>
    </button>
  )

  return (
    <div className="bfas-page">
      <BigFiveSEO version="bfas40" />
      <div className="bfas-shell">
        {screen.kind === 'intro' && (
          <>
            <section className="bfas-hero">
              <div>
                <p className="bfas-eyebrow">Test de personnalité Big Five (BFAS-40)</p>
                <h1 ref={heading} tabIndex={-1}>Découvrez votre <span>profil de personnalité.</span></h1>
                <p className="bfas-lead">Explorez cinq dimensions et dix aspects de votre manière de penser, de ressentir et d’interagir.</p>
                <div className="bfas-actions">
                  {startButton}
                  <button className="bfas-secondary" type="button" disabled={!interactive} onClick={() => {
                    moved.current = true
                    setScreen({ kind: 'results', scores: EXAMPLE_PROFILE, draft: null })
                  }}>Voir un exemple de résultat</button>
                </div>
                <p className="bfas-meta">40 questions <span aria-hidden="true">·</span> Gratuit <span aria-hidden="true">·</span> Sans inscription</p>
                {draft && <button className="bfas-text-button" type="button" onClick={eraseDraft}>Effacer la sauvegarde</button>}
                {message && <p className="bfas-status" role="status">{message}</p>}
                <noscript><p>Activez JavaScript pour répondre au questionnaire et obtenir votre profil.</p></noscript>
              </div>
              <div className="bfas-example">
                <p className="bfas-eyebrow">Exemple illustratif · scores fictifs</p>
                <Bfas40Radar scores={EXAMPLE_SCORES} />
              </div>
            </section>
            <section className="bfas-section">
              <h2>Cinq dimensions, dix aspects</h2>
              <div className="bfas-intro-grid">
                {DOMAINS.map(domain => (
                  <article className="bfas-paper" key={domain}>
                    <span className="bfas-detail-key" aria-hidden="true">{domain}</span>
                    <h3>{EDITORIAL[domain].name}</h3>
                    <p>{THEMES[domain]}</p>
                  </article>
                ))}
              </div>
              <div className="bfas-actions">{startButton}</div>
            </section>
            <section className="bfas-section">
              <h2>Questions fréquentes</h2>
              <div className="bfas-faq">
                <details><summary>Qu’est-ce que le Big Five ?</summary><p>Un modèle qui décrit cinq dimensions de la personnalité. Le BFAS-40 propose deux aspects par dimension.</p></details>
                <details><summary>Combien de temps faut-il prévoir ?</summary><p>Le questionnaire comporte 40 énoncés. Répondez à votre rythme et reprenez plus tard sur le même navigateur si son stockage local est disponible.</p></details>
                <details><summary>Que signifie un score sur 100 ?</summary><p>Il situe vos réponses sur une échelle de 0 à 100. Il ne vous compare pas aux autres personnes. À 50, vos réponses se situent au milieu de l’échelle.</p></details>
                <details><summary>Quelles sont les limites du test ?</summary><p>Vos réponses décrivent votre perception de vous-même. Les aspects courts sont exploratoires. Cet outil ne constitue pas un diagnostic.</p></details>
                <details><summary>Où sont conservées mes réponses ?</summary><p>Le brouillon reste dans ce navigateur. Revenez à l’introduction pour l’effacer. Le questionnaire efface aussi le brouillon de la tentative terminée après la restitution. Les réponses et les scores ne sont pas transmis aux outils statistiques.</p></details>
              </div>
            </section>
            <Method />
          </>
        )}
        {screen.kind === 'question' && (() => {
          const item = ITEMS[screen.index]
          const count = answeredCount(screen.answers)
          return (
            <section className="bfas-paper bfas-quiz" aria-labelledby="bfas-question">
              <div className="bfas-between bfas-small">
                <span id="bfas-position">Question {screen.index + 1} sur {ITEMS.length}</span>
                <span>{count}/{ITEMS.length} réponses</span>
              </div>
              <progress max={ITEMS.length} value={count} aria-label="Réponses enregistrées" />
              <h1 id="bfas-question" ref={heading} tabIndex={-1} aria-describedby="bfas-position">{item.text}</h1>
              <p>Choisissez la réponse qui vous correspond le mieux.</p>
              <fieldset key={item.id} aria-labelledby="bfas-question" className="bfas-options">
                {OPTIONS.map(({ value, label }) => (
                  <label key={value} className="bfas-option">
                    <input type="radio" name="bfas-answer" value={value}
                      checked={screen.answers[item.id] === value} onChange={() => select(screen.index, value)} />
                    {label}
                  </label>
                ))}
              </fieldset>
              <div className="bfas-between bfas-control">
                <button className="bfas-secondary" type="button" disabled={!screen.index} onClick={previous} onKeyDown={preventRepeat}>Précédente</button>
                <button className="bfas-primary" type="button" disabled={!screen.answers[item.id]} onClick={advance} onKeyDown={preventRepeat}>
                  {screen.index === ITEMS.length - 1 ? 'Voir mes résultats' : 'Continuer'} <span aria-hidden="true">→</span>
                </button>
              </div>
              <button className="bfas-text-button" type="button" onClick={() => {
                moved.current = true
                setDraft(screen.answers)
                setScreen({ kind: 'intro' })
              }}>Reprendre plus tard</button>
            </section>
          )
        })()}
        {screen.kind === 'results' && (
          <section className="bfas-results">
            <h1 ref={heading} tabIndex={-1}>Votre profil de personnalité.</h1>
            <p className="bfas-lead">Voici ce que vos réponses suggèrent. Explorez-les à votre rythme. Il n’existe pas de profil idéal.</p>
            {screen.draft === null && <p className="bfas-prompt">Profil fictif à titre d’illustration.</p>}
            {message && screen.draft !== null && <p className="bfas-status" role="status">{message}</p>}
            <Bfas40Results scores={screen.scores} analytics={analytics} demo={screen.draft === null} onRestart={() => {
              moved.current = true
              setScreen({ kind: 'intro' })
            }} />
            <Method />
          </section>
        )}
      </div>
    </div>
  )
}
