import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { insecables } from '../../lib/espaces'
import { questions } from './questions'

// « a-t-il » et « peut-on » ne se coupent pas en fin de ligne.
const sansCoupure = (texte: string) =>
  insecables(texte).split(/(\S+-\S+)/).map((mot, i) => (i % 2 ? <span key={i} className="lie">{mot}</span> : mot))

function EssaiAsch() {
  const [choix, setChoix] = useState('')
  return (
    <>
      <div className="essai" role="group" aria-label="Votre réponse">
        {['A', 'B', 'C'].map(ligne => (
          <button key={ligne} type="button" aria-pressed={choix === ligne} onClick={() => setChoix(ligne)}>{ligne}</button>
        ))}
        <output>
          {choix && `${choix === 'B' ? 'Oui, B.' : "C'était B."} Seul, on se trompe dans moins de 1\u00a0% des cas.`}
        </output>
      </div>
      <p className="mention">
        Cette démonstration illustre la tâche d'origine. Sans groupe autour de vous, elle ne mesure pas votre
        conformisme. Votre réponse n'est pas enregistrée.
      </p>
    </>
  )
}

/**
 * Onglets : une seule question visible, les autres restent dans la page (et dans le HTML
 * sans JavaScript). Tous les panneaux occupent la même cellule : la hauteur ne change pas.
 */
export default function QuestionsScience() {
  const [active, setActive] = useState(0)
  // Le dessin des schémas et l'annonce ne se déclenchent qu'après une action du visiteur.
  const [annonce, setAnnonce] = useState<string | null>(null)
  const barre = useRef<HTMLDivElement>(null)

  const afficher = (cible: number, origine: 'onglet' | 'clavier' | 'bouton') => {
    const i = (cible + questions.length) % questions.length
    setActive(i)
    // Un onglet s'annonce lui-même au lecteur d'écran ; un bouton, non.
    setAnnonce(origine === 'bouton' ? `Question ${i + 1} sur ${questions.length} : ${questions[i].question}` : '')
    const onglets = barre.current
    const onglet = onglets?.children[i] as HTMLElement | undefined
    if (!onglets || !onglet) return
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    onglets.scrollTo({ left: onglet.offsetLeft - onglets.offsetLeft - 20, behavior })
    if (origine === 'clavier') onglet.focus({ preventScroll: true })
    // Sur téléphone, le bouton est sous la réponse : on remonte au début de la nouvelle question.
    const haut = onglets.getBoundingClientRect().top - 76
    if (origine === 'bouton' && haut < 0) window.scrollBy({ top: haut, behavior })
  }

  const auClavier = (e: KeyboardEvent, i: number) => {
    const cible = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: questions.length - 1 }[e.key]
    if (cible === undefined) return
    e.preventDefault()
    afficher(cible, 'clavier')
  }

  return (
    <>
      <div className="onglets" role="tablist" aria-labelledby="t-questions" ref={barre}>
        {questions.map((q, i) => (
          <button
            key={q.article.slug}
            type="button"
            role="tab"
            id={`onglet-${i}`}
            aria-controls={`question-${i}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            className={`k${q.univers}`}
            onClick={() => afficher(i, 'onglet')}
            onKeyDown={e => auClavier(e, i)}
          >
            <span className="cat">{q.categorie}</span>
            <span>{sansCoupure(q.question)}</span>
          </button>
        ))}
      </div>

      <div className="scene">
        {questions.map((q, i) => (
          <div
            key={q.article.slug}
            role="tabpanel"
            id={`question-${i}`}
            aria-labelledby={`onglet-${i}`}
            className={`q${i === active ? ' actif' : ''}${i === active && annonce !== null ? ' trace' : ''}`}
          >
            <figure>
              {q.figure}
              <figcaption>{insecables(q.legende)}</figcaption>
              {q.essai && <EssaiAsch />}
            </figure>
            <div className="c">
              <h3 className="t">{sansCoupure(q.question)}</h3>
              <div className="deux">
                <div><h4>Ce que montre la recherche</h4><p>{insecables(q.montre)}</p></div>
                <div><h4>Ce qui demande de la prudence</h4><p>{insecables(q.prudence)}</p></div>
              </div>
              <ul className="petit ref">
                {q.sources.map(source => (
                  <li key={source.texte}>
                    {source.texte}{' '}
                    {source.doi && (
                      <a href={`https://doi.org/${source.doi}`} target="_blank" rel="noopener noreferrer">doi.org/{source.doi}</a>
                    )}
                  </li>
                ))}
              </ul>
              <Link className="lien" to={`/blog/${q.article.slug}/`}>{q.article.lien}</Link>
            </div>
          </div>
        ))}
      </div>

      <div className="pas" role="group" aria-label="Changer de question">
        <span className="petit">Question {active + 1} sur {questions.length}</span>
        <button type="button" onClick={() => afficher(active - 1, 'bouton')}>Précédente</button>
        <button type="button" onClick={() => afficher(active + 1, 'bouton')}>Suivante</button>
      </div>
      <p className="sr-only" role="status">{annonce}</p>
    </>
  )
}
