import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import SEO from '../components/SEO'
import GuideSignupForm from '../components/GuideSignupForm'
import QuestionsScience from '../components/accueil/QuestionsScience'
import BigFive from '../components/accueil/BigFive'
import { articles } from '../data/blog-articles'
import { insecables } from '../lib/espaces'

/**
 * Bloc du test Big Five, prêt mais désactivé : absent du HTML et du JavaScript publiés.
 * Ne pas l'activer avant la vérification décrite dans docs/exploitation.md §4.
 */
const BIG_FIVE_ACTIF = false

// Styles : src/styles/accueil.css. k1 à k4 : couleurs des quatre univers.
const UNIVERS = [
  {
    categorie: 'Neurosciences', nom: 'Neurosciences', k: 1,
    texte: 'Comment le cerveau apprend, dort et réagit au stress.',
    icone: <><circle cx="27" cy="27" r="7" /><path d="M27 20V6M27 34v14M21 23 8 14M33 23l13-9M21 31 8 40M33 31l13 9M27 10l-5-5M27 10l5-5M27 44l-5 5M27 44l5 5" /></>,
  },
  {
    categorie: 'Psychologie', nom: 'Psychologie', k: 2,
    texte: 'Pensées, émotions et pièges du jugement.',
    icone: <path d="M36 50V40h5a4 4 0 0 0 4-4v-7l4-2-5-9C42 9 35 4 26 4 14 4 6 12 6 23c0 8 4 12 7 16v11M27 24a4 4 0 1 1-4-4 8 8 0 1 1-8 8" />,
  },
  {
    categorie: 'Relations Humaines', nom: 'Relations humaines', k: 3,
    texte: 'Écouter, communiquer, vivre avec les autres.',
    icone: <><circle cx="19" cy="27" r="14" /><circle cx="35" cy="27" r="14" /></>,
  },
  {
    categorie: 'Développement Personnel', nom: 'Développement personnel', k: 4,
    texte: 'Habitudes, objectifs et concentration.',
    icone: <path d="M5 48h12V36h12V24h12V12h9M41 5l9 7-9 7" />,
  },
]

// Titre, image et durée viennent de blog-articles.ts. Le nombre de sources n'est indiqué que
// s'il est sûr ; scripts/test-accueil.mjs le compare à la bibliographie de l'article.
const A_LA_UNE = { slug: 'neuroplasticite-cerveau', sources: 35 }
const SELECTION: { slug: string; sources?: number }[] = [
  { slug: 'biais-cognitifs-liste-psychologie', sources: 41 },
  { slug: 'ecoute-active-technique-carl-rogers', sources: 7 },
  { slug: 'burn-out-signaux-neurobiologiques-recuperation' },
  { slug: 'objectifs-smart-methode-neurosciences', sources: 6 },
]

function fiche({ slug, sources }: { slug: string; sources?: number }) {
  const article = articles.find(a => a.slug === slug)
  if (!article) throw new Error(`Accueil : article introuvable (${slug})`)
  const univers = UNIVERS.find(u => u.categorie === article.category) ?? UNIVERS[0]
  return { ...article, univers, sources }
}

const PARTIES_DU_GUIDE = [
  ['Ressentir', "Le regard des autres, ce que l'on ressasse, la peur du pire, les émotions cachées."],
  ['Penser', 'Les perceptions, les souvenirs, la fatigue mentale, les certitudes.'],
  ['Agir', "La procrastination, les gestes automatiques, les oublis, l'évitement."],
]

const METHODE = [
  ['Des sources vérifiables', 'Un article révisé liste ses études, avec un lien vers la publication quand il existe.'],
  ['Des limites signalées', "Résultat obtenu chez l'animal, effet modeste, étude contestée : nous le précisons."],
  ['Des corrections transparentes', 'Nous révisons les articles un par un et corrigeons les erreurs que vous nous indiquez.'],
]

