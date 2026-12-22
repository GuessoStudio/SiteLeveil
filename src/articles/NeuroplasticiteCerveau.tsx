// src/articles/NeuroplasticiteCerveau.tsx
// Article optimisé SEO 2025-2026 avec schemas JSON-LD complets
// Optimisé pour : Featured Snippets, Rich Results, E-E-A-T
// Auteur : Guesso | L'Éveil Mental
// Dernière mise à jour : 22 décembre 2026 (définition, exemples, exercices, sources vérifiées)

import { Link } from "react-router-dom";
import SEO from "../components/SEO";

// ==================== MÉTADONNÉES ====================

const meta = {
  slug: "neuroplasticite-cerveau",
  title: "Neuroplasticité : définition, exemples et exercices utiles",
  description: "Neuroplasticité, ou plasticité cérébrale : définition simple, exemples connus, exercices vraiment utiles pour mieux apprendre et ce qui change avec l'âge.",
  cover: "/images/articles/neuroplasticite-cover",
  datePublished: "2024-01-12T08:00:00+01:00",
  dateModified: "2026-12-22T09:00:00+01:00",
  tags: ["neuroplasticité", "plasticité cérébrale", "apprentissage", "cerveau", "neurosciences"],
  author: {
    "@type": "Person",
    "name": "Guesso",
    "url": "https://leveilmental.fr/a-propos/"
  },
  category: "Neurosciences",
  readingTime: "11 min",
  version: "3.0",
  verifiedDate: "Décembre 2026",
};

// ==================== FAQ DATA (enrichie pour featured snippets) ====================

const faqData = [
  {
    question: "C'est quoi la neuroplasticité, en termes simples ?",
    answer: "C'est la capacité du cerveau à se modifier sous l'effet de l'expérience, de l'apprentissage ou d'une lésion. On parle aussi de plasticité cérébrale. Quand vous répétez un geste ou mémorisez une information, certaines connexions entre neurones se renforcent et d'autres s'affaiblissent. Ce remaniement se poursuit toute la vie, avec des limites."
  },
  {
    question: "Jusqu'à quel âge le cerveau est-il plastique ?",
    answer: "Toute la vie. Il n'existe pas de date de fermeture à 25 ans. Des adultes d'environ 60 ans ont appris à jongler, avec des changements visibles à l'IRM, mais moins bien que des jeunes de 20 ans. Certaines capacités ont toutefois une période favorable, comme la vision ou la grammaire d'une langue."
  },
  {
    question: "Combien de temps faut-il pour modifier son cerveau ?",
    answer: "Cela dépend de ce que l'on mesure. Des changements d'activité du cortex moteur ont été observés en cinq jours de piano, à raison de deux heures par jour. Les changements de volume visibles à l'IRM sont étudiés sur des mois ou des années. Il n'existe pas de durée unique, ni de règle des 21 jours."
  },
  {
    question: "Quels exercices stimulent la neuroplasticité ?",
    answer: "Aucun exercice ne muscle le cerveau en général. Les pratiques les mieux étayées pour apprendre sont de se tester, d'espacer ses révisions, de bouger régulièrement et de bien dormir. Apprendre une vraie compétence, comme une langue ou un instrument, modifie surtout les réseaux que cette compétence utilise."
  },
  {
    question: "Les jeux d'entraînement cérébral sont-ils efficaces ?",
    answer: "Ils font surtout progresser aux exercices du jeu. Une grande revue publiée en 2016 trouve beaucoup de preuves de progrès sur les tâches entraînées, moins sur des tâches proches, et peu sur la vie quotidienne. Si votre but est d'apprendre l'anglais ou la guitare, mieux vaut pratiquer directement l'anglais ou la guitare."
  },
  {
    question: "Peut-on créer de nouveaux neurones à l'âge adulte ?",
    answer: "La question reste débattue. Une étude de 2018 n'a pas trouvé de jeunes neurones dans l'hippocampe adulte ; une autre, la même année, en a compté des milliers. En 2025, une équipe a identifié des cellules capables d'en produire chez l'adulte. Leur nombre et leur rôle dans l'apprentissage restent mal connus."
  },
  {
    question: "Quelle est la différence entre neuroplasticité et neurogenèse ?",
    answer: "La neuroplasticité regroupe tous les changements du système nerveux liés à l'expérience, surtout ceux des connexions entre neurones. La neurogenèse désigne seulement la naissance de nouveaux neurones. Elle est donc une forme possible de plasticité, très discutée chez l'adulte, et n'est pas nécessaire pour expliquer la plupart des apprentissages."
  },
  {
    question: "Peut-on vraiment reprogrammer son cerveau ?",
    answer: "Le mot est trompeur. On peut acquérir des compétences et changer des habitudes à tout âge, et cela s'accompagne de modifications du cerveau. Mais il n'existe pas de bouton pour effacer un programme et en installer un autre. Les progrès sont graduels, propres à ce que l'on pratique, et varient beaucoup selon les personnes."
  }
];

// ==================== COMPOSANT ====================

