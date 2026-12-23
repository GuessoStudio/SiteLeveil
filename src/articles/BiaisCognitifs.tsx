// src/articles/BiaisCognitifs.tsx
// Article optimisé SEO 2026 avec schemas JSON-LD complets
// Optimisé pour : Featured Snippets, Rich Results, E-E-A-T, GEO
// Auteur : Guesso | L'Éveil Mental
// Dernière mise à jour : 22 décembre 2026 (sources vérifiées, tableau, biais de normalité)

import { useState } from "react";
import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import EmailCaptureModal from "../components/EmailCaptureModal";

// ==================== MÉTADONNÉES ====================

const meta = {
  slug: "biais-cognitifs-liste-psychologie",
  title: "Biais cognitif : définition, liste et 13 exemples concrets",
  description: "Biais cognitif : définition simple, tableau de 13 exemples (confirmation, ancrage, disponibilité, normalité), limites des études et moyens de les réduire.",
  cover: "/images/articles/biais-cognitifs-liste-psychologie-cover",
  datePublished: "2026-06-22T08:00:00+01:00",
  dateModified: "2026-12-22T08:00:00+01:00",
  tags: ["biais cognitifs", "biais de confirmation", "heuristiques", "biais de disponibilité", "biais de normalité", "Kahneman", "prise de décision"],
  author: {
    "@type": "Person",
    "name": "Guesso",
    "url": "https://leveilmental.fr/a-propos/"
  },
  category: "Psychologie",
  readingTime: "15 min",
  version: "3.0",
  verifiedDate: "Décembre 2026"
};

// ==================== FAQ DATA ====================

const faqData = [
  {
    question: "C'est quoi un biais cognitif ?",
    answer: "Un biais cognitif est un écart régulier et prévisible entre notre jugement et ce que donnerait un raisonnement fondé sur la logique ou les probabilités. Il vient souvent d'un raccourci mental utile, appliqué dans une situation où il fonctionne mal. Ce n'est ni une erreur au hasard, ni un manque d'intelligence."
  },
  {
    question: "Quels sont les principaux biais cognitifs ?",
    answer: "Parmi les plus étudiés figurent le biais de confirmation, l'ancrage, la disponibilité, la représentativité, l'aversion à la perte, le cadrage, l'excès de confiance, l'effet de halo, le biais du survivant, le biais rétrospectif, l'effet Dunning-Kruger, le biais d'optimisme et le biais de normalité. Il n'existe pas de classement officiel."
  },
  {
    question: "Quel est un exemple de biais cognitif dans la vie quotidienne ?",
    answer: "Un prix barré en est un bon exemple. Un pull affiché à 120 euros, puis soldé à 70, paraît une bonne affaire, même si tu ne l'aurais jamais acheté 70 euros sans l'étiquette d'origine. Le premier chiffre sert de repère à ton jugement : c'est l'effet d'ancrage, décrit par Tversky et Kahneman en 1974."
  },
  {
    question: "Quelle est la différence entre un biais cognitif et une distorsion cognitive ?",
    answer: "Un biais cognitif est une tendance générale du jugement, étudiée en psychologie de la décision. Une distorsion cognitive est un terme de thérapie cognitive : il désigne une façon de penser qui entretient la souffrance, par exemple tout voir en noir ou blanc. Les deux notions se recoupent parfois, mais elles n'ont pas le même usage."
  },
  {
    question: "Quelle est la différence entre un biais cognitif et un biais inconscient ?",
    answer: "Le biais inconscient, ou implicite, désigne surtout l'influence de stéréotypes sur notre jugement sans que nous en ayons conscience. Un biais cognitif est une notion plus large : il concerne toutes les erreurs régulières de jugement, y compris sur des nombres, des risques ou des souvenirs, sans lien avec un groupe social."
  },
  {
    question: "Qu'est-ce que le biais de normalité ?",
    answer: "Le biais de normalité est la tendance à sous-estimer la probabilité ou l'ampleur d'une catastrophe, parce que l'on s'attend à ce que tout continue comme d'habitude. Il est surtout décrit dans la gestion des crises : une alarme retentit, et chacun attend de voir si les autres bougent avant de sortir."
  },
  {
    question: "Quel biais fait aimer ce que l'on voit ou entend souvent ?",
    answer: "C'est l'effet de simple exposition, décrit par Robert Zajonc en 1968 : la répétition suffit souvent à rendre un visage, un mot ou une image plus agréable. L'effet a une limite. Une méta-analyse de 2017 montre qu'après de nombreuses répétitions, l'appréciation finit par redescendre, surtout pour les images."
  },
  {
    question: "Peut-on se débarrasser de ses biais cognitifs ?",
    answer: "Pas complètement, mais on peut en réduire certains. Une méta-analyse de 2025 trouve un effet faible mais réel des formations sur les tâches entraînées. Son effet sur les décisions de tous les jours reste à démontrer. Chercher activement ce qui pourrait nous donner tort fait partie des méthodes testées avec succès."
  }
];

// ==================== TABLEAU DES BIAIS ====================

const biais = [
  { id: "confirmation", nom: "Biais de confirmation", definition: "Chercher et retenir ce qui va dans le sens de ce que l'on croit déjà", exemple: "Ne remarquer que les retards d'un collègue jugé peu fiable", origine: "Wason, 1960" },
  { id: "ancrage", nom: "Biais d'ancrage", definition: "Se laisser guider par le premier chiffre vu, même sans rapport", exemple: "Trouver un prix bas parce qu'un prix barré l'accompagne", origine: "Tversky et Kahneman, 1974" },
  { id: "disponibilite", nom: "Biais de disponibilité", definition: "Juger fréquent ce qui vient facilement à l'esprit", exemple: "Craindre l'avion après un reportage sur un accident", origine: "Tversky et Kahneman, 1973" },
  { id: "representativite", nom: "Biais de représentativité", definition: "Juger probable ce qui ressemble au portrait type", exemple: "Croire qu'une personne discrète est forcément bibliothécaire", origine: "Tversky et Kahneman, 1974" },
  { id: "aversion-perte", nom: "Aversion à la perte", definition: "Donner plus de poids à une perte qu'à un gain de même montant", exemple: "Refuser de vendre un placement qui baisse", origine: "Kahneman et Tversky, 1979" },
  { id: "cadrage", nom: "Effet de cadrage", definition: "Changer d'avis selon la façon dont l'information est présentée", exemple: "Préférer « 75 % maigre » à « 25 % de matière grasse »", origine: "Tversky et Kahneman, 1981" },
  { id: "exces-confiance", nom: "Excès de confiance", definition: "Être plus sûr de soi que ses résultats ne le justifient", exemple: "Annoncer deux heures pour une tâche qui en prend six", origine: "Fischhoff et ses collègues, 1977" },
  { id: "halo", nom: "Effet de halo", definition: "Laisser une impression générale colorer tous les jugements", exemple: "Croire compétente une personne parce qu'elle est à l'aise à l'oral", origine: "Thorndike, 1920" },
  { id: "survivant", nom: "Biais du survivant", definition: "Ne regarder que les cas qui ont réussi", exemple: "Copier la routine des entrepreneurs célèbres", origine: "Wald, 1943" },
  { id: "retrospectif", nom: "Biais rétrospectif", definition: "Croire après coup que l'on savait déjà", exemple: "« J'étais sûr qu'ils allaient perdre »", origine: "Fischhoff, 1975" },
  { id: "dunning-kruger", nom: "Effet Dunning-Kruger", definition: "Mal évaluer son niveau quand on débute", exemple: "Se croire au-dessus de la moyenne après une heure de pratique", origine: "Kruger et Dunning, 1999" },
  { id: "optimisme", nom: "Biais d'optimisme", definition: "Se croire moins exposé que les autres aux malheurs", exemple: "« Ça n'arrive qu'aux autres »", origine: "Weinstein, 1980" },
  { id: "normalite", nom: "Biais de normalité", definition: "Sous-estimer une catastrophe parce que tout va bien d'habitude", exemple: "Finir son repas alors que l'alarme incendie sonne", origine: "Omer et Alon, 1994" }
];