const Home = () => {
  const une = fiche(A_LA_UNE)
  const { hash, key } = useLocation()

  // Liens « /#newsletter » des articles : ScrollToTop remonte en haut de page à chaque
  // changement d'adresse ; on rejoint ensuite le formulaire. Les sections prennent d'abord leur
  // vraie hauteur (content-visibility n'en donne qu'une estimation), sinon on arriverait à côté.
  useEffect(() => {
    if (hash !== '#newsletter') return
    document.querySelectorAll<HTMLElement>('.acc>.sec').forEach(s => { s.style.contentVisibility = 'visible' })
    document.getElementById('newsletter')?.scrollIntoView()
  }, [hash, key])

  return (
    <div className="acc">
      <SEO
        isHome
        title="L'Éveil Mental | Neurosciences et psychologie, sources à l'appui"
        description="L'Éveil Mental explique les neurosciences et la psychologie du quotidien : articles appuyés sur des études publiées, test de personnalité Big Five gratuit."
        path="/"
        image="/images/og/defaut.jpg"
      />

      <section className="hero">
        <img src="/images/accueil/cerveau-trait.svg" width={1200} height={1200} alt="" />
        <div className="w">
          <h1><span>Comprendre son cerveau.</span> <span>Mieux se comprendre.</span></h1>
          <p>
            Explorez les neurosciences et la psychologie à travers des articles, des expériences et des outils
            fondés sur la recherche.
          </p>
          <div className="bts">
            <Link className="bt" to="/blog/">Explorer les articles</Link>
            <Link className="bt" to="/ressources/">Découvrir nos ressources</Link>
          </div>
        </div>
      </section>

      <nav className="uni" aria-labelledby="t-univers">
        <h2 className="sr-only" id="t-univers">Explorer les quatre univers</h2>
        <ul>
          {UNIVERS.map(({ categorie, nom, k, texte, icone }) => (
            <li key={categorie}>
              <Link className={`k${k}`} to={`/blog/?category=${encodeURIComponent(categorie)}`}>
                <h3>{nom}</h3>
                <svg viewBox="0 0 54 54" aria-hidden="true">{icone}</svg>
                <span className="nombre">{articles.filter(a => a.category === categorie).length} articles</span>
                <p>{texte}</p>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="sec" aria-labelledby="t-questions">
        <div className="w">
          <div className="qh">
            <h2 id="t-questions">La science en question</h2>
            <p>Cinq questions, ce que la recherche montre, et ce qui demande encore de la prudence.</p>
          </div>
          <QuestionsScience />
        </div>
      </section>

      <section className="sec art" aria-labelledby="t-articles">
        <div className="w">
          <div className="tt">
            <h2 id="t-articles">Articles à découvrir</h2>
            <Link className="lien" to="/blog/">Voir les {articles.length} articles</Link>
          </div>
          <div className="une">
            <Link className={`k${une.univers.k}`} to={`/blog/${une.slug}/`}>
              <img
                src={`${une.image}-800.webp`}
                srcSet={`${une.image}-400.webp 400w, ${une.image}-800.webp 800w`}
                sizes="(max-width: 860px) 100vw, 670px"
                width={800} height={450} loading="lazy" decoding="async" alt=""
              />
              <span className="cat">{une.univers.nom}</span>
              <h3 className="t">{insecables(une.title)}</h3>
              <p>
                Le cerveau change toute la vie, mais on lui prête beaucoup de pouvoirs qu'il n'a pas. Ce qui aide
                vraiment à apprendre, d'après la recherche.
              </p>
              <span className="petit">{une.readTime} min de lecture, {une.sources} sources</span>
            </Link>
            <ul>
              {SELECTION.map(fiche).map(article => (
                <li key={article.slug}>
                  <Link className={`k${article.univers.k}`} to={`/blog/${article.slug}/`}>
                    <img src={`${article.image}-400.webp`} width={400} height={225} loading="lazy" decoding="async" alt="" />
                    <div>
                      <span className="cat">{article.univers.nom}</span>
                      <h3>{insecables(article.title)}</h3>
                      <span className="petit">{article.readTime} min{article.sources && `, ${article.sources} sources`}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="t-ressources">
        <div className="w">
          <div className="tt">
            <h2 id="t-ressources">Outils et ressources</h2>
            <Link className="lien" to="/ressources/">Voir toutes les ressources</Link>
          </div>
          <div className="res">
            <div className="fiche">
              <img
                src="/images/accueil/fiche-biais.webp" width={360} height={509} loading="lazy" decoding="async"
                alt="Première page de la fiche à imprimer sur les 13 biais cognitifs, avec un exemple et un conseil pour chacun"
              />
              <div>
                <h3 className="t">Les 13 biais cognitifs et le réflexe anti-biais</h3>
                <p>D'où vient chaque biais, comment le contrer, et quatre questions à se poser avant de décider.</p>
                <a className="bt" href="/Downloads/biais-cognitifs-liste-psychologie-guide.pdf" download>Télécharger la fiche</a>
                <p className="format">PDF gratuit, 2 pages à imprimer</p>
              </div>
            </div>
            <div className="suivi">
              <svg viewBox="0 0 224 128" aria-hidden="true">
                {['1111011', '1011111', '1101100'].map((semaine, y) =>
                  [...semaine].map((fait, x) => (
                    <circle key={`${x}-${y}`} cx={16 + x * 32} cy={24 + y * 40} r="10" fill={fait === '1' ? 'var(--c4)' : 'none'} />
                  )),
                )}
              </svg>
              <div>
                <h3 className="t">Suivi des habitudes</h3>
                <p>Un calendrier pour noter vos habitudes jour après jour. Vos données restent dans votre navigateur.</p>
                <Link className="bt" to="/habit-tracker/">Ouvrir l'outil</Link>
              </div>
            </div>
          </div>
          {BIG_FIVE_ACTIF && <BigFive />}
        </div>
      </section>

      <section className="sec guide" id="newsletter" aria-labelledby="t-guide">
        <div className="w">
          <img
            className="cv" src="/images/guides/le-deuxieme-regard-couverture.webp" width={480} height={853}
            loading="lazy" decoding="async"
            alt="Couverture du guide Le deuxième regard : deux profils de tête superposés, le second en doré, sur fond beige"
          />
          <div className="d">
            <h2 id="t-guide">Le deuxième regard</h2>
            <p className="prom">
              12&nbsp;expériences à faire seul, sur votre téléphone, pour découvrir les angles morts de votre cerveau.
              Chacune est suivie de son explication, appuyée sur des études publiées et sur leurs limites.
            </p>
            <div className="rst">
              <ul className="parts">
                {PARTIES_DU_GUIDE.map(([titre, texte]) => <li key={titre}><h3>{titre}</h3>{texte}</li>)}
              </ul>
              <div className="f"><GuideSignupForm idp="nl" /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec met" aria-labelledby="t-methode">
        <div className="w">
          <div className="g">
            <h2 id="t-methode">Notre méthode éditoriale</h2>
            {METHODE.map(([titre, texte]) => (
              <div key={titre}><h3>{titre}</h3><p>{insecables(texte)}</p></div>
            ))}
          </div>
          <div className="bas">
            <Link className="lien" to="/methodologie/">Lire la méthode éditoriale</Link>
            <Link className="lien" to="/contact/">Signaler une erreur</Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
