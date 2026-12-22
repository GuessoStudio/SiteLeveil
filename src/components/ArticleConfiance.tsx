// src/components/ArticleConfiance.tsx
// Encadré commun affiché sous chaque article par src/pages/Article.tsx :
// auteur, méthode éditoriale, signalement d'erreur et, sur les sujets de
// santé mentale, avertissement médical avec le 3114.
// Rendu statique (pas d'effet, pas de données chargées) : présent dans le HTML
// pré-rendu, donc lisible par les moteurs de recherche.
import { Link } from "react-router-dom";

// Articles qui abordent la souffrance psychique, le stress ou la santé :
// ils reçoivent l'avertissement médical. Ajouter ici tout nouvel article de ce type.
export const SLUGS_SANTE = new Set<string>([
  "anxiete-mecanismes-neurologiques-solutions-scientifiques",
  "burn-out-signaux-neurobiologiques-recuperation",
  "cortisol-stress-chronique-cerveau-memoire",
  "sommeil-reparateur-7-strategies-validees",
  "neurotransmetteurs-humeur-cerveau",
  "rumination-mentale-pensees-obsessionnelles",
  "neuro-dopamine-routine",
  "surmonter-rejet-social",
  "axe-intestin-cerveau-microbiote-humeur",
  "regulation-emotionnelle-techniques-psychologie",
  "bdnf-augmenter-naturellement-neurosciences",
  "systeme-limbique-cerveau-emotionnel",
  "neuroplasticite-cerveau",
]);

export default function ArticleConfiance({ slug }: { slug: string }) {
  const sante = SLUGS_SANTE.has(slug);
  return (
    <aside
      aria-label="À propos de cet article"
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 mb-16"
    >
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900/60 p-5 text-sm text-neutral-700 dark:text-neutral-300 space-y-3">
        <p>
          <strong>Rédigé par <Link to="/a-propos/" className="text-indigo-600 dark:text-indigo-400 hover:underline">Guesso</Link></strong>,
          fondateur de L'Éveil Mental, site de vulgarisation. Les études citées sont listées en fin d'article ;
          les mises à jour sont datées en tête de page.
        </p>
        <p>
          <Link to="/methodologie/" className="text-indigo-600 dark:text-indigo-400 hover:underline">Notre méthode : comment nous choisissons et vérifions les sources</Link>
          {" · "}
          <Link to="/contact/" className="text-indigo-600 dark:text-indigo-400 hover:underline">Signaler une erreur</Link>
        </p>
        {sante && (
          <p role="note" className="border-t border-neutral-200 dark:border-neutral-700 pt-3">
            <strong>Avertissement santé :</strong> cet article vulgarise des travaux scientifiques. Il ne remplace pas
            l'avis d'un médecin ou d'un psychologue. Si vous traversez une détresse ou avez des pensées suicidaires,
            appelez le <a href="tel:3114" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">3114</a> (numéro
            national de prévention du suicide, gratuit, 24 h/24 et 7 j/7). En cas d'urgence vitale, composez le 15 ou le 112.
          </p>
        )}
      </div>
    </aside>
  );
}
