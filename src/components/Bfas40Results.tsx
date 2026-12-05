import { Link } from 'react-router-dom'
import { ASPECTS_BY_DOMAIN, DOMAINS, type Aspect } from '../data/bfas40Questions'
import { EDITORIAL, OPPOSITE_ASPECTS } from '../data/bfas40Editorial'
import { interpretation, oppositeAspects, scoreLabel, summarizeBfas40, type BfasScores } from '../lib/bfas40'
import type { BfasAnalytics } from '../lib/bfas40Analytics'
import Bfas40Radar from './Bfas40Radar'
import Bfas40Sharing from './Bfas40Sharing'

const RECOMMENDATIONS = [
  { title: 'Développer sa pensée critique', slug: 'pensee-critique-developper', theme: 'Curiosité et idées' },
  { title: 'Comprendre la procrastination et agir', slug: 'procrastination-cerveau-agir-neurosciences', theme: 'Organisation et action' },
  { title: 'Guide de la communication interpersonnelle', slug: 'guide-communication-interpersonnelle', theme: 'Échanges et expression' },
  { title: 'Découvrir la communication non violente', slug: 'communication-non-violente-cnv', theme: 'Coopération et désaccords' },
  { title: 'Comprendre le rejet social', slug: 'surmonter-rejet-social', theme: 'Émotions et relations' },
  { title: 'Développer son intelligence sociale', slug: 'intelligence-sociale-competences-relationnelles', theme: 'Liens et interactions' },
]

function AspectCard({ scale, score }: { scale: Aspect; score: number }) {
  const block = EDITORIAL[scale]
  return (
    <section className="bfas-aspect">
      <div className="bfas-between">
        <h4>{block.name}</h4>
        <strong className="bfas-value">{Math.round(score)}<small>/100</small></strong>
      </div>
      <p className="bfas-small">{scoreLabel(score)}</p>
      <p>{block.definition}</p>
      <p>{interpretation(scale, score).text}</p>
      <p><strong>À explorer</strong><br />{block.question}</p>
    </section>
  )
}

export default function Bfas40Results({ scores, analytics, demo, onRestart }: {
  scores: BfasScores
  analytics: BfasAnalytics
  demo: boolean
  onRestart: () => void
}) {
  function articleLink({ slug, title, theme }: typeof RECOMMENDATIONS[number]) {
    return (
      <Link key={slug} className="bfas-resource" to={'/blog/' + slug + '/'}
        onClick={() => analytics.emit({ name: 'bigfive_resource_click' })}>
        <small>{theme}</small>
        <span>{title} <span aria-hidden="true">↗</span></span>
      </Link>
    )
  }

  return (
    <>
      <div className="bfas-result-top">
        <section className="bfas-paper bfas-summary">
          <h2>Votre profil en quelques mots</h2>
          {summarizeBfas40(scores.domains).map(sentence => <p key={sentence}>{sentence}</p>)}
          <a className="bfas-secondary" href="#bfas-details">Explorer mes dimensions <span aria-hidden="true">↓</span></a>
        </section>
        <Bfas40Radar scores={scores.domains} animate />
      </div>
      <p className="bfas-small bfas-score-note">Ce score situe vos réponses sur une échelle de 0 à 100. Il ne vous compare pas aux autres personnes. Un score de réactivité émotionnelle plus élevé correspond à davantage de réactions désagréables rapportées.</p>
      <section id="bfas-details" className="bfas-section">
        <h2>Comprendre vos cinq dimensions</h2>
        <p>Ouvrez une dimension pour lire son interprétation et explorer ses deux aspects.</p>
        <div className="bfas-detail-list">
          {DOMAINS.map(domain => {
            const score = scores.domains[domain]
            const block = EDITORIAL[domain]
            const result = interpretation(domain, score)
            const [left, right] = ASPECTS_BY_DOMAIN[domain]
            return (
              <details key={domain} className="bfas-paper bfas-detail">
                <summary>
                  <span className="bfas-detail-key" aria-hidden="true">{domain}</span>
                  <span className="bfas-detail-title">
                    <strong>{block.name}</strong>
                    <small>{scoreLabel(score)}</small>
                  </span>
                  <strong className="bfas-value">{Math.round(score)}<small>/100</small></strong>
                </summary>
                <div className="bfas-detail-body">
                  <p>{block.definition}</p>
                  <p>{result.text}</p>
                  <div className="bfas-prompt">
                    {result.tip && <p><strong>Une piste concrète</strong><br />{result.tip}</p>}
                    <p><strong>Votre question d’introspection</strong><br />{block.question}</p>
                  </div>
                  <details className="bfas-aspects">
                    <summary>Explorer les deux aspects</summary>
                    <p className="bfas-small">Quatre items par aspect. Ces scores sont des pistes à interpréter avec prudence.</p>
                    {oppositeAspects(scores.aspects[left], scores.aspects[right]) && <p>{OPPOSITE_ASPECTS}</p>}
                    <div className="bfas-aspect-grid">
                      <AspectCard scale={left} score={scores.aspects[left]} />
                      <AspectCard scale={right} score={scores.aspects[right]} />
                    </div>
                  </details>
                </div>
              </details>
            )
          })}
        </div>
      </section>
      {!demo && <Bfas40Sharing scores={scores.domains} analytics={analytics} />}
      <section className="bfas-section">
        <h2>Poursuivre votre exploration</h2>
        <p>Choisissez les thèmes qui vous intéressent.</p>
        <div className="bfas-resource-grid">{RECOMMENDATIONS.slice(0, 3).map(articleLink)}</div>
        <details className="bfas-method">
          <summary>Explorer les autres thèmes</summary>
          <div className="bfas-resource-grid">{RECOMMENDATIONS.slice(3).map(articleLink)}</div>
        </details>
      </section>
      <button type="button" className="bfas-secondary bfas-restart" onClick={onRestart}>{demo ? 'Retour à l’introduction' : 'Recommencer le test'}</button>
    </>
  )
}
