import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import BigFiveSEO from '../components/BigFiveSEO'
import Bfas40Radar from '../components/Bfas40Radar'
import Bfas40Results from '../components/Bfas40Results'
import { DOMAINS, ITEMS, OPTIONS, type Answer } from '../data/bfas40Questions'
import { EDITORIAL } from '../data/bfas40Editorial'
import {
  answeredCount, calculateBfas40, firstIncomplete,
  type BfasAnswers, type BfasScores, type DomainScores,
} from '../lib/bfas40'
import { createBfasAnalytics } from '../lib/bfas40Analytics'
import { analyticsEnabled, currentConsent, sendAction } from '../lib/siteAnalytics/client'
import ConsentBar from '../components/ConsentBar'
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
  | { kind: 'results'; scores: BfasScores; demo: boolean }

function Method() {
  return (
    <details className="bfas-paper bfas-method" id="bfas-method">
      <summary>Sources et limites du questionnaire</summary>
      <p>Le BFAS de DeYoung, Quilty et Peterson (2007) distingue cinq dimensions et dix aspects. La forme courte de 40 items a été développée par Gallagher et ses collègues (2023). Haehner, Krämer, Bleidorn et Hopwood ont étudié la traduction française auprès d’adultes résidant en Suisse. L’échantillon initial comptait 774 francophones. La forme courte a été administrée aux troisième et quatrième vagues de l’étude.</p>
      <p>Les réponses vont de 1 à 5. Après inversion des items concernés, on calcule une moyenne par échelle et on la convertit de 0 à 100. L’ordre suit les items retenus dans l’annexe. Les libellés de réponse correspondent à la présentation de L’Éveil.</p>
      <p>Les aspects de quatre items demandent davantage de prudence, particulièrement l’ouverture. L’étude repose sur des auto-évaluations et ne fournit pas de norme de comparaison pour ce test. Les trois bandes et les pistes d’introspection sont des conventions éditoriales de L’Éveil.</p>
      <p>Les 40 énoncés sont reproduits sans changement de formulation depuis la colonne française de l’annexe de Haehner et al., pour les lignes marquées « Short = 1 ». Colin DeYoung et ses collègues ont fourni la traduction française, vérifiée par rétrotraduction indépendante pour l’étude.</p>
      <p>L’Éveil a adapté les libellés de réponse et les noms affichés, et réalisé l’interface, la restitution, la carte de partage et les interprétations éditoriales.</p>
      <ul className="bfas-citations">
        <li>DeYoung, C. G., Quilty, L. C. et Peterson, J. B. (2007). <a href="https://doi.org/10.1037/0022-3514.93.5.880"><cite lang="en">Between Facets and Domains: 10 Aspects of the Big Five</cite></a>. Journal of Personality and Social Psychology, 93(5), 880–896.</li>
        <li>Gallagher, C. M., Stevenor, B. A., Samo, A. et McAbee, S. T. (2023). <a href="https://doi.org/10.1080/00223891.2022.2153690"><cite lang="en">A Short Measure of the Big Five Aspects: Development and Validation of the BFAS-40</cite></a>. Journal of Personality Assessment, 105(6), 719–732.</li>
        <li>Haehner, P., Krämer, M. D., Bleidorn, W. et Hopwood, C. J. (2025). <a href="https://doi.org/10.1177/27000710251391609"><cite lang="en">Validating the Big Five Aspect Scales (BFAS) and the Short Form (BFAS-40) in German, French, and Italian</cite></a>. Personality Science, 6. Version de référence du 13 mars 2026. © Les auteurs 2026. <a href="https://journals.sagepub.com/doi/full/10.1177/27000710251391609#:~:text=German%2C%20French%2C%20and%20Italian%20Translation%20of%20the%20BFAS%20and%20the%20BFAS%2D40">Annexe des énoncés</a> · <a href="https://osf.io/8sv9k/">Matériel scientifique</a> · <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">Licence CC BY 4.0 de l’article</a>.</li>
      </ul>
    </details>
  )
}

export default function Bfas40Test() {
  const [analytics] = useState(() => createBfasAnalytics({
    enabled: analyticsEnabled,
    hasConsent: () => {
      const choices = currentConsent()
      return !!(choices?.audience || choices?.marketing)
    },
    send(name, fields) {
      switch (name) {
        case 'bigfive_start': sendAction('bfas40', 'start'); break
        case 'bigfive_complete': sendAction('bfas40', 'finish'); break
        case 'bigfive_card_download': sendAction('bfas40', 'png'); break
        case 'bigfive_link_copied': sendAction('bfas40', 'copy'); break
        case 'bigfive_share_click': if (fields.method !== 'copy') sendAction('bfas40', 'share'); break
      }
    },
  }))
  const [screen, setScreen] = useState<Screen>({ kind: 'intro' })
  const [interactive, setInteractive] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const attemptStarted = useRef(false)
  const locked = useRef(true)
  const questionIndex = screen.kind === 'question' ? screen.index : -1

  useEffect(() => {
    analytics.emit({ name: 'bigfive_view' })
    setInteractive(true)
  }, [analytics])

  useEffect(() => {
    if (!moved.current) return
    heading.current?.focus({ preventScroll: true })
    heading.current?.closest('section')?.scrollIntoView({ block: 'start', behavior: 'instant' })
    if (questionIndex < 0) return
    const timer = window.setTimeout(() => { locked.current = false }, 180)
    return () => window.clearTimeout(timer)
  }, [screen.kind, questionIndex])

  function showQuestion(index: number, answers: BfasAnswers) {
    locked.current = true
    moved.current = true
    setScreen({ kind: 'question', index, answers })
  }

  function start() {
    if (attemptStarted.current) return
    attemptStarted.current = true
    analytics.newAttempt()
    analytics.emit({ name: 'bigfive_start' })
    showQuestion(0, {})
  }

  function select(index: number, value: Answer) {
    if (screen.kind !== 'question' || screen.index !== index) return
    const item = ITEMS[index]
    const answers = { ...screen.answers, [item.id]: value }
    const count = answeredCount(answers)
    if (!screen.answers[item.id] && (count === 10 || count === 20 || count === 30)) {
      analytics.emit({ name: 'bigfive_progress', milestone: count })
    }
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
    if (scores) {
      moved.current = true
      setScreen({ kind: 'results', scores, demo: false })
      analytics.emit({ name: 'bigfive_complete' })
    }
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
    <button className="bfas-primary" type="button" disabled={!interactive} aria-describedby="bfas-session-note" onClick={start}>
      Commencer le test <span aria-hidden="true">→</span>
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
                <div className="bfas-actions bfas-hero-actions">
                  {startButton}
                  <button className="bfas-secondary" type="button" disabled={!interactive} onClick={() => {
                    moved.current = true
                    setScreen({ kind: 'results', scores: EXAMPLE_PROFILE, demo: true })
                  }}>Voir un exemple de résultat</button>
                </div>
                <ConsentBar inline />
                <p className="bfas-meta">40 questions <span aria-hidden="true">·</span> Gratuit <span aria-hidden="true">·</span> Sans inscription</p>
                <p id="bfas-session-note" className="bfas-small">Vos réponses restent en mémoire dans cet onglet. Si vous actualisez ou fermez la page, votre progression est perdue.</p>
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
                <details><summary>Combien de temps faut-il prévoir ?</summary><p>Le questionnaire comporte 40 énoncés. Vous pouvez revenir à une question précédente tant que vous gardez le test ouvert.</p></details>
                <details><summary>Que signifie un score sur 100 ?</summary><p>Il situe vos réponses sur une échelle de 0 à 100. Il ne vous compare pas aux autres personnes. À 50, vos réponses se situent au milieu de l’échelle.</p></details>
                <details><summary>Quelles sont les limites du test ?</summary><p>Vos réponses décrivent votre perception de vous-même. Les aspects courts sont exploratoires. Cet outil ne constitue pas un diagnostic.</p></details>
                <details><summary>Où sont conservées mes réponses ?</summary><p>Le test calcule vos scores dans cet onglet. Vos réponses et vos scores restent en mémoire et ne sont pas envoyés par le questionnaire. Si vous choisissez de partager une carte avec vos scores, le fichier que vous partagez les contient.</p></details>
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
              <progress max={ITEMS.length} value={count} aria-label="Questions auxquelles vous avez répondu" />
              <h1 id="bfas-question" ref={heading} tabIndex={-1} aria-describedby="bfas-position">{item.text}</h1>
              <p>Choisissez une réponse.</p>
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
            </section>
          )
        })()}
        {screen.kind === 'results' && (
          <section className="bfas-results">
            <h1 ref={heading} tabIndex={-1}>Votre profil de personnalité.</h1>
            <p className="bfas-lead">Voici ce que vos réponses suggèrent. Explorez-les à votre rythme. Il n’existe pas de profil idéal.</p>
            {screen.demo && <p className="bfas-prompt">Profil fictif à titre d’illustration.</p>}
            <p className="bfas-small bfas-score-note">Les aspects reposent sur quatre réponses chacun. Lisez-les comme des pistes, surtout l’aspect ouverture. Les seuils de lecture sont des repères éditoriaux. Ce profil ne constitue ni un diagnostic ni une comparaison avec la population. <a href="#bfas-method">Sources et limites</a></p>
            <Bfas40Results scores={screen.scores} analytics={analytics} demo={screen.demo} onRestart={() => {
              attemptStarted.current = false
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
