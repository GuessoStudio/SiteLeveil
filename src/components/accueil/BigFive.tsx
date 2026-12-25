import { Link } from 'react-router-dom'

const DIMENSIONS = ['Ouverture', 'Conscienciosité', 'Extraversion', 'Agréabilité', 'Névrosisme']
const SCORES_FICTIFS = [78, 62, 45, 70, 38]

const point = (index: number, rayon: number) => {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5
  return [150 + rayon * Math.cos(angle), 142 + rayon * Math.sin(angle)].map(v => v.toFixed(1))
}
const polygone = (rayon: (index: number) => number) =>
  DIMENSIONS.map((_, index) => point(index, rayon(index)).join()).join(' ')

/** Bloc du test Big Five pour l'accueil. Désactivé : voir BIG_FIVE_ACTIF dans src/pages/Home.tsx. */
export default function BigFive() {
  return (
    <div className="big">
      <svg viewBox="-35 14 370 238" role="img" aria-label="Exemple de profil sur cinq dimensions, scores fictifs">
        {[30, 60, 90].map(rayon => <polygon key={rayon} points={polygone(() => rayon)} fill="none" stroke="var(--ligne)" />)}
        <polygon points={polygone(index => SCORES_FICTIFS[index] * 0.9)} fill="#c9953a" fillOpacity=".32" stroke="var(--or)" strokeWidth="2" />
        {DIMENSIONS.map((nom, index) => {
          const [x, y] = point(index, 104).map(Number)
          return (
            <text key={nom} textAnchor="middle" x={x + [0, 30, 0, 0, -26][index]} y={y + [0, -8, 10, 10, -8][index]}>
              {nom}
            </text>
          )
        })}
      </svg>
      <div>
        <h3 className="t">Test de personnalité Big Five</h3>
        <p>40 questions, cinq dimensions, dix aspects. Gratuit et sans inscription.</p>
        <p className="petit">
          Vos réponses restent dans votre navigateur. Ce n'est pas un diagnostic. Profil illustré&nbsp;: scores fictifs.
        </p>
      </div>
      <Link className="bt" to="/test-personnalite-big-five/">Découvrir le test</Link>
    </div>
  )
}