// ==================== COMPOSANT ====================

export default function BiaisCognitifs() {
  // Capture d'email avant livraison du lead magnet. useState(false) est
  // deterministe : meme valeur au rendu SSG et au premier rendu client, donc
  // pas de mismatch d'hydratation.
  const [leadModalOpen, setLeadModalOpen] = useState(false);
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
    height: 675,
    caption: "Illustration conceptuelle des biais cognitifs : cerveau stylisé traversé de raccourcis lumineux déformant des trajectoires de pensée, métaphore des erreurs systématiques de jugement, fond sombre violet"
  };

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
      name: "Biais cognitif",
      description: "Écart régulier et prévisible du jugement par rapport à la logique ou aux probabilités, souvent lié à l'usage de raccourcis mentaux (heuristiques)"
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    keywords: meta.tags.join(", "),
    inLanguage: "fr-FR",
    articleSection: meta.category,
    wordCount: 3600
  };

  const schemaBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: site },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${site}/blog/` },
      { "@type": "ListItem", position: 3, name: "Psychologie", item: `${site}/blog/?category=psychologie` },
      { "@type": "ListItem", position: 4, name: meta.title, item: url }
    ]
  };

  const schemaItemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "13 exemples de biais cognitifs",
    description: "Treize biais cognitifs parmi les plus étudiés, avec leur définition et leur origine",
    numberOfItems: biais.length,
    itemListElement: biais.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: b.nom,
      description: `${b.definition} (${b.origine}).`
    }))
  };

  const schemaFAQ = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqData.map(item => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer }
    }))
  };

  // ==================== RENDU ====================

  return (
    <>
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

      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Fil d'Ariane */}
        <nav aria-label="Fil d'Ariane" className="text-xs text-neutral-500 dark:text-neutral-400 mb-6">
          <ol className="flex flex-wrap gap-1 items-center">
            <li><Link to="/" className="hover:underline">Accueil</Link></li>
            <li className="mx-1">›</li>
            <li><Link to="/blog/" className="hover:underline">Blog</Link></li>
            <li className="mx-1">›</li>
            <li><Link to="/blog/?category=psychologie" className="hover:underline">Psychologie</Link></li>
            <li className="mx-1">›</li>
            <li className="text-neutral-700 dark:text-neutral-300 truncate max-w-[200px]">Biais cognitifs</li>
          </ol>
        </nav>

        {/* Badge catégorie */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="inline-block bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
            Psychologie
          </span>
          <span className="inline-block bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 text-xs px-3 py-1 rounded-full">
            {meta.readingTime} de lecture
          </span>
        </div>

        {/* H1 */}
        <h1 className="text-3xl md:text-4xl font-black text-neutral-900 dark:text-neutral-100 leading-tight mb-3">
          {meta.title}
        </h1>

        {/* Signal fraîcheur */}
        <div className="text-xs text-neutral-500 dark:text-neutral-500 mt-2 mb-6">
          Version {meta.version}, {meta.verifiedDate} | 41 sources vérifiées, 1920-2026
        </div>

        {/* QUICK ANSWER BLOCK */}
        <div className="not-prose my-8 bg-emerald-50 dark:bg-emerald-950/30 p-6 rounded-lg border-l-4 border-emerald-500">
          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide mb-2">Réponse rapide</p>
          <p className="text-emerald-800 dark:text-emerald-200 text-sm leading-relaxed">
            <strong>En bref :</strong> Un biais cognitif est un écart régulier et prévisible de notre jugement par rapport à la logique ou aux probabilités. Il vient souvent d'un raccourci mental, utile la plupart du temps, qui se trompe dans certaines situations. Exemples : le biais de confirmation, l'ancrage ou le biais de disponibilité. On ne les supprime pas, mais on peut en réduire certains.
          </p>
          <p className="text-emerald-700 dark:text-emerald-300 text-xs mt-2">
            <strong>Sources :</strong> Tversky et Kahneman, <em>Science</em>, 1974 ; Gigerenzer et Gaissmaier, <em>Annual Review of Psychology</em>, 2011 ; Swaryandini et al., <em>Nature Human Behaviour</em>, 2025.
          </p>
        </div>

        {/* Image de couverture */}
        <div className="my-8 rounded-xl overflow-hidden">
          <img
            src={`${meta.cover}.webp`}
            alt="Illustration conceptuelle des biais cognitifs : cerveau stylisé traversé de raccourcis lumineux qui déforment des trajectoires de pensée, métaphore des erreurs systématiques de jugement, fond sombre violet"
            className="w-full h-auto object-cover"
            width={1200}
            height={675}
            loading="eager"
          />
        </div>

        {/* Corps de l'article */}
        <div className="prose prose-neutral dark:prose-invert max-w-none">

          <p>
            Tu compares deux prix, tu te fais un avis sur quelqu'un, tu estimes un risque. À chaque fois, ton cerveau prend des raccourcis. Ils t'aident presque toujours, et te trompent parfois, toujours de la même façon. Ces erreurs régulières portent un nom : les <strong>biais cognitifs</strong>.
          </p>
          <p>
            Cet article donne une définition simple, un tableau de 13 exemples, l'expérience qui se cache derrière chacun, et ce que la recherche discute encore. Car certains biais célèbres sont moins solides qu'on ne le dit.
          </p>

          <h2 id="definition">Qu'est-ce qu'un biais cognitif ? Définition</h2>
          <p>
            <strong>Un biais cognitif est un écart régulier et prévisible entre notre jugement et ce que donnerait un raisonnement fondé sur la logique, les probabilités ou les faits.</strong> Le mot important est « régulier ». Se tromper une fois au hasard n'est pas un biais. Se tromper dans le même sens, dans la même situation, comme beaucoup d'autres personnes, en est un.
          </p>
          <p>
            La notion s'est imposée avec les travaux d'Amos Tversky et Daniel Kahneman. En 1974, les deux psychologues, alors à l'université hébraïque de Jérusalem (Israël), décrivent trois raccourcis de jugement et les erreurs qu'ils entraînent. Kahneman recevra le prix d'économie de la Banque de Suède en mémoire d'Alfred Nobel en 2002.
          </p>
          <div className="not-prose my-6 bg-teal-50 dark:bg-teal-950/30 p-5 rounded-lg border border-teal-200 dark:border-teal-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-teal-600 dark:text-teal-400 leading-none">3</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-teal-900 dark:text-teal-100">
                  raccourcis mentaux décrits en 1974 : la représentativité, la disponibilité et l'ancrage. Leurs auteurs les jugent « très économiques » et généralement efficaces, tout en montrant qu'ils conduisent à des erreurs prévisibles.
                </p>
                <p className="text-xs text-teal-600 dark:text-teal-400 mt-1">
                  Tversky et Kahneman, <em>Science</em>, 1974
                </p>
              </div>
            </div>
          </div>

          <h3>Biais, heuristique, distorsion, biais de perception : quelles différences ?</h3>
          <ul>
            <li><strong>Une heuristique</strong> est le raccourci lui-même. Le <strong>biais</strong> est l'erreur régulière qu'il peut produire.</li>
            <li><strong>Une distorsion cognitive</strong> est un terme de thérapie : une façon de penser qui entretient la souffrance. L'article sur <Link to="/blog/regulation-emotionnelle-techniques-psychologie/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">la régulation émotionnelle</Link> explique comment on peut la travailler.</li>
            <li><strong>Un biais de perception</strong> n'est pas un biais précis. L'expression désigne, selon les cas, une illusion des sens ou une façon partielle de voir une situation.</li>
            <li><strong>Un biais inconscient</strong>, ou implicite, renvoie surtout à l'influence des stéréotypes. On y revient <a href="#autres-biais" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">plus bas</a>.</li>
          </ul>

          <h2 id="tableau">Quels sont les 13 biais cognitifs les plus connus ?</h2>
          <p>
            Il n'existe pas de liste officielle : les inventaires varient, et beaucoup de biais se recoupent. Voici 13 exemples parmi les plus étudiés ou les plus recherchés. Clique sur un nom pour aller à l'explication.
          </p>

          <div className="not-prose my-6 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-sm text-left border-collapse">
              <caption className="sr-only">Liste de 13 biais cognitifs avec leur définition, un exemple et leur origine</caption>
              <thead>
                <tr className="border-b border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100">
                  <th scope="col" className="py-2 pr-3 font-semibold">Biais</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Définition</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Exemple</th>
                  <th scope="col" className="py-2 font-semibold">Origine</th>
                </tr>
              </thead>
              <tbody className="text-neutral-700 dark:text-neutral-300">
                {biais.map(b => (
                  <tr key={b.id} className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                    <th scope="row" className="py-2 pr-3 font-medium"><a href={`#${b.id}`} className="text-violet-600 dark:text-violet-400 underline underline-offset-2">{b.nom}</a></th>
                    <td className="py-2 pr-3">{b.definition}</td>
                    <td className="py-2 pr-3">{b.exemple}</td>
                    <td className="py-2">{b.origine}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 id="exemples">Comment ces 13 biais se manifestent-ils ? Expériences et exemples</h2>

          <h3 id="confirmation" className="scroll-mt-24">1. Le biais de confirmation</h3>
          <p>
            Peter Wason (University College London, Royaume-Uni) présente à 29 étudiants la suite 2, 4, 6 et leur demande de trouver la règle qui la produit. La plupart proposent des suites qui confirment leur première idée, au lieu d'en essayer une qui pourrait la démentir. Seuls 6 sur 29 trouvent la bonne règle du premier coup : « trois nombres croissants ».
          </p>
          <p>
            L'expression a pris depuis un sens plus large : chercher, interpréter et retenir ce qui nous donne raison (Nickerson, 1998). <strong>Exemple :</strong> tu juges un collègue peu fiable, et tu ne vois plus que ses retards. <strong>Pour le contrer :</strong> demande-toi quel fait te ferait changer d'avis, puis cherche-le.
          </p>

          <h3 id="ancrage" className="scroll-mt-24">2. Le biais d'ancrage</h3>
          <p>
            Tversky et Kahneman font tourner une roue de loterie devant les participants : elle donne 10 à un groupe, 65 à un autre. Ils demandent ensuite quel pourcentage de pays africains siège à l'ONU. Après le 10, l'estimation médiane est de 25 % ; après le 65, elle est de 45 %. Un nombre sans aucun rapport a déplacé le jugement.
          </p>
          <p>
            <strong>Exemple :</strong> le prix barré en période de soldes, ou le premier chiffre lancé dans une négociation. <strong>Pour le contrer :</strong> note ta propre estimation avant de regarder celle des autres.
          </p>

          <h3 id="disponibilite" className="scroll-mt-24">3. Le biais de disponibilité</h3>
          <p>
            Nous jugeons plus fréquent ce dont les exemples viennent facilement à l'esprit. Le raccourci est logique, puisque les choses fréquentes sont souvent plus faciles à se rappeler. Mais les événements marquants le sont aussi. En 1978, l'équipe de Sarah Lichtenstein a montré que nous surestimons les causes de décès rares et sous-estimons les plus courantes.
          </p>
          <p>
            <strong>Exemple :</strong> après un reportage sur un accident d'avion, prendre la voiture paraît plus sûr, alors que c'est l'inverse par kilomètre parcouru. <strong>Pour le contrer :</strong> cherche un chiffre avant de te fier à l'image qui t'a marqué.
          </p>

          <h3 id="representativite" className="scroll-mt-24">4. Le biais de représentativité</h3>
          <p>
            Nous estimons une probabilité d'après la ressemblance avec un portrait type, en oubliant les effectifs. Tversky et Kahneman décrivent un homme timide, ordonné et attaché aux détails. Est-il plutôt bibliothécaire ou agriculteur ? Le portrait évoque un bibliothécaire, mais il faut aussi compter combien de personnes exercent chaque métier.
          </p>
          <p>
            <strong>Exemple :</strong> croire qu'après cinq fois pile, face « doit » tomber. C'est l'erreur du joueur, que nous racontons aussi <a href="https://www.youtube.com/shorts/0oOpEQIAcfg" className="text-violet-600 dark:text-violet-400 underline underline-offset-2" target="_blank" rel="noopener noreferrer">en vidéo courte</a>. <strong>Pour le contrer :</strong> demande-toi d'abord combien de cas existent, avant de regarder s'ils se ressemblent.
          </p>

          <h3 id="aversion-perte" className="scroll-mt-24">5. L'aversion à la perte</h3>
          <p>
            Perdre 50 euros pèse en général plus lourd que gagner 50 euros. Kahneman et Tversky en font une pièce centrale de leur théorie des perspectives, en 1979. Une méta-analyse de 2024, menée sur 607 estimations, donne un ordre de grandeur : une perte compte en moyenne environ deux fois plus qu'un gain équivalent. C'est une moyenne, qui varie selon les études.
          </p>
          <p>
            <strong>Exemple :</strong> garder un placement qui baisse pour ne pas « acter » la perte. À ne pas confondre avec les <strong>coûts irrécupérables</strong>, qui poussent à continuer parce qu'on a déjà payé (Arkes et Blumer, 1985), sujet de <a href="https://www.youtube.com/shorts/u--GeLcVnSM" className="text-violet-600 dark:text-violet-400 underline underline-offset-2" target="_blank" rel="noopener noreferrer">cette vidéo de 27 secondes</a>. Cet effet existe en moyenne, mais il varie beaucoup selon les situations. Une synthèse de 98 résultats le juge modéré (Roth, 2015). Une étude menée auprès de 1 806 personnes ne trouve qu'environ une minute de jeu en plus quand l'entrée coûte 2 dollars de plus, et pas d'effet global dans un second essai, sur YouTube (Beknazar-Yuzbashev, 2026). <strong>Pour le contrer :</strong> demande-toi si tu ferais ce choix aujourd'hui, en partant de zéro.
          </p>
          <div className="not-prose my-6 bg-indigo-50 dark:bg-indigo-950/30 p-5 rounded-lg border border-indigo-200 dark:border-indigo-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 leading-none">1,96</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">
                  fois : le poids moyen d'une perte par rapport à un gain équivalent, d'après 607 estimations tirées de 150 articles. L'intervalle probable va de 1,82 à 2,10.
                </p>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                  Brown, Imai, Vieider et Camerer, <em>Journal of Economic Literature</em>, 2024
                </p>
              </div>
            </div>
          </div>

          <h3 id="cadrage" className="scroll-mt-24">6. L'effet de cadrage</h3>
          <p>
            La même information, présentée autrement, change la décision. Tversky et Kahneman imaginent une maladie qui menace 600 personnes. Quand le programme le plus sûr est décrit en vies sauvées, 72 % des participants le choisissent. Quand le même programme est décrit en nombre de morts, ils ne sont plus que 22 %.
          </p>
          <p>
            <strong>Exemple :</strong> une viande étiquetée « 75 % maigre » est mieux notée que la même « à 25 % de matière grasse ». L'écart diminue une fois qu'on l'a goûtée (Levin et Gaeth, 1988). <strong>Pour le contrer :</strong> reformule l'information dans l'autre sens avant de décider.
          </p>

          <h3 id="exces-confiance" className="scroll-mt-24">7. L'excès de confiance</h3>
          <p>
            Baruch Fischhoff, Paul Slovic et Sarah Lichtenstein posent des questions de culture générale et demandent aux participants à quel point ils sont sûrs de leur réponse. Même quand ils se disent certains, ils se trompent trop souvent.
          </p>
          <p>
            Le tableau est nuancé : sur une tâche difficile, on surestime son résultat mais on peut se croire moins bon que les autres (Moore et Healy, 2008). <strong>Exemple :</strong> annoncer deux heures pour un travail qui en prendra six. <strong>Pour le contrer :</strong> regarde combien de temps la même tâche t'a pris la dernière fois.
          </p>

          <h3 id="halo" className="scroll-mt-24">8. L'effet de halo</h3>
          <p>
            En 1920, Edward Thorndike (Columbia University, États-Unis) étudie des officiers qui notent leurs subordonnés sur le physique, l'intelligence, l'aptitude à commander et le caractère. Les notes se ressemblent trop d'une qualité à l'autre : l'impression générale semble déteindre sur chaque critère.
          </p>
          <p>
            <strong>Exemple :</strong> juger compétente une personne parce qu'elle parle avec aisance. <strong>Pour le contrer :</strong> note chaque critère séparément, avant de donner un avis global.
          </p>

          <h3 id="survivant" className="scroll-mt-24">9. Le biais du survivant</h3>
          <p>
            Pendant la Seconde Guerre mondiale, le statisticien Abraham Wald (Columbia University, États-Unis) cherche à estimer la vulnérabilité des avions à partir de ceux qui sont rentrés. Le piège : les appareils touchés aux endroits les plus fragiles ne sont pas là pour être examinés. Les zones intactes des survivants peuvent donc être les plus dangereuses.
          </p>
          <p>
            Nous racontons ce raisonnement dans <a href="https://www.youtube.com/shorts/K1dq5J7sx-g" className="text-violet-600 dark:text-violet-400 underline underline-offset-2" target="_blank" rel="noopener noreferrer">« Où faut-il blinder cet avion ? »</a>, en 32 secondes. <strong>Exemple :</strong> copier la routine de personnes célèbres, sans voir toutes celles qui ont fait pareil sans réussir. <strong>Pour le contrer :</strong> demande-toi qui manque dans l'échantillon.
          </p>

          <h3 id="retrospectif" className="scroll-mt-24">10. Le biais rétrospectif</h3>
          <p>
            Une fois le résultat connu, il paraît évident. En 1975, Baruch Fischhoff montre que les participants informés de l'issue d'un événement la jugent plus probable, et surestiment ce qu'ils auraient deviné sans cette information. La plupart ne s'en rendent pas compte.
          </p>
          <p>
            Ce biais gêne l'apprentissage : si tu crois avoir toujours su, tu ne cherches pas ce qui t'a échappé (Roese et Vohs, 2012). <strong>Exemple :</strong> « j'étais sûr qu'ils allaient perdre ». <strong>Pour le contrer :</strong> écris tes prévisions avant de connaître la fin.
          </p>

          <h3 id="dunning-kruger" className="scroll-mt-24">11. L'effet Dunning-Kruger</h3>
          <p>
            En 1999, Justin Kruger et David Dunning (Cornell University, États-Unis) testent des étudiants en logique, en grammaire et en humour. Ceux du quart le moins performant se situent en moyenne au 12<sup>e</sup> rang sur 100, mais s'imaginent au 62<sup>e</sup>. Ils se croient un peu au-dessus de la moyenne, pas géniaux.
          </p>
          <p>
            L'explication est débattue. Une étude de 2020 attribue l'essentiel de l'effet à un artefact statistique ; une autre, menée en 2021 auprès d'environ 4 000 personnes par expérience, soutient que les moins performants repèrent bien moins leurs erreurs. <strong>Exemple :</strong> donner des conseils après une heure de pratique. Le <Link to="/blog/syndrome-imposteur-solutions/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">syndrome de l’imposteur</Link> décrit le doute inverse. <strong>Pour le contrer :</strong> demande un retour à quelqu'un de plus expérimenté.
          </p>

          <h3 id="optimisme" className="scroll-mt-24">12. Le biais d'optimisme</h3>
          <p>
            Neil Weinstein (Rutgers University, États-Unis) interroge 258 étudiants sur 42 événements. En moyenne, ils pensent avoir plus de chances que leurs camarades de vivre les événements heureux, et moins de risques de vivre les malheureux.
          </p>
          <p>
            Là encore, prudence : en 2011, Adam Harris et Ulrike Hahn ont montré qu'une partie de ce résultat peut venir de la façon de poser les questions. <strong>Exemple :</strong> « ça n'arrive qu'aux autres ». <strong>Pour le contrer :</strong> pars de ce qui est arrivé dans des cas comparables.
          </p>

          <h3 id="normalite" className="scroll-mt-24">13. Le biais de normalité</h3>
          <p>
            C'est la tendance à sous-estimer la probabilité ou l'ampleur d'une catastrophe, parce que l'on s'attend à ce que la vie continue normalement. Haim Omer et Nahman Alon le décrivent en 1994, à propos de la gestion des désastres. Ils signalent aussi l'erreur opposée : sous-estimer la capacité des victimes à faire face.
          </p>
          <p>
            <strong>Exemple :</strong> l'alarme incendie sonne, et chacun continue son repas en attendant que quelqu'un d'autre bouge. Le regard du groupe renforce alors l'inaction, comme le montre <Link to="/blog/influence-sociale-conformisme/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">la recherche sur le conformisme</Link>. <strong>Pour le contrer :</strong> décide à l'avance du signal qui te fera partir.
          </p>

          <h2 id="autres-biais">Quels autres biais faut-il connaître ?</h2>
          <ul>
            <li><strong>Biais de statu quo :</strong> préférer ne rien changer, par exemple garder un contrat par défaut (Samuelson et Zeckhauser, 1988).</li>
            <li><strong>Effet de faux consensus</strong>, parfois appelé biais de projection : croire que les autres pensent comme nous (Ross, 1977).</li>
            <li><strong>Effet de simple exposition :</strong> aimer davantage ce que l'on voit ou entend souvent (Zajonc, 1968). L'effet s'inverse après de nombreuses répétitions, surtout pour les images (Montoya, 2017).</li>
            <li><strong>Effet de vérité illusoire :</strong> croire plus facilement une phrase parce qu'on l'a déjà lue (Hasher, 1977).</li>
            <li><strong>Biais inconscients ou implicites :</strong> juger sous l'influence d'un stéréotype sans le vouloir (Greenwald et Banaji, 1995). Exemple : accorder plus d'autorité à une voix grave en réunion. Une méta-analyse de 492 études montre qu'on peut modifier un peu les scores à ces tests, mais que cela change très peu les comportements (Forscher, 2019).</li>
          </ul>
          <p>
            La <strong>dissonance cognitive</strong> figure souvent dans ces listes. Ce n'est pourtant pas un biais, mais un inconfort ressenti quand nos actes contredisent nos idées. Elle a <Link to="/blog/dissonance-cognitive-definition-exemples/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">son propre article, avec des exemples</Link>.
          </p>

          <h2 id="cerveau">Pourquoi notre cerveau produit-il des biais ?</h2>
          <p>
            Parce qu'il doit décider vite, avec peu d'informations. Un raccourci qui ignore une partie des données fait gagner du temps, et ce n'est pas toujours au détriment de la qualité. Gerd Gigerenzer (Institut Max-Planck pour le développement humain, Allemagne) a montré que des règles simples donnent parfois de meilleurs résultats que des calculs complexes, quand la situation est incertaine.
          </p>

          <h3>Système 1 et Système 2 : une image utile, mais simplifiée</h3>
          <p>
            Kahneman a popularisé l'idée de deux modes de pensée : le <strong>Système 1</strong>, rapide et automatique, et le <strong>Système 2</strong>, lent et réfléchi. Les biais naîtraient quand le second ne corrige pas le premier. L'image aide à comprendre, mais il ne faut pas y chercher deux zones du cerveau. En 2018, David Melnikoff et John Bargh ont même qualifié cette séparation de mythe commode, faute de preuves que nos pensées se rangent en deux types.
          </p>

          <h3>Émotion contre raison : ce que montre l'imagerie</h3>
          <p>
            En 2006, l'équipe de Benedetto De Martino (University College London, Royaume-Uni) observe que l'effet de cadrage s'accompagne d'une activité plus forte de l'amygdale, une région impliquée dans les émotions. L'étude est devenue la preuve classique que l'émotion prend le pas sur la raison.
          </p>
          <div className="not-prose my-6 bg-indigo-50 dark:bg-indigo-950/30 p-5 rounded-lg border border-indigo-200 dark:border-indigo-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 leading-none">143</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">
                  participants dans une étude de 2017 qui conteste cette lecture. Quand ils suivent le cadrage, leur cerveau ressemble surtout à un cerveau peu engagé dans la tâche, pas à un cerveau submergé par l'émotion.
                </p>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                  Li et al., <em>Journal of Neuroscience</em>, 2017
                </p>
              </div>
            </div>
          </div>
          <p>
            Un biais serait donc parfois une affaire de faible effort mental, plus que de combat intérieur. L'article sur <Link to="/blog/systeme-limbique-cerveau-emotionnel/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">le système limbique</Link> explique pourquoi l'opposition entre cerveau émotionnel et cerveau rationnel est trompeuse. D'autres travaux trouvent une forme de biais de confirmation jusque dans l'apprentissage par essais et erreurs, chez l'humain et chez l'animal (Palminteri et Lebreton, 2022).
          </p>

          <h2 id="reduire">Comment réduire ses biais cognitifs ?</h2>
          <p>
            D'abord en acceptant qu'on en a. Nous repérons bien mieux les biais des autres que les nôtres, même après avoir lu leur description : c'est la <strong>tache aveugle des biais</strong> (Pronin, 2002). Les professionnels n'y échappent pas. Vincent Berthet (université de Lorraine, France) a passé en revue la gestion, la finance, la médecine et le droit : une douzaine de biais y influencent les décisions, l'excès de confiance en tête.
          </p>

          <h3>Ce que valent les formations</h3>
          <div className="not-prose my-6 bg-violet-50 dark:bg-violet-950/30 p-5 rounded-lg border border-violet-200 dark:border-violet-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-violet-600 dark:text-violet-400 leading-none">0,26</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-violet-900 dark:text-violet-100">
                  taille de l'effet moyen des formations contre les biais, d'après 41 études : un progrès réel, mais faible. Le risque d'erreur des études est élevé ou mal connu, et l'effet hors de la salle de classe reste incertain.
                </p>
                <p className="text-xs text-violet-600 dark:text-violet-400 mt-1">
                  Swaryandini et al., <em>Nature Human Behaviour</em>, 2025 (revue de 54 essais et 10 941 participants)
                </p>
              </div>
            </div>
          </div>
          <p>
            Un résultat est encourageant. En 2019, Anne-Laure Sellier et ses collègues ont formé des étudiants, puis leur ont soumis plus tard un cas d'entreprise sans leur dire qu'il s'agissait d'un test. Les étudiants formés étaient 19 % moins susceptibles de choisir la mauvaise solution, celle qui confirmait l'hypothèse de départ.
          </p>

          <h3>Quatre réflexes à essayer</h3>
          <p>
            Le premier est le mieux étayé : demander aux gens d'envisager l'inverse corrige davantage leur jugement que de leur demander d'être impartiaux (Lord, 1984). Les trois autres découlent des biais décrits plus haut ; leur effet au quotidien est moins établi.
          </p>
          <div className="not-prose my-6 bg-violet-50 dark:bg-violet-950/30 p-5 rounded-lg border-l-4 border-violet-500">
            <p className="text-xs font-bold text-violet-700 dark:text-violet-400 uppercase tracking-wide mb-3">Quatre questions avant une décision importante</p>
            <ol className="space-y-2 text-sm text-violet-900 dark:text-violet-100 list-decimal list-inside">
              <li><strong>Qu'est-ce qui me donnerait tort ?</strong> (confirmation)</li>
              <li><strong>Sur quoi repose vraiment ma certitude ?</strong> (excès de confiance)</li>
              <li><strong>Et si je formulais le choix dans l'autre sens ?</strong> (cadrage)</li>
              <li><strong>Quels sont les chiffres, au-delà de l'exemple qui me marque ?</strong> (disponibilité)</li>
            </ol>
          </div>
          <p>
            Ces questions sont aussi un bon point de départ pour <Link to="/blog/pensee-critique-developper/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">développer sa pensée critique</Link>. Et si tu veux observer ces mécanismes sur toi-même, notre guide gratuit <Link to="/#newsletter" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">« Le deuxième regard »</Link> propose douze expériences de psychologie à lire et à essayer.
          </p>

          {/* À retenir */}
          <h2>À retenir</h2>
          <div className="not-prose my-6 bg-neutral-50 dark:bg-neutral-900 p-6 rounded-lg border border-neutral-200 dark:border-neutral-700">
            <ul className="space-y-2 text-sm text-neutral-800 dark:text-neutral-200 list-disc list-inside">
              <li><strong>Définition :</strong> un biais cognitif est une erreur de jugement régulière et prévisible, pas un manque d'intelligence.</li>
              <li><strong>Origine :</strong> il vient souvent d'un raccourci mental utile, employé dans une situation où il fonctionne mal.</li>
              <li><strong>Exemples :</strong> confirmation, ancrage, disponibilité, cadrage, survivant, normalité.</li>
              <li><strong>Prudence :</strong> l'effet Dunning-Kruger, le biais d'optimisme et l'opposition entre émotion et raison sont discutés par les chercheurs.</li>
              <li><strong>Pour les réduire :</strong> les formations ont un effet faible mais réel. Le meilleur réflexe est de chercher ce qui pourrait te donner tort.</li>
            </ul>
          </div>

          {/* FAQ */}
          <h2>Questions fréquentes sur les biais cognitifs</h2>
          <div className="not-prose">
            {faqData.map((item, index) => (
              <div key={index} className="mb-6">
                <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">{item.question}</h3>
                <p className="text-neutral-700 dark:text-neutral-300 text-sm">{item.answer}</p>
              </div>
            ))}
          </div>

          {/* CTA Lead Magnet */}
          <div className="not-prose my-10 bg-violet-50 dark:bg-violet-950/30 p-6 rounded-xl border border-violet-200 dark:border-violet-800 text-center">
            <p className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wide mb-2">Ressource gratuite</p>
            <p className="text-lg font-bold text-violet-900 dark:text-violet-100 mb-2">Fiche : 13 biais cognitifs et le réflexe anti-biais</p>
            <p className="text-sm text-violet-700 dark:text-violet-300 mb-4">
              Un recto verso à imprimer : les 13 biais de cet article, une façon de contrer chacun, plus les 4 questions à se poser avant une décision importante. Téléchargement libre, sans inscription. Tu pourras aussi recevoir le guide « Le deuxième regard » par email.
            </p>
            <button
              type="button"
              onClick={() => setLeadModalOpen(true)}
              className="inline-block bg-violet-600 hover:bg-violet-700 text-white font-semibold px-6 py-3 rounded-lg text-sm transition-colors"
            >
              Télécharger la fiche biais cognitifs (PDF gratuit)
            </button>
          </div>

          <EmailCaptureModal
            isOpen={leadModalOpen}
            onClose={() => setLeadModalOpen(false)}
            resourceTitle="Fiche des 13 biais cognitifs"
            resourceFile="/Downloads/biais-cognitifs-liste-psychologie-guide.pdf"
          />

          {/* Articles connexes */}
          <div className="not-prose my-12 p-6 bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-800 dark:to-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-700">
            <h3 className="text-lg font-semibold mb-3 text-neutral-900 dark:text-neutral-100">
              Continuer sur le raisonnement et le jugement
            </h3>
            <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">
              Les biais ne s'expliquent pas seuls. Voici les articles qui en éclairent les prolongements.
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/blog/pensee-critique-developper/" className="text-violet-600 dark:text-violet-400 hover:underline font-medium">Développer sa pensée critique</Link>
                <span className="text-neutral-500 dark:text-neutral-400"> : évaluer une information avant d'y croire.</span>
              </li>
              <li>
                <Link to="/blog/influence-sociale-conformisme/" className="text-violet-600 dark:text-violet-400 hover:underline font-medium">Influence sociale et conformisme</Link>
                <span className="text-neutral-500 dark:text-neutral-400"> : quand l'erreur ne vient plus de toi, mais du groupe.</span>
              </li>
              <li>
                <Link to="/blog/syndrome-imposteur-solutions/" className="text-violet-600 dark:text-violet-400 hover:underline font-medium">Le syndrome de l'imposteur</Link>
                <span className="text-neutral-500 dark:text-neutral-400"> : douter de soi malgré ses réussites.</span>
              </li>
              <li>
                <Link to="/blog/mindset-de-croissance-psychologie-dweck/" className="text-violet-600 dark:text-violet-400 hover:underline font-medium">L'état d'esprit de croissance</Link>
                <span className="text-neutral-500 dark:text-neutral-400"> : comment une croyance sur soi change la lecture d'un échec.</span>
              </li>
              <li>
                <Link to="/blog/rumination-mentale-pensees-obsessionnelles/" className="text-violet-600 dark:text-violet-400 hover:underline font-medium">La rumination mentale</Link>
                <span className="text-neutral-500 dark:text-neutral-400"> : pourquoi certaines pensées tournent en boucle.</span>
              </li>
            </ul>
          </div>

          {/* Sources scientifiques */}
          <h2>Sources scientifiques</h2>
          <ol className="text-sm space-y-2 text-neutral-600 dark:text-neutral-400 [overflow-wrap:anywhere]">
            <li>
              [1] Wason PC. On the failure to eliminate hypotheses in a conceptual task. <em>Quarterly Journal of Experimental Psychology</em>. 1960;12:129-140. DOI : <a href="https://doi.org/10.1080/17470216008416717" className="underline" target="_blank" rel="noopener noreferrer">10.1080/17470216008416717</a>
            </li>
            <li>
              [2] Nickerson RS. Confirmation bias: a ubiquitous phenomenon in many guises. <em>Review of General Psychology</em>. 1998;2:175-220. DOI : <a href="https://doi.org/10.1037/1089-2680.2.2.175" className="underline" target="_blank" rel="noopener noreferrer">10.1037/1089-2680.2.2.175</a>
            </li>
            <li>
              [3] Tversky A, Kahneman D. Judgment under uncertainty: heuristics and biases. <em>Science</em>. 1974;185:1124-1131. DOI : <a href="https://doi.org/10.1126/science.185.4157.1124" className="underline" target="_blank" rel="noopener noreferrer">10.1126/science.185.4157.1124</a>
            </li>
            <li>
              [4] Tversky A, Kahneman D. Availability: a heuristic for judging frequency and probability. <em>Cognitive Psychology</em>. 1973;5:207-232. DOI : <a href="https://doi.org/10.1016/0010-0285(73)90033-9" className="underline" target="_blank" rel="noopener noreferrer">10.1016/0010-0285(73)90033-9</a>
            </li>
            <li>
              [5] Lichtenstein S et al. Judged frequency of lethal events. <em>Journal of Experimental Psychology: Human Learning and Memory</em>. 1978;4:551-578. DOI : <a href="https://doi.org/10.1037/0278-7393.4.6.551" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0278-7393.4.6.551</a>
            </li>
            <li>
              [6] Kahneman D, Tversky A. Prospect theory: an analysis of decision under risk. <em>Econometrica</em>. 1979;47:263-291. DOI : <a href="https://doi.org/10.2307/1914185" className="underline" target="_blank" rel="noopener noreferrer">10.2307/1914185</a>
            </li>
            <li>
              [7] Brown AL, Imai T, Vieider FM, Camerer CF. Meta-analysis of empirical estimates of loss aversion. <em>Journal of Economic Literature</em>. 2024;62:485-516. DOI : <a href="https://doi.org/10.1257/jel.20221698" className="underline" target="_blank" rel="noopener noreferrer">10.1257/jel.20221698</a>
            </li>
            <li>
              [8] Arkes HR, Blumer C. The psychology of sunk cost. <em>Organizational Behavior and Human Decision Processes</em>. 1985;35:124-140. DOI : <a href="https://doi.org/10.1016/0749-5978(85)90049-4" className="underline" target="_blank" rel="noopener noreferrer">10.1016/0749-5978(85)90049-4</a>
            </li>
            <li>
              [9] Roth S, Robbert T, Straus L. On the sunk-cost effect in economic decision-making: a meta-analytic review. <em>Business Research</em>. 2015;8:99-138. DOI : <a href="https://doi.org/10.1007/s40685-014-0014-8" className="underline" target="_blank" rel="noopener noreferrer">10.1007/s40685-014-0014-8</a>
            </li>
            <li>
              [10] Beknazar-Yuzbashev G, Ichiba S, Stalinski M. To the depths of the sunk cost: experiments revisiting the elusive effect. <em>Journal of Economic Behavior &amp; Organization</em>. 2026;241:107352. DOI : <a href="https://doi.org/10.1016/j.jebo.2025.107352" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.jebo.2025.107352</a>
            </li>
            <li>
              [11] Tversky A, Kahneman D. The framing of decisions and the psychology of choice. <em>Science</em>. 1981;211:453-458. DOI : <a href="https://doi.org/10.1126/science.7455683" className="underline" target="_blank" rel="noopener noreferrer">10.1126/science.7455683</a>
            </li>
            <li>
              [12] Levin IP, Gaeth GJ. How consumers are affected by the framing of attribute information before and after consuming the product. <em>Journal of Consumer Research</em>. 1988;15:374-378. DOI : <a href="https://doi.org/10.1086/209174" className="underline" target="_blank" rel="noopener noreferrer">10.1086/209174</a>
            </li>
            <li>
              [13] Fischhoff B, Slovic P, Lichtenstein S. Knowing with certainty: the appropriateness of extreme confidence. <em>Journal of Experimental Psychology: Human Perception and Performance</em>. 1977;3:552-564. DOI : <a href="https://doi.org/10.1037/0096-1523.3.4.552" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0096-1523.3.4.552</a>
            </li>
            <li>
              [14] Moore DA, Healy PJ. The trouble with overconfidence. <em>Psychological Review</em>. 2008;115:502-517. DOI : <a href="https://doi.org/10.1037/0033-295X.115.2.502" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0033-295X.115.2.502</a>
            </li>
            <li>
              [15] Thorndike EL. A constant error in psychological ratings. <em>Journal of Applied Psychology</em>. 1920;4:25-29. DOI : <a href="https://doi.org/10.1037/h0071663" className="underline" target="_blank" rel="noopener noreferrer">10.1037/h0071663</a>
            </li>
            <li>
              [16] Mangel M, Samaniego FJ. Abraham Wald's work on aircraft survivability. <em>Journal of the American Statistical Association</em>. 1984;79:259-267. DOI : <a href="https://doi.org/10.1080/01621459.1984.10478038" className="underline" target="_blank" rel="noopener noreferrer">10.1080/01621459.1984.10478038</a>
            </li>
            <li>
              [17] Fischhoff B. Hindsight is not equal to foresight: the effect of outcome knowledge on judgment under uncertainty. 1975. Réédité dans <em>Quality and Safety in Health Care</em>. 2003;12:304-311. DOI : <a href="https://doi.org/10.1136/qhc.12.4.304" className="underline" target="_blank" rel="noopener noreferrer">10.1136/qhc.12.4.304</a>
            </li>
            <li>
              [18] Roese NJ, Vohs KD. Hindsight bias. <em>Perspectives on Psychological Science</em>. 2012;7:411-426. DOI : <a href="https://doi.org/10.1177/1745691612454303" className="underline" target="_blank" rel="noopener noreferrer">10.1177/1745691612454303</a>
            </li>
            <li>
              [19] Kruger J, Dunning D. Unskilled and unaware of it. <em>Journal of Personality and Social Psychology</em>. 1999;77:1121-1134. DOI : <a href="https://doi.org/10.1037/0022-3514.77.6.1121" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0022-3514.77.6.1121</a>
            </li>
            <li>
              [20] Gignac GE, Zajenkowski M. The Dunning-Kruger effect is (mostly) a statistical artefact. <em>Intelligence</em>. 2020;80:101449. DOI : <a href="https://doi.org/10.1016/j.intell.2020.101449" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.intell.2020.101449</a>
            </li>
            <li>
              [21] Jansen RA, Rafferty AN, Griffiths TL. A rational model of the Dunning-Kruger effect supports insensitivity to evidence in low performers. <em>Nature Human Behaviour</em>. 2021;5:756-763. DOI : <a href="https://doi.org/10.1038/s41562-021-01057-0" className="underline" target="_blank" rel="noopener noreferrer">10.1038/s41562-021-01057-0</a>
            </li>
            <li>
              [22] Weinstein ND. Unrealistic optimism about future life events. <em>Journal of Personality and Social Psychology</em>. 1980;39:806-820. DOI : <a href="https://doi.org/10.1037/0022-3514.39.5.806" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0022-3514.39.5.806</a>
            </li>
            <li>
              [23] Harris AJL, Hahn U. Unrealistic optimism about future life events: a cautionary note. <em>Psychological Review</em>. 2011;118:135-154. DOI : <a href="https://doi.org/10.1037/a0020997" className="underline" target="_blank" rel="noopener noreferrer">10.1037/a0020997</a>
            </li>
            <li>
              [24] Omer H, Alon N. The continuity principle: a unified approach to disaster and trauma. <em>American Journal of Community Psychology</em>. 1994;22:273-287. DOI : <a href="https://doi.org/10.1007/BF02506866" className="underline" target="_blank" rel="noopener noreferrer">10.1007/BF02506866</a>
            </li>
            <li>
              [25] Gigerenzer G, Gaissmaier W. Heuristic decision making. <em>Annual Review of Psychology</em>. 2011;62:451-482. DOI : <a href="https://doi.org/10.1146/annurev-psych-120709-145346" className="underline" target="_blank" rel="noopener noreferrer">10.1146/annurev-psych-120709-145346</a>
            </li>
            <li>
              [26] Melnikoff DE, Bargh JA. The mythical number two. <em>Trends in Cognitive Sciences</em>. 2018;22:280-293. DOI : <a href="https://doi.org/10.1016/j.tics.2018.02.001" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.tics.2018.02.001</a>
            </li>
            <li>
              [27] De Martino B, Kumaran D, Seymour B, Dolan RJ. Frames, biases, and rational decision-making in the human brain. <em>Science</em>. 2006;313:684-687. DOI : <a href="https://doi.org/10.1126/science.1128356" className="underline" target="_blank" rel="noopener noreferrer">10.1126/science.1128356</a>
            </li>
            <li>
              [28] Li R et al. Reason's enemy is not emotion: engagement of cognitive control networks explains biases in gain/loss framing. <em>Journal of Neuroscience</em>. 2017;37:3588-3598. DOI : <a href="https://doi.org/10.1523/JNEUROSCI.3486-16.2017" className="underline" target="_blank" rel="noopener noreferrer">10.1523/JNEUROSCI.3486-16.2017</a>
            </li>
            <li>
              [29] Palminteri S, Lebreton M. The computational roots of positivity and confirmation biases in reinforcement learning. <em>Trends in Cognitive Sciences</em>. 2022;26:607-621. DOI : <a href="https://doi.org/10.1016/j.tics.2022.04.005" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.tics.2022.04.005</a>
            </li>
            <li>
              [30] Samuelson W, Zeckhauser R. Status quo bias in decision making. <em>Journal of Risk and Uncertainty</em>. 1988;1:7-59. DOI : <a href="https://doi.org/10.1007/BF00055564" className="underline" target="_blank" rel="noopener noreferrer">10.1007/BF00055564</a>
            </li>
            <li>
              [31] Ross L, Greene D, House P. The false consensus effect. <em>Journal of Experimental Social Psychology</em>. 1977;13:279-301. DOI : <a href="https://doi.org/10.1016/0022-1031(77)90049-X" className="underline" target="_blank" rel="noopener noreferrer">10.1016/0022-1031(77)90049-X</a>
            </li>
            <li>
              [32] Zajonc RB. Attitudinal effects of mere exposure. <em>Journal of Personality and Social Psychology</em>. 1968;9:1-27. DOI : <a href="https://doi.org/10.1037/h0025848" className="underline" target="_blank" rel="noopener noreferrer">10.1037/h0025848</a>
            </li>
            <li>
              [33] Montoya RM et al. A re-examination of the mere exposure effect. <em>Psychological Bulletin</em>. 2017;143:459-498. DOI : <a href="https://doi.org/10.1037/bul0000085" className="underline" target="_blank" rel="noopener noreferrer">10.1037/bul0000085</a>
            </li>
            <li>
              [34] Hasher L, Goldstein D, Toppino T. Frequency and the conference of referential validity. <em>Journal of Verbal Learning and Verbal Behavior</em>. 1977;16:107-112. DOI : <a href="https://doi.org/10.1016/S0022-5371(77)80012-1" className="underline" target="_blank" rel="noopener noreferrer">10.1016/S0022-5371(77)80012-1</a>
            </li>
            <li>
              [35] Greenwald AG, Banaji MR. Implicit social cognition: attitudes, self-esteem, and stereotypes. <em>Psychological Review</em>. 1995;102:4-27. DOI : <a href="https://doi.org/10.1037/0033-295X.102.1.4" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0033-295X.102.1.4</a>
            </li>
            <li>
              [36] Forscher PS et al. A meta-analysis of procedures to change implicit measures. <em>Journal of Personality and Social Psychology</em>. 2019;117:522-559. DOI : <a href="https://doi.org/10.1037/pspa0000160" className="underline" target="_blank" rel="noopener noreferrer">10.1037/pspa0000160</a>
            </li>
            <li>
              [37] Pronin E, Lin DY, Ross L. The bias blind spot: perceptions of bias in self versus others. <em>Personality and Social Psychology Bulletin</em>. 2002;28:369-381. DOI : <a href="https://doi.org/10.1177/0146167202286008" className="underline" target="_blank" rel="noopener noreferrer">10.1177/0146167202286008</a>
            </li>
            <li>
              [38] Berthet V. The impact of cognitive biases on professionals' decision-making: a review of four occupational areas. <em>Frontiers in Psychology</em>. 2022;12:802439. DOI : <a href="https://doi.org/10.3389/fpsyg.2021.802439" className="underline" target="_blank" rel="noopener noreferrer">10.3389/fpsyg.2021.802439</a>
            </li>
            <li>
              [39] Swaryandini G et al. Systematic review and meta-analysis of educational approaches to reduce cognitive biases among students. <em>Nature Human Behaviour</em>. 2025;9:2510-2538. DOI : <a href="https://doi.org/10.1038/s41562-025-02253-y" className="underline" target="_blank" rel="noopener noreferrer">10.1038/s41562-025-02253-y</a>
            </li>
            <li>
              [40] Sellier AL, Scopelliti I, Morewedge CK. Debiasing training improves decision making in the field. <em>Psychological Science</em>. 2019;30:1371-1379. DOI : <a href="https://doi.org/10.1177/0956797619861429" className="underline" target="_blank" rel="noopener noreferrer">10.1177/0956797619861429</a>
            </li>
            <li>
              [41] Lord CG, Lepper MR, Preston E. Considering the opposite: a corrective strategy for social judgment. <em>Journal of Personality and Social Psychology</em>. 1984;47:1231-1243. DOI : <a href="https://doi.org/10.1037/0022-3514.47.6.1231" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0022-3514.47.6.1231</a>
            </li>
          </ol>

        </div>
      </article>
    </>
  );
}