export default function NeuroplasticiteCerveau() {
  const site = import.meta.env.VITE_SITE_URL?.replace(/\/$/, "") || "https://leveilmental.fr";
  const url = `${site}/blog/${meta.slug}/`;
  const og = `${site}/og?title=${encodeURIComponent(meta.title)}&tag=${encodeURIComponent(meta.category)}`;
  const coverImageUrl = `${site}${meta.cover}.webp`;

  // ==================== SCHEMAS JSON-LD ====================

  const schemaPerson = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${site}/a-propos/#person`,
    name: "Guesso",
    url: `${site}/a-propos/`,
    jobTitle: "Fondateur, L'Éveil Mental",
    worksFor: { "@id": `${site}#organization` }
  };

  const schemaOrganization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site}#organization`,
    name: "L'Éveil Mental",
    sameAs: [
      "https://www.instagram.com/leveil.officiel/",
      "https://www.facebook.com/profile.php?id=61572902135677",
      "https://x.com/leveilmental",
      "https://www.tiktok.com/@leveil_mental",
      "https://www.youtube.com/channel/UCY4QemAG2QM2NsiofwgKjIQ"
    ],
    url: site,
    logo: {
      "@type": "ImageObject",
      url: `${site}/images/logo.webp`,
      width: 600,
      height: 150
    }
  };

  const schemaImage = {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    "@id": `${url}#primaryimage`,
    url: coverImageUrl,
    width: 1200,
    height: 630,
    caption: "Illustration de la neuroplasticité : cerveau stylisé dont les connexions entre neurones s'illuminent et se renforcent pendant un apprentissage"
  };

  // Schema BlogPosting (article complet avec publisher)
  const schemaBlogPosting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: meta.title,
    description: meta.description,
    image: { "@id": `${url}#primaryimage` },
    datePublished: meta.datePublished,
    dateModified: meta.dateModified,
    author: { "@id": `${site}/a-propos/#person` },
    publisher: { "@id": `${site}#organization` },
    about: {
      "@type": "DefinedTerm",
      name: "Neuroplasticité",
      description: "Capacité du système nerveux à modifier son fonctionnement et ses connexions sous l'effet de l'expérience, de l'apprentissage ou d'une lésion ; aussi appelée plasticité cérébrale"
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    keywords: meta.tags.join(", "),
    inLanguage: "fr-FR",
    articleSection: meta.category,
    wordCount: 2500
  };

  // Schema Breadcrumb (fil d'Ariane 4 niveaux)
  const schemaBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: site },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${site}/blog/` },
      { "@type": "ListItem", position: 3, name: "Neurosciences", item: `${site}/blog/?category=neurosciences` },
      { "@type": "ListItem", position: 4, name: meta.title, item: url }
    ]
  };

  const schemaItemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "5 pratiques utiles pour apprendre",
    description: "Pratiques étudiées chez l'humain pour mieux apprendre et retenir",
    numberOfItems: 5,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Se tester plutôt que relire", description: "Restituer de mémoire améliore la rétention à une semaine par rapport à la relecture (Roediger et Karpicke, 2006)." },
      { "@type": "ListItem", position: 2, name: "Espacer ses révisions", description: "Une synthèse de 317 expériences confirme l'intérêt de répartir l'apprentissage dans le temps (Cepeda, 2006)." },
      { "@type": "ListItem", position: 3, name: "Bouger régulièrement", description: "L'exercice améliore un peu la cognition et la mémoire, à tout âge (Singh, 2025)." },
      { "@type": "ListItem", position: 4, name: "Dormir après avoir appris", description: "Le sommeil aide à retenir ce qui vient d'être appris (Rasch et Born, 2013)." },
      { "@type": "ListItem", position: 5, name: "Apprendre une vraie compétence", description: "Une langue ou un instrument modifient les réseaux que cette compétence sollicite (Schlegel, 2012)." }
    ]
  };

  // Schema FAQ (featured snippets)
  const schemaFAQ = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqData.map(item => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };

  // ==================== RENDU ====================

  return (
    <>
      {/* SEO avec tous les schemas */}
      <SEO
        title={meta.title}
        description={meta.description}
        image={og}
        type="article"
        path={`/blog/${meta.slug}`}
        datePublished={meta.datePublished}
        dateModified={meta.dateModified}
        authorName={meta.author?.name}
        tags={meta.tags}
        jsonLd={[schemaPerson, schemaOrganization, schemaImage, schemaBlogPosting, schemaBreadcrumb, schemaItemList, schemaFAQ]}
      />

      {/* Article */}
      <article className="prose prose-neutral dark:prose-invert mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <header className="not-prose mb-12">

          {/* Fil d'Ariane 4 niveaux */}
          <nav aria-label="Fil d'Ariane" className="text-sm mb-6">
            <Link to="/" className="text-neutral-500 hover:text-neutral-700 dark:text-neutral-400">
              Accueil
            </Link>
            <span className="mx-2 text-neutral-400" aria-hidden>›</span>
            <Link to="/blog/" className="text-neutral-500 hover:text-neutral-700 dark:text-neutral-400">
              Blog
            </Link>
            <span className="mx-2 text-neutral-400" aria-hidden>›</span>
            <Link
              to="/blog/?category=neurosciences"
              className="text-neutral-500 hover:text-neutral-700 dark:text-neutral-400"
            >
              Neurosciences
            </Link>
            <span className="mx-2 text-neutral-400" aria-hidden>›</span>
            <span aria-current="page" className="text-neutral-700 dark:text-neutral-300 inline-block max-w-full truncate align-bottom">
              {meta.title}
            </span>
          </nav>

          {/* Titre principal */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 dark:text-white mb-4 leading-tight">
            {meta.title}
          </h1>

          {/* Description */}
          <p className="text-lg sm:text-xl text-neutral-600 dark:text-neutral-300 mb-6 leading-relaxed">
            {meta.description}
          </p>

          {/* Métadonnées */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-500 dark:text-neutral-400 mb-8">
            <span>par {meta.author.name}</span>
            <span className="hidden sm:inline text-neutral-400" aria-hidden>•</span>
            <span>{meta.readingTime} de lecture</span>
            <span className="hidden sm:inline text-neutral-400" aria-hidden>•</span>
            <time dateTime={meta.datePublished}>
              {new Date(meta.datePublished).toLocaleDateString("fr-FR", { timeZone: "UTC",
                day: "2-digit",
                month: "long",
                year: "numeric"
              })}
            </time>
            <span className="hidden sm:inline text-neutral-400" aria-hidden>•</span>
            <time dateTime={meta.dateModified} className="text-xs">
              Mis à jour le {new Date(meta.dateModified).toLocaleDateString("fr-FR", { timeZone: "UTC" })}
            </time>
            <span className="hidden sm:inline text-neutral-400" aria-hidden>•</span>
            <div className="flex flex-wrap gap-1">
              {meta.tags.map((tag, i) => (
                <span key={tag} className="text-indigo-600 dark:text-indigo-400">
                  #{tag}{i < meta.tags.length - 1 && " "}
                </span>
              ))}
            </div>
          </div>

          {/* Signal de fraîcheur (GEO) */}
          <div className="text-xs text-neutral-500 dark:text-neutral-500 mt-2 mb-6">
            Version {meta.version}, {meta.verifiedDate} | 35 sources vérifiées, 1973-2025
          </div>

          {/* Image de couverture */}
          {meta.cover && (
            <div className="rounded-xl overflow-hidden shadow-lg">
              <img
                src={`${meta.cover}.webp`}
                alt="Illustration de la neuroplasticité : cerveau stylisé dont les connexions entre neurones s'illuminent et se renforcent pendant un apprentissage"
                width={1600}
                height={900}
                className="w-full h-auto rounded-2xl"
                loading="eager"
                decoding="async"
              />
            </div>
          )}
        </header>

        {/* Contenu principal */}
        <div className="mt-10">

          {/* Introduction (lead) */}
          <p className="lead">
            La <strong>neuroplasticité</strong>, ou plasticité cérébrale, est la capacité du cerveau à se modifier quand on apprend, qu'on s'entraîne ou qu'on récupère d'une lésion. Elle dure toute la vie. Mais elle n'a rien de magique, et on lui prête beaucoup de pouvoirs qu'elle n'a pas.
          </p>

          <div className="not-prose my-8 bg-emerald-50 dark:bg-emerald-950/30 p-5 rounded-lg border-l-4 border-emerald-500">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide mb-2">Réponse rapide</p>
            <p className="text-emerald-900 dark:text-emerald-100 text-sm leading-relaxed">
              <strong>En bref :</strong> la neuroplasticité désigne les changements du cerveau liés à l'expérience : des connexions entre neurones se renforcent, d'autres s'affaiblissent. Elle ralentit avec l'âge sans disparaître. Pour mieux apprendre, les pratiques les plus solides sont de se tester, d'espacer ses révisions, de bouger et de bien dormir.
            </p>
            <p className="text-emerald-700 dark:text-emerald-300 text-xs mt-2">
              <strong>Sources :</strong> Pascual-Leone, <em>Annual Review of Neuroscience</em>, 2005 ; Woollett et Maguire, <em>Current Biology</em>, 2011 ; Dunlosky, <em>Psychological Science in the Public Interest</em>, 2013.
            </p>
          </div>

          <h2 id="definition">Qu'est-ce que la neuroplasticité ? Définition</h2>
          <p>
            <strong>La neuroplasticité est la capacité du système nerveux à modifier son fonctionnement et ses connexions sous l'effet de l'expérience, de l'apprentissage ou d'une lésion.</strong> « Plasticité cérébrale » et « plasticité neuronale » sont employées dans le même sens. Le mot vient de l'idée de matière plastique : qui change de forme et garde la nouvelle.
          </p>
          <p>
            L'idée n'est pas récente. Dès 1890, le psychologue américain William James parle de plasticité pour expliquer les habitudes. À la fin des années 1940, Jerzy Konorski et Donald Hebb défendent l'idée que l'apprentissage modifie les contacts entre neurones. L'imagerie a ensuite permis d'observer des changements chez des personnes en bonne santé.
          </p>
          <div className="not-prose my-6 bg-indigo-50 dark:bg-indigo-950/30 p-5 rounded-lg border border-indigo-200 dark:border-indigo-800">
            <p className="text-base font-semibold text-indigo-900 dark:text-indigo-100 mb-2">Neuroplasticité ou neurogenèse ?</p>
            <p className="text-sm text-indigo-900 dark:text-indigo-100">
              La neurogenèse est la naissance de nouveaux neurones. Chez l'adulte, son existence dans l'hippocampe est débattue : une étude de 2018 n'en trouve pas de trace, une autre la même année conclut l'inverse, et des cellules capables d'en produire ont été identifiées en 2025. La neuroplasticité, elle, passe surtout par les connexions entre neurones déjà présents.
            </p>
          </div>

          <h2 id="mecanismes">Que se passe-t-il dans le cerveau quand on apprend ?</h2>
          <p>
            Trois niveaux de changement se combinent, du plus rapide au plus lent.
          </p>
          <ul>
            <li><strong>Les synapses se renforcent ou s'affaiblissent.</strong> En 1973, Tim Bliss et Terje Lømo montrent, chez le lapin anesthésié, qu'une stimulation répétée rend un contact entre neurones plus efficace pendant des heures. C'est la potentialisation à long terme.</li>
            <li><strong>Les réseaux se coordonnent autrement.</strong> Des connexions existantes sont davantage utilisées, et de nouvelles peuvent s'établir ensuite.</li>
            <li><strong>La structure peut changer.</strong> L'IRM détecte parfois une variation de la matière grise ou de la matière blanche après un long apprentissage.</li>
          </ul>
          <p>
            Le premier niveau est détaillé dans notre article sur <Link to="/blog/plasticite-synaptique-apprentissage-cerveau/" className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2">la plasticité synaptique et la mémoire</Link>. Une protéine, le BDNF, participe à ces remaniements ; nous expliquons ailleurs <Link to="/blog/bdnf-augmenter-naturellement-neurosciences/" className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2">ce que l’on sait vraiment du BDNF</Link>.
          </p>
          <p>
            Une précision compte pour la suite. Quand l'IRM montre une zone « plus grande », elle ne dit pas pourquoi : neurones, connexions, cellules de soutien ou vaisseaux peuvent être en cause (Zatorre, 2012).
          </p>

          <h2 id="exemples">Quels sont les exemples de neuroplasticité les mieux connus ?</h2>
          <div className="not-prose my-6 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-sm text-left border-collapse">
              <caption className="sr-only">Quatre exemples de neuroplasticité chez l'humain, avec le résultat observé et la limite de chaque étude</caption>
              <thead>
                <tr className="border-b border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100">
                  <th scope="col" className="py-2 pr-3 font-semibold">Exemple</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Ce qui a été observé</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">À garder en tête</th>
                </tr>
              </thead>
              <tbody className="text-neutral-700 dark:text-neutral-300">
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Chauffeurs de taxi londoniens</th>
                  <td className="py-2 pr-3">L'hippocampe postérieur grossit chez ceux qui réussissent l'examen, après quatre ans d'apprentissage des rues</td>
                  <td className="py-2 pr-3">Aucun changement chez ceux qui échouent</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Jonglage</th>
                  <td className="py-2 pr-3">De la matière grise en plus dans une aire visuelle du mouvement, chez des jeunes puis chez des seniors</td>
                  <td className="py-2 pr-3">Certaines hausses sont temporaires</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Piano</th>
                  <td className="py-2 pr-3">La zone motrice des doigts exercés s'élargit en cinq jours, à deux heures par jour</td>
                  <td className="py-2 pr-3">Mesure de l'activité, pas de la taille du cerveau</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Langue étrangère</th>
                  <td className="py-2 pr-3">La matière blanche évolue pendant neuf mois de cours intensifs de chinois</td>
                  <td className="py-2 pr-3">11 apprenants seulement</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="not-prose my-6 bg-teal-50 dark:bg-teal-950/30 p-5 rounded-lg border border-teal-200 dark:border-teal-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-teal-600 dark:text-teal-400 leading-none">4 ans</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-teal-900 dark:text-teal-100">
                  d'apprentissage des rues de Londres : l'hippocampe postérieur, utile pour se repérer, a grossi chez les candidats devenus chauffeurs de taxi, mais pas chez ceux qui ont échoué ni chez les autres participants.
                </p>
                <p className="text-xs text-teal-600 dark:text-teal-400 mt-1">
                  Woollett et Maguire, University College London, <em>Current Biology</em>, 2011
                </p>
              </div>
            </div>
          </div>
          <p>
            Cette étude est précieuse, car elle suit les mêmes personnes avant et après. En 2000, Eleanor Maguire (University College London, Royaume-Uni) avait déjà comparé des chauffeurs à d'autres adultes. L'arrière de leur hippocampe était plus grand, mais l'avant était plus petit : gagner d'un côté n'est pas gagner partout.
          </p>

          <h3>Pourquoi le cerveau ne grossit-il pas à chaque apprentissage ?</h3>
          <p>
            Si chaque compétence ajoutait du volume, le crâne n'y suffirait pas. En 2017, l'équipe d'Elisabeth Wenger et Martin Lövdén a proposé un modèle en deux temps : une expansion au début, puis un retour partiel ou complet vers le volume de départ, une fois les circuits utiles sélectionnés. Un cerveau qui a appris n'est donc pas forcément un cerveau plus gros.
          </p>

          <h2 id="exercices">Quels exercices aident vraiment à apprendre ?</h2>
          <p>
            On cherche souvent des « exercices de neuroplasticité ». Le terme peut tromper : aucun exercice n'augmente la plasticité en général. En revanche, certaines pratiques améliorent nettement l'apprentissage ou la mémoire. En voici cinq, de la plus directe à la plus large.
          </p>

          <h3>1. Se tester plutôt que relire</h3>
          <p>
            Henry Roediger et Jeffrey Karpicke (Washington University, États-Unis) ont comparé deux groupes d'étudiants : les uns relisent un texte, les autres le restituent de mémoire. Cinq minutes après, la relecture gagne. Une semaine plus tard, ceux qui se sont testés retiennent nettement plus. Une grande revue de 2013 classe d'ailleurs la relecture et le surlignage parmi les méthodes peu utiles.
          </p>
          <p>
            <strong>En pratique :</strong> fermez le livre et écrivez ce dont vous vous souvenez, puis vérifiez. Nous résumons l'expérience <a href="https://www.youtube.com/shorts/oAbCExGlWPo" className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2" target="_blank" rel="noopener noreferrer">en 26 secondes sur notre chaîne YouTube</a>.
          </p>

          <h3>2. Espacer ses révisions</h3>
          <div className="not-prose my-6 bg-indigo-50 dark:bg-indigo-950/30 p-5 rounded-lg border border-indigo-200 dark:border-indigo-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 leading-none">317</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">
                  expériences réunies dans une synthèse : répartir l'apprentissage dans le temps aide à retenir, et le bon intervalle s'allonge avec la durée pendant laquelle on veut se souvenir.
                </p>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                  Cepeda et al., <em>Psychological Bulletin</em>, 2006
                </p>
              </div>
            </div>
          </div>
          <p>
            Un essai mené ensuite auprès de plus de 1 350 personnes donne un ordre de grandeur. Pour un examen dans une semaine, l'écart idéal entre deux révisions est d'environ 20 à 40 % de ce délai, soit un à trois jours. Pour retenir un an, il est plutôt de 5 à 10 %, soit trois à cinq semaines.
          </p>

          <h3>3. Bouger régulièrement</h3>
          <p>
            Une synthèse de 2025, qui couvre 2 724 essais, conclut que l'exercice améliore la cognition, la mémoire et les fonctions exécutives, avec des effets faibles à modérés. Chez les plus de 50 ans, les bénéfices apparaissent surtout avec des séances de 45 à 60 minutes, d'intensité au moins modérée (Northey, 2018).
          </p>
          <div className="not-prose my-6 bg-teal-50 dark:bg-teal-950/30 p-5 rounded-lg border border-teal-200 dark:border-teal-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-teal-600 dark:text-teal-400 leading-none">+2 %</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-teal-900 dark:text-teal-100">
                  de volume de l'hippocampe après un an de marche régulière, dans un essai mené auprès de 120 personnes âgées. Dans le groupe de comparaison, ce volume a diminué.
                </p>
                <p className="text-xs text-teal-600 dark:text-teal-400 mt-1">
                  Erickson et al., <em>PNAS</em>, 2011
                </p>
              </div>
            </div>
          </div>

          <h3>4. Dormir après avoir appris</h3>
          <p>
            Pendant le sommeil, en particulier le sommeil lent profond, le cerveau réactive des souvenirs récents, ce qui aide à les stabiliser (Rasch et Born, 2013). L'ampleur de cet avantage est discutée : dans une étude de 2022, il était visible après 12 heures, mais plus après 24 heures. Dormir assez reste un bon choix, pour la mémoire comme pour l'attention. Voir nos <Link to="/blog/sommeil-reparateur-7-strategies-validees/" className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2">stratégies pour un sommeil réparateur</Link>.
          </p>

          <h3>5. Apprendre une vraie compétence</h3>
          <p>
            Une langue, un instrument, la danse, le dessin : le cerveau change là où on le fait travailler. Choisissez une activité qui vous plaît, assez difficile pour que vous fassiez des erreurs, et pratiquez souvent. C'est moins spectaculaire que d'écrire de la main gauche ou de changer de trajet, mais vous y gagnez au moins une compétence.
          </p>

          <div className="not-prose my-8 bg-indigo-50 dark:bg-indigo-950/30 p-6 rounded-xl border border-indigo-200 dark:border-indigo-800 text-center">
            <p className="text-lg font-bold text-indigo-900 dark:text-indigo-100 mb-2">Pratiquer un peu, mais souvent</p>
            <p className="text-sm text-indigo-800 dark:text-indigo-200 mb-4">
              Notre outil gratuit vous aide à suivre une nouvelle habitude jour après jour.
            </p>
            <Link
              to="/habit-tracker/"
              className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-lg text-sm transition-colors"
            >
              Ouvrir le Habit Tracker
            </Link>
          </div>

          <h3>Et la méditation, les jeux cérébraux, les compléments ?</h3>
          <ul>
            <li><strong>Méditation :</strong> en 2011, une étude sur 16 personnes a fait croire que huit semaines suffisaient à densifier la matière grise de l'hippocampe. En 2022, deux essais réunissant 218 participants n'ont trouvé aucun changement de structure. La méditation peut avoir d'autres intérêts, mais cet argument ne tient plus.</li>
            <li><strong>Jeux d'entraînement cérébral :</strong> on progresse au jeu, peu dans la vie quotidienne (Simons, 2016).</li>
            <li><strong>Compléments alimentaires :</strong> nous n'en recommandons aucun pour « stimuler la plasticité ». Demandez l'avis d'un professionnel de santé avant d'en prendre.</li>
          </ul>

          <h2 id="age">Jusqu'à quel âge le cerveau reste-t-il plastique ?</h2>
          <p>
            Toute la vie. L'idée d'un cerveau figé à 25 ans est fausse. Dans l'étude de Janina Boyke, des seniors ont appris à jongler et leur cerveau a changé dans la même aire visuelle que celui des jeunes. Ils y arrivaient toutefois moins bien : la plasticité diminue, elle ne s'éteint pas.
          </p>
          <p>
            Certaines fonctions ont en revanche une période favorable. La vision se met en place dans l'enfance, pendant une <strong>période critique</strong> décrite en détail par Takao Hensch. Pour la grammaire d'une langue étrangère, une étude de 2018 portant sur près de 670 000 personnes situe le déclin vers 17 ans, bien plus tard qu'on ne le pensait. Après cet âge, on peut toujours apprendre une langue ; atteindre le niveau d'un natif devient plus rare.
          </p>
          <p>
            Croire que l'on peut progresser aide-t-il ? C'est la question posée par <Link to="/blog/mindset-de-croissance-psychologie-dweck/" className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2">l’état d’esprit de croissance étudié par Carol Dweck</Link>, dont les effets sont eux aussi plus modestes qu'on ne le dit.
          </p>

          <h2 id="applications">Comment la neuroplasticité est-elle utilisée en médecine ?</h2>

          <h3>La rééducation après un AVC</h3>
          <p>
            La thérapie par contrainte induite, issue des travaux d'Edward Taub (université d'Alabama à Birmingham, États-Unis), consiste à limiter l'usage de la main valide pour faire travailler intensément l'autre. Elle s'adresse à des personnes qui ont gardé une partie des mouvements de la main et du poignet.
          </p>
          <p>
            Dans l'essai EXCITE, mené auprès de 222 patients trois à neuf mois après leur AVC, deux semaines de ce programme ont amélioré l'usage du bras davantage que les soins habituels. Une revue Cochrane de 2015 est plus réservée : la motricité progresse, mais le handicap au quotidien n'est pas réduit de façon convaincante. Le choix d'une rééducation se fait avec l'équipe soignante.
          </p>

          <h3>Stress, douleur et troubles du neurodéveloppement</h3>
          <p>
            La plasticité n'est pas toujours favorable. Chez l'animal, un stress prolongé remanie les neurones de l'hippocampe, de l'amygdale et du cortex préfrontal (McEwen, 2016). Chez l'humain, le lien est moins direct. La douleur du membre fantôme, longtemps présentée comme une plasticité qui tourne mal, est elle aussi rediscutée : elle va plutôt de pair avec une représentation préservée de la main absente (Kikkert, 2018).
          </p>
          <p>
            Cette plasticité intéresse aussi la recherche sur les troubles du neurodéveloppement. Le magazine Neuro & Psycho détaille <a href="https://www.neuroetpsycho.com/rigidite-neuronale-et-autisme-une-nouvelle-piste-therapeutique/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2">comment la stimulation cérébrale pourrait assouplir la rigidité neuronale observée dans l'autisme</a>.
          </p>

          <h2 id="limites">Peut-on vraiment « reprogrammer » son cerveau ?</h2>
          <p>
            Pas au sens propre. On peut apprendre, changer une habitude, récupérer en partie une fonction. Mais ces changements sont progressifs, liés à ce que l'on pratique, et limités par l'âge, la génétique et la santé.
          </p>
          <p>
            L'idée même que le cerveau se « réorganise » est débattue. En 1984, Michael Merzenich (université de Californie à San Francisco, États-Unis) montre chez des singes amputés d'un doigt que la zone correspondante du cortex répond désormais aux doigts voisins. L'expérience est devenue un symbole. En 2023, Tamar Makin et John Krakauer proposent une autre lecture : le cortex ne prendrait pas un nouveau rôle, il renforcerait des capacités déjà présentes.
          </p>
          <p>
            La nuance est utile au quotidien. Votre cerveau n'est ni figé, ni malléable à volonté. Il progresse dans ce qu'on lui fait faire, à condition d'y revenir.
          </p>

          {/* À RETENIR */}
          <div className="not-prose my-8 bg-neutral-50 dark:bg-neutral-800/60 p-6 rounded-xl border border-neutral-200 dark:border-neutral-700">
            <h2 id="a-retenir" className="text-xl font-bold text-neutral-900 dark:text-white mb-4">À retenir</h2>
            <ul className="space-y-2 text-sm text-neutral-800 dark:text-neutral-200 list-disc list-inside">
              <li><strong>Définition :</strong> la neuroplasticité, ou plasticité cérébrale, est la capacité du cerveau à changer avec l'expérience.</li>
              <li><strong>Exemples :</strong> chauffeurs de taxi, jongleurs, pianistes et apprenants en langue montrent des changements mesurables.</li>
              <li><strong>Âge :</strong> elle diminue mais dure toute la vie, avec des périodes favorables pour certaines fonctions.</li>
              <li><strong>Pratiques utiles :</strong> se tester, espacer, bouger, dormir et apprendre une vraie compétence.</li>
              <li><strong>Prudence :</strong> « reprogrammer son cerveau » en quelques semaines est une promesse, pas un résultat scientifique.</li>
            </ul>
          </div>

          {/* FAQ enrichie */}
          <h2 id="faq">Questions fréquentes sur la neuroplasticité</h2>

          <div className="not-prose space-y-4">
            {faqData.map((faq, index) => (
              <details key={index} className="bg-neutral-50 dark:bg-neutral-800 p-5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-indigo-300 dark:hover:border-indigo-600 transition-colors">
                <summary className="font-semibold cursor-pointer text-base text-neutral-900 dark:text-neutral-100">
                  {faq.question}
                </summary>
                <p className="mt-4 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>

          {/* Sources scientifiques */}
          <h2 id="sources">Sources scientifiques</h2>

          <ol className="not-prose text-sm space-y-2 text-neutral-600 dark:text-neutral-400 [overflow-wrap:anywhere]">
            <li>
              [1] Berlucchi G, Buchtel HA. Neuronal plasticity: historical roots and evolution of meaning. <em>Experimental Brain Research</em>. 2009;192:307-319. DOI : <a href="https://doi.org/10.1007/s00221-008-1611-6" className="underline" target="_blank" rel="noopener noreferrer">10.1007/s00221-008-1611-6</a>
            </li>
            <li>
              [2] Fuchs E, Flügge G. Adult neuroplasticity: more than 40 years of research. <em>Neural Plasticity</em>. 2014;2014:541870. DOI : <a href="https://doi.org/10.1155/2014/541870" className="underline" target="_blank" rel="noopener noreferrer">10.1155/2014/541870</a>
            </li>
            <li>
              [3] Pascual-Leone A et al. The plastic human brain cortex. <em>Annual Review of Neuroscience</em>. 2005;28:377-401. DOI : <a href="https://doi.org/10.1146/annurev.neuro.27.070203.144216" className="underline" target="_blank" rel="noopener noreferrer">10.1146/annurev.neuro.27.070203.144216</a>
            </li>
            <li>
              [4] Bliss TVP, Lømo T. Long-lasting potentiation of synaptic transmission in the dentate area of the anaesthetized rabbit. <em>Journal of Physiology</em>. 1973;232:331-356. DOI : <a href="https://doi.org/10.1113/jphysiol.1973.sp010273" className="underline" target="_blank" rel="noopener noreferrer">10.1113/jphysiol.1973.sp010273</a>
            </li>
            <li>
              [5] Zatorre RJ, Fields RD, Johansen-Berg H. Plasticity in gray and white: neuroimaging changes in brain structure during learning. <em>Nature Neuroscience</em>. 2012;15:528-536. DOI : <a href="https://doi.org/10.1038/nn.3045" className="underline" target="_blank" rel="noopener noreferrer">10.1038/nn.3045</a>
            </li>
            <li>
              [6] Maguire EA et al. Navigation-related structural change in the hippocampi of taxi drivers. <em>PNAS</em>. 2000;97:4398-4403. DOI : <a href="https://doi.org/10.1073/pnas.070039597" className="underline" target="_blank" rel="noopener noreferrer">10.1073/pnas.070039597</a>
            </li>
            <li>
              [7] Woollett K, Maguire EA. Acquiring “the Knowledge” of London's layout drives structural brain changes. <em>Current Biology</em>. 2011;21:2109-2114. DOI : <a href="https://doi.org/10.1016/j.cub.2011.11.018" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.cub.2011.11.018</a>
            </li>
            <li>
              [8] Draganski B et al. Neuroplasticity: changes in grey matter induced by training. <em>Nature</em>. 2004;427:311-312. DOI : <a href="https://doi.org/10.1038/427311a" className="underline" target="_blank" rel="noopener noreferrer">10.1038/427311a</a>
            </li>
            <li>
              [9] Boyke J et al. Training-induced brain structure changes in the elderly. <em>Journal of Neuroscience</em>. 2008;28:7031-7035. DOI : <a href="https://doi.org/10.1523/JNEUROSCI.0742-08.2008" className="underline" target="_blank" rel="noopener noreferrer">10.1523/JNEUROSCI.0742-08.2008</a>
            </li>
            <li>
              [10] Pascual-Leone A et al. Modulation of muscle responses evoked by transcranial magnetic stimulation during the acquisition of new fine motor skills. <em>Journal of Neurophysiology</em>. 1995;74:1037-1045. DOI : <a href="https://doi.org/10.1152/jn.1995.74.3.1037" className="underline" target="_blank" rel="noopener noreferrer">10.1152/jn.1995.74.3.1037</a>
            </li>
            <li>
              [11] Schlegel AA, Rudelson JJ, Tse PU. White matter structure changes as adults learn a second language. <em>Journal of Cognitive Neuroscience</em>. 2012;24:1664-1670. DOI : <a href="https://doi.org/10.1162/jocn_a_00240" className="underline" target="_blank" rel="noopener noreferrer">10.1162/jocn_a_00240</a>
            </li>
            <li>
              [12] Wenger E et al. Expansion and renormalization of human brain structure during skill acquisition. <em>Trends in Cognitive Sciences</em>. 2017;21:930-939. DOI : <a href="https://doi.org/10.1016/j.tics.2017.09.008" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.tics.2017.09.008</a>
            </li>
            <li>
              [13] Roediger HL, Karpicke JD. Test-enhanced learning: taking memory tests improves long-term retention. <em>Psychological Science</em>. 2006;17:249-255. DOI : <a href="https://doi.org/10.1111/j.1467-9280.2006.01693.x" className="underline" target="_blank" rel="noopener noreferrer">10.1111/j.1467-9280.2006.01693.x</a>
            </li>
            <li>
              [14] Dunlosky J et al. Improving students' learning with effective learning techniques. <em>Psychological Science in the Public Interest</em>. 2013;14:4-58. DOI : <a href="https://doi.org/10.1177/1529100612453266" className="underline" target="_blank" rel="noopener noreferrer">10.1177/1529100612453266</a>
            </li>
            <li>
              [15] Cepeda NJ et al. Distributed practice in verbal recall tasks: a review and quantitative synthesis. <em>Psychological Bulletin</em>. 2006;132:354-380. DOI : <a href="https://doi.org/10.1037/0033-2909.132.3.354" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0033-2909.132.3.354</a>
            </li>
            <li>
              [16] Cepeda NJ et al. Spacing effects in learning: a temporal ridgeline of optimal retention. <em>Psychological Science</em>. 2008;19:1095-1102. DOI : <a href="https://doi.org/10.1111/j.1467-9280.2008.02209.x" className="underline" target="_blank" rel="noopener noreferrer">10.1111/j.1467-9280.2008.02209.x</a>
            </li>
            <li>
              [17] Erickson KI et al. Exercise training increases size of hippocampus and improves memory. <em>PNAS</em>. 2011;108:3017-3022. DOI : <a href="https://doi.org/10.1073/pnas.1015950108" className="underline" target="_blank" rel="noopener noreferrer">10.1073/pnas.1015950108</a>
            </li>
            <li>
              [18] Northey JM et al. Exercise interventions for cognitive function in adults older than 50. <em>British Journal of Sports Medicine</em>. 2018;52:154-160. DOI : <a href="https://doi.org/10.1136/bjsports-2016-096587" className="underline" target="_blank" rel="noopener noreferrer">10.1136/bjsports-2016-096587</a>
            </li>
            <li>
              [19] Singh B et al. Effectiveness of exercise for improving cognition, memory and executive function. <em>British Journal of Sports Medicine</em>. 2025;59:866-876. DOI : <a href="https://doi.org/10.1136/bjsports-2024-108589" className="underline" target="_blank" rel="noopener noreferrer">10.1136/bjsports-2024-108589</a>
            </li>
            <li>
              [20] Rasch B, Born J. About sleep's role in memory. <em>Physiological Reviews</em>. 2013;93:681-766. DOI : <a href="https://doi.org/10.1152/physrev.00032.2012" className="underline" target="_blank" rel="noopener noreferrer">10.1152/physrev.00032.2012</a>
            </li>
            <li>
              [21] Zhang J, Whitehurst LN, Mednick SC. The role of sleep for episodic memory consolidation: stabilizing or rescuing? <em>Neurobiology of Learning and Memory</em>. 2022;191:107621. DOI : <a href="https://doi.org/10.1016/j.nlm.2022.107621" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.nlm.2022.107621</a>
            </li>
            <li>
              [22] Hölzel BK et al. Mindfulness practice leads to increases in regional brain gray matter density. <em>Psychiatry Research: Neuroimaging</em>. 2011;191:36-43. DOI : <a href="https://doi.org/10.1016/j.pscychresns.2010.08.006" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.pscychresns.2010.08.006</a>
            </li>
            <li>
              [23] Kral TRA et al. Absence of structural brain changes from mindfulness-based stress reduction. <em>Science Advances</em>. 2022;8:eabk3316. DOI : <a href="https://doi.org/10.1126/sciadv.abk3316" className="underline" target="_blank" rel="noopener noreferrer">10.1126/sciadv.abk3316</a>
            </li>
            <li>
              [24] Simons DJ et al. Do “brain-training” programs work? <em>Psychological Science in the Public Interest</em>. 2016;17:103-186. DOI : <a href="https://doi.org/10.1177/1529100616661983" className="underline" target="_blank" rel="noopener noreferrer">10.1177/1529100616661983</a>
            </li>
            <li>
              [25] Hensch TK. Critical period plasticity in local cortical circuits. <em>Nature Reviews Neuroscience</em>. 2005;6:877-888. DOI : <a href="https://doi.org/10.1038/nrn1787" className="underline" target="_blank" rel="noopener noreferrer">10.1038/nrn1787</a>
            </li>
            <li>
              [26] Hartshorne JK, Tenenbaum JB, Pinker S. A critical period for second language acquisition. <em>Cognition</em>. 2018;177:263-277. DOI : <a href="https://doi.org/10.1016/j.cognition.2018.04.007" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.cognition.2018.04.007</a>
            </li>
            <li>
              [27] Sorrells SF et al. Human hippocampal neurogenesis drops sharply in children to undetectable levels in adults. <em>Nature</em>. 2018;555:377-381. DOI : <a href="https://doi.org/10.1038/nature25975" className="underline" target="_blank" rel="noopener noreferrer">10.1038/nature25975</a>
            </li>
            <li>
              [28] Boldrini M et al. Human hippocampal neurogenesis persists throughout aging. <em>Cell Stem Cell</em>. 2018;22:589-599. DOI : <a href="https://doi.org/10.1016/j.stem.2018.03.015" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.stem.2018.03.015</a>
            </li>
            <li>
              [29] Dumitru I et al. Identification of proliferating neural progenitors in the adult human hippocampus. <em>Science</em>. 2025;389:58-63. DOI : <a href="https://doi.org/10.1126/science.adu9575" className="underline" target="_blank" rel="noopener noreferrer">10.1126/science.adu9575</a>
            </li>
            <li>
              [30] Wolf SL et al. Effect of constraint-induced movement therapy on upper extremity function 3 to 9 months after stroke. <em>JAMA</em>. 2006;296:2095-2104. DOI : <a href="https://doi.org/10.1001/jama.296.17.2095" className="underline" target="_blank" rel="noopener noreferrer">10.1001/jama.296.17.2095</a>
            </li>
            <li>
              [31] Corbetta D et al. Constraint-induced movement therapy for upper extremities in people with stroke. <em>Cochrane Database of Systematic Reviews</em>. 2015:CD004433. DOI : <a href="https://doi.org/10.1002/14651858.CD004433.pub3" className="underline" target="_blank" rel="noopener noreferrer">10.1002/14651858.CD004433.pub3</a>
            </li>
            <li>
              [32] Merzenich MM et al. Somatosensory cortical map changes following digit amputation in adult monkeys. <em>Journal of Comparative Neurology</em>. 1984;224:591-605. DOI : <a href="https://doi.org/10.1002/cne.902240408" className="underline" target="_blank" rel="noopener noreferrer">10.1002/cne.902240408</a>
            </li>
            <li>
              [33] Makin TR, Krakauer JW. Against cortical reorganisation. <em>eLife</em>. 2023;12:e84716. DOI : <a href="https://doi.org/10.7554/eLife.84716" className="underline" target="_blank" rel="noopener noreferrer">10.7554/eLife.84716</a>
            </li>
            <li>
              [34] Kikkert S et al. Reaffirming the link between chronic phantom limb pain and maintained missing hand representation. <em>Cortex</em>. 2018;106:174-184. DOI : <a href="https://doi.org/10.1016/j.cortex.2018.05.013" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.cortex.2018.05.013</a>
            </li>
            <li>
              [35] McEwen BS, Nasca C, Gray JD. Stress effects on neuronal structure: hippocampus, amygdala, and prefrontal cortex. <em>Neuropsychopharmacology</em>. 2016;41:3-23. DOI : <a href="https://doi.org/10.1038/npp.2015.171" className="underline" target="_blank" rel="noopener noreferrer">10.1038/npp.2015.171</a>
            </li>
          </ol>

          {/* Navigation articles connexes */}
          <div className="not-prose my-12 p-6 bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-800 dark:to-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-700">
            <h3 className="text-lg font-semibold mb-4 text-neutral-900 dark:text-neutral-100">
              À lire aussi
            </h3>
            <p className="mb-4 text-neutral-600 dark:text-neutral-400">
              D'autres articles pour comprendre le cerveau et l'apprentissage.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/blog/neuro-dopamine-routine/" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                Optimiser la dopamine
              </Link>
              <span className="text-neutral-400">•</span>
              <Link to="/blog/rumination-mentale-pensees-obsessionnelles/" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                Maîtriser la rumination mentale
              </Link>
              <span className="text-neutral-400">•</span>
              <Link to="/blog/attention-fragmentee-concentration-numerique/" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                Restaurer l'attention profonde
              </Link>
              <span className="text-neutral-400">•</span>
              <Link to="/blog/lumiere-naturelle-cerveau-sommeil-sante-mentale/" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                Lumière naturelle et cerveau
              </Link>
              <span className="text-neutral-400">•</span>
              <Link to="/blog/systeme-limbique-cerveau-emotionnel/" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                Le système limbique
              </Link>
              <span className="text-neutral-400">•</span>
              <Link to="/blog/plasticite-synaptique-apprentissage-cerveau/" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                Plasticité synaptique
              </Link>
              <span className="text-neutral-400">•</span>
              <Link to="/blog/syndrome-imposteur-solutions/" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                Syndrome de l'imposteur
              </Link>
              <span className="text-neutral-400">•</span>
              <Link to="/ressources/" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                Guides d'optimisation cérébrale
              </Link>
              <span className="text-neutral-400">•</span>
              <Link to="/#newsletter" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                Newsletter neurosciences
              </Link>
            </div>
          </div>

        </div>
      </article>
    </>
  );
}