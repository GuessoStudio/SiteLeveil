// src/articles/InfluenceSociale.tsx
// Article optimisé SEO 2026 avec schemas JSON-LD complets
// Optimisé pour : Featured Snippets, Rich Results, E-E-A-T, GEO
// Auteur : Guesso | L'Éveil Mental
// Dernière mise à jour : 22 décembre 2026

import { useState } from "react";
import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import EmailCaptureModal from "../components/EmailCaptureModal";

// ==================== MÉTADONNÉES ====================

const meta = {
  slug: "influence-sociale-conformisme",
  title: "Conformisme : définition, expérience de Asch et influence sociale",
  description: "Conformisme : définition simple, vrais chiffres de l'expérience de Asch, différence avec l'obéissance de Milgram et 5 leviers pour résister au groupe.",
  cover: "/images/articles/influence-sociale-conformisme-cover",
  datePublished: "2026-07-10T08:00:00+01:00",
  dateModified: "2026-12-22T08:00:00+01:00",
  tags: ["conformisme", "influence sociale", "expérience de Asch", "obéissance Milgram", "pression sociale", "influence minoritaire", "psychologie sociale", "relations humaines"],
  author: {
    "@type": "Person",
    "name": "Guesso",
    "url": "https://leveilmental.fr/a-propos/"
  },
  category: "Relations Humaines",
  readingTime: "13 min",
  version: "2.0",
  verifiedDate: "Décembre 2026"
};

// ==================== FAQ DATA ====================

const faqData = [
  {
    question: "Quelle est la définition simple du conformisme ?",
    answer: "Le conformisme est le fait d'ajuster ses opinions, ses jugements ou ses comportements à ceux d'un groupe, sans qu'aucun ordre n'ait été donné. En psychologie sociale, c'est une forme d'influence sociale. Il peut rester une façade, pour éviter d'être mal vu, ou devenir une vraie conviction. Il n'est ni bon ni mauvais en soi."
  },
  {
    question: "C'est quoi une personne conformiste ?",
    answer: "Une personne conformiste s'aligne facilement sur les normes de son entourage : façon de s'habiller, opinions, habitudes. Dans le langage courant, le mot est souvent péjoratif. En psychologie, il décrit plutôt une réaction à une situation qu'un caractère figé : la même personne peut suivre le groupe au travail et s'en écarter complètement avec ses amis."
  },
  {
    question: "Quel est le contraire du conformisme ?",
    answer: "On répond souvent « l'anticonformisme », mais il y a deux contraires. L'indépendance consiste à juger par soi-même, que le groupe soit d'accord ou non. L'anticonformisme consiste à prendre systématiquement le contre-pied du groupe. Or celui qui fait toujours l'inverse reste guidé par le groupe : il dépend encore de lui, mais à l'envers."
  },
  {
    question: "Que démontre l'expérience de Asch ?",
    answer: "Elle montre qu'un groupe unanime peut amener une personne à donner une réponse visiblement fausse. Dans les résultats publiés par Solomon Asch en 1955, 36,8 % des réponses suivaient l'erreur du groupe. Environ trois participants sur quatre ont cédé au moins une fois, mais un sur quatre n'a jamais cédé. La majorité des réponses restaient donc correctes."
  },
  {
    question: "Quelle est la différence entre conformisme et obéissance ?",
    answer: "Le conformisme, étudié par Asch, est une pression horizontale : on s'aligne sur des égaux, sans ordre explicite. L'obéissance, étudiée par Milgram, est une pression verticale : on exécute la consigne d'une autorité. L'expérience de Milgram illustre donc la soumission à l'autorité, pas le conformisme de groupe au sens strict."
  },
  {
    question: "Quelle est la différence entre influence informationnelle et normative ?",
    answer: "L'influence informationnelle agit quand on se fie au groupe parce qu'on le croit mieux informé, surtout dans le doute. L'influence normative agit quand on suit le groupe pour être accepté, même en pensant qu'il se trompe. La première peut changer ce que l'on croit, la seconde change surtout ce que l'on montre."
  },
  {
    question: "Le conformisme est-il toujours négatif ?",
    answer: "Non. Suivre le groupe permet de coordonner la vie en société, d'apprendre vite dans une situation nouvelle et de profiter de ce que les autres savent. Le conformisme devient un problème quand il fait taire une information juste, par exemple une erreur que tout le monde a vue en réunion et que personne n'ose signaler."
  },
  {
    question: "Une minorité peut-elle influencer la majorité ?",
    answer: "Oui, mais modestement. Dans l'expérience de Serge Moscovici (1969), deux complices qui affirmaient sans varier que des diapositives bleues étaient vertes ont obtenu environ 8 % de réponses « vertes ». Une méta-analyse de 97 expériences (Wood, 1994) confirme que les minorités cohérentes pèsent davantage, surtout en privé et de façon indirecte."
  }
];

// ==================== COMPOSANT ====================

export default function InfluenceSociale() {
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
    caption: "Illustration conceptuelle de l'influence sociale et du conformisme : de nombreuses flèches lumineuses identiques pointant dans le même sens et une seule flèche à contre-courant, plus chaude, symbolisant le dissident face à la pression du groupe, sur fond indigo sombre"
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
      name: "Conformisme",
      description: "Le conformisme est l'ajustement des jugements, des opinions ou des comportements à ceux d'un groupe, sans ordre explicite. C'est une forme d'influence sociale, distincte de l'obéissance à une autorité"
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    keywords: meta.tags.join(", "),
    inLanguage: "fr-FR",
    articleSection: meta.category,
    wordCount: 2800
  };

  const schemaBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: site },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${site}/blog/` },
      { "@type": "ListItem", position: 3, name: "Relations Humaines", item: `${site}/blog/?category=relations-humaines` },
      { "@type": "ListItem", position: 4, name: meta.title, item: url }
    ]
  };

  const schemaItemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "5 leviers pour résister à la pression du groupe",
    description: "Cinq leviers inspirés de la psychologie sociale (Asch, Deutsch & Gerard, Moscovici) pour garder son jugement face au groupe",
    numberOfItems: 5,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trouver un allié", description: "Chez Asch, une seule personne donnant la bonne réponse réduit les erreurs à environ un quart de leur niveau." },
      { "@type": "ListItem", position: 2, name: "Nommer la pression", description: "Séparer le malaise ressenti face au groupe de la question de savoir si l'on a tort." },
      { "@type": "ListItem", position: 3, name: "Distinguer information et peur du rejet", description: "Se demander si l'on cède parce que le groupe sait mieux, ou seulement pour être accepté." },
      { "@type": "ListItem", position: 4, name: "S'engager avant d'entendre le groupe", description: "Noter son avis avant les autres rend moins influençable (Deutsch & Gerard, 1955)." },
      { "@type": "ListItem", position: 5, name: "Rester cohérent", description: "Une minorité constante influence davantage la majorité, de façon modeste et surtout indirecte (Moscovici, 1969 ; Wood, 1994)." }
    ]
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
            <li><Link to="/blog/?category=relations-humaines" className="hover:underline">Relations Humaines</Link></li>
            <li className="mx-1">›</li>
            <li className="text-neutral-700 dark:text-neutral-300 truncate max-w-[200px]">Conformisme</li>
          </ol>
        </nav>

        {/* Badge catégorie */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="inline-block bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
            Relations Humaines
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
          Version {meta.version}, {meta.verifiedDate} | 13 sources vérifiées, 1955-2023
        </div>

        {/* QUICK ANSWER BLOCK */}
        <div className="not-prose my-8 bg-emerald-50 dark:bg-emerald-950/30 p-6 rounded-lg border-l-4 border-emerald-500">
          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide mb-2">Réponse rapide</p>
          <p className="text-emerald-800 dark:text-emerald-200 text-sm leading-relaxed">
            <strong>En bref :</strong> Le conformisme est le fait d'ajuster ses jugements ou ses comportements à ceux d'un groupe, sans qu'aucun ordre soit donné. Dans l'expérience de Solomon Asch, 36,8 % des réponses suivaient l'erreur évidente du groupe, et environ trois participants sur quatre ont cédé au moins une fois. Il se distingue de l'obéissance à une autorité, étudiée par Milgram.
          </p>
          <p className="text-emerald-700 dark:text-emerald-300 text-xs mt-2">
            <strong>Sources :</strong> Asch, <em>Scientific American</em>, 1955 ; Milgram, <em>J. of Abnormal and Social Psychology</em>, 1963 ; Franzen &amp; Mader, <em>PLOS ONE</em>, 2023.
          </p>
        </div>

        {/* Image de couverture */}
        <div className="my-8 rounded-xl overflow-hidden">
          <img
            src={`${meta.cover}.webp`}
            alt="Illustration conceptuelle de l'influence sociale et du conformisme : de nombreuses flèches lumineuses identiques pointant dans le même sens et une seule flèche à contre-courant, plus chaude, symbolisant le dissident face à la pression du groupe, sur fond indigo sombre"
            className="w-full h-auto object-cover"
            width={1200}
            height={675}
            loading="eager"
          />
        </div>

        {/* Corps de l'article */}
        <div className="prose prose-neutral dark:prose-invert max-w-none">

          <p>
            Tu as déjà levé la main pour voter comme tout le monde, alors qu'au fond tu n'étais pas d'accord ? Ou ri à une blague que tu ne trouvais pas drôle, parce que le reste du groupe riait ? Ce réflexe porte un nom : le <strong>conformisme</strong>, l'une des formes les plus étudiées de l'<strong>influence sociale</strong>.
          </p>
          <p>
            Depuis les années 1950, la psychologie sociale le mesure en laboratoire. Ses résultats sont plus nuancés que la version qu'on raconte souvent : oui, un groupe unanime peut faire dire à quelqu'un le contraire de ce qu'il voit, mais la plupart des réponses, elles, résistent. Cet article donne la définition du conformisme, les vrais chiffres de l'expérience de Asch, la différence avec l'obéissance de Milgram, et cinq leviers pour garder son jugement. Il fait partie de notre <Link to="/blog/guide-communication-interpersonnelle/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">guide de la communication interpersonnelle</Link>.
          </p>

          {/* H2 : définition */}
          <h2 id="definition">Qu'est-ce que le conformisme ? Définition</h2>
          <p>
            <strong>Le conformisme est le fait d'ajuster ses jugements, ses opinions ou ses comportements à ceux d'un groupe, sans qu'aucun ordre n'ait été donné.</strong> Personne n'a besoin de menacer ni même de demander : la simple position des autres suffit.
          </p>
          <p>
            C'est une forme d'<strong>influence sociale</strong>, terme plus large qui désigne tous les processus par lesquels la présence ou l'action des autres modifie ce que l'on pense, ressent ou fait. L'influence sociale comprend aussi l'obéissance à une autorité, la persuasion et l'influence des minorités.
          </p>
          <p>Quelques exemples de conformisme au quotidien :</p>
          <ul>
            <li>applaudir parce que toute la salle applaudit ;</li>
            <li>choisir le restaurant plein plutôt que le vide d'à côté ;</li>
            <li>adopter le vocabulaire et la tenue de ses nouveaux collègues ;</li>
            <li>se taire en réunion après que cinq personnes ont validé l'idée opposée.</li>
          </ul>

          <h3>Conformiste, indépendant, anticonformiste : quelle différence ?</h3>
          <p>
            Le contraire du conformisme n'est pas celui qu'on croit. Dès 1963, le psychologue Richard Willis propose de distinguer deux façons de ne pas se conformer. La personne <strong>indépendante</strong> juge par elle-même : elle peut être d'accord avec le groupe ou non, l'avis des autres n'est pas ce qui décide. La personne <strong>anticonformiste</strong>, elle, prend le contre-pied du groupe. Paradoxe : elle reste guidée par lui, simplement à l'envers.
          </p>

          <h3>Quels sont les 3 types de conformisme selon Kelman ?</h3>
          <p>
            Se conformer ne veut pas toujours dire changer d'avis. En 1958, le psychologue Herbert Kelman distingue trois niveaux d'influence.
          </p>
          <ul>
            <li><strong>La complaisance :</strong> on cède en apparence, sans y croire. Tu dis « oui, super idée » en réunion, mais tu penses le contraire.</li>
            <li><strong>L'identification :</strong> on adopte l'avis d'une personne ou d'un groupe qu'on apprécie, pour entretenir ce lien. Tu te mets à aimer un style de musique parce que ton nouveau cercle d'amis l'écoute.</li>
            <li><strong>L'intériorisation :</strong> on change vraiment d'avis, parce que l'idée s'accorde avec ses propres valeurs. Elle reste la tienne même quand le groupe n'est plus là.</li>
          </ul>
          <p>
            La distinction est utile : un « oui » obtenu sous le regard du groupe n'est pas forcément une conviction. Quand nos actes et nos idées se contredisent ainsi, un autre mécanisme prend le relais, la <Link to="/blog/dissonance-cognitive-definition-exemples/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">dissonance cognitive</Link>.
          </p>

          {/* H2 : Asch */}
          <h2 id="experience-asch">Que montre vraiment l'expérience de Asch ?</h2>
          <p>
            Dans les années 1950, Solomon Asch (Swarthmore College, États-Unis) réunit de petits groupes d'étudiants pour un prétendu test de vision. La tâche est enfantine : dire laquelle de trois lignes a la même longueur qu'une ligne modèle. Seul, on se trompe dans moins de 1 % des cas.
          </p>
          <p>
            Mais dans le groupe, un seul participant est un vrai sujet. Les autres sont des complices. Ils répondent avant lui, à voix haute, et sur 12 des 18 essais ils donnent tous la même réponse fausse. Que va faire le dernier : dire ce qu'il voit, ou ce que tout le monde vient de dire ?
          </p>

          {/* StatBlock 1 : teal */}
          <div className="not-prose my-6 bg-teal-50 dark:bg-teal-950/30 p-5 rounded-lg border border-teal-200 dark:border-teal-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-teal-600 dark:text-teal-400 leading-none">36,8&nbsp;%</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-teal-900 dark:text-teal-100">
                  des réponses des 123 participants suivaient l'erreur du groupe. Environ trois participants sur quatre ont cédé au moins une fois, mais un sur quatre n'a jamais cédé. Près de deux réponses sur trois restaient donc justes, malgré la pression.
                </p>
                <p className="text-xs text-teal-600 dark:text-teal-400 mt-1">
                  Asch S.E., <em>Opinions and Social Pressure</em>, <em>Scientific American</em>, 1955
                </p>
              </div>
            </div>
          </div>

          <p>
            Le chiffre de 75 % qui circule partout est donc exact, mais incomplet : il compte toute personne ayant cédé <em>au moins une fois</em> sur douze essais. Ce que montre Asch, c'est à la fois la force du groupe et la fréquence de l'indépendance.
          </p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            En vidéo courte : <a href="https://www.youtube.com/shorts/BwZMvXYHhLY" className="text-violet-600 dark:text-violet-400 underline underline-offset-2" target="_blank" rel="noopener noreferrer">« 7 contre 1 : tu donnerais la mauvaise réponse ? », l'expérience de Asch en 35 secondes sur notre chaîne YouTube</a>.
          </p>

          <h3>Ce qui renforce ou affaiblit l'effet Asch</h3>
          <p>
            Asch a ensuite fait varier la situation, et ces variantes en apprennent autant que le résultat principal.
          </p>
          <ul>
            <li><strong>La taille du groupe compte, mais vite moins.</strong> Face à un seul contradicteur, on se trompe dans 3,6 % des cas ; face à deux, 13,6 % ; face à trois, 31,8 %. Au-delà, ajouter des complices ne change presque plus rien.</li>
            <li><strong>L'unanimité compte davantage.</strong> Qu'un seul complice donne la bonne réponse, et les erreurs tombent à environ un quart de leur niveau.</li>
          </ul>

          <h3>L'expérience de Asch fonctionne-t-elle encore aujourd'hui ?</h3>
          <p>
            Oui, avec des nuances. En 1996, Rod Bond et Peter Smith ont rassemblé les études reprenant la tâche des lignes : dans les 44 reproductions les plus fidèles, le taux moyen d'erreur était de 25 %, un peu moins que chez Asch. En 2023, Axel Franzen et Sebastian Mader (Université de Berne, Suisse) ont refait l'expérience avec 210 personnes.
          </p>

          {/* StatBlock 2 : indigo */}
          <div className="not-prose my-6 bg-indigo-50 dark:bg-indigo-950/30 p-5 rounded-lg border border-indigo-200 dark:border-indigo-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 leading-none">33&nbsp;%</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">
                  d'erreurs sous la pression du groupe, soixante-dix ans après Asch. Quand les bonnes réponses étaient payées, le taux baissait à 25 % sans disparaître. Et sur des questions politiques générales, l'avis affiché par le groupe déplaçait les réponses de 38 points en moyenne.
                </p>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                  Franzen A. &amp; Mader S., <em>PLOS ONE</em>, 2023, DOI : 10.1371/journal.pone.0294325
                </p>
              </div>
            </div>
          </div>

          {/* H2 : pourquoi */}
          <h2 id="pourquoi">Pourquoi se conforme-t-on au groupe ?</h2>
          <p>
            On imagine volontiers que céder au groupe trahit un manque de caractère. En 1955, Morton Deutsch et Harold Gerard proposent une autre lecture : le conformisme répond à deux besoins ordinaires, avoir raison et être accepté.
          </p>

          <h3>L'influence informationnelle : « ils savent sûrement mieux que moi »</h3>
          <p>
            Dans le doute, les autres sont une source d'information. Si tout le monde lève les yeux dans la rue, tu les lèves aussi, et tu as souvent raison de le faire. Plus la situation est ambiguë, plus ce réflexe pèse. Il peut changer réellement ce que l'on croit. Ce type de raccourci rejoint les <Link to="/blog/biais-cognitifs-liste-psychologie/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">biais cognitifs qui orientent nos décisions</Link>.
          </p>

          <h3>L'influence normative : « je ne veux pas être celui qui détonne »</h3>
          <p>
            Ici, on suit le groupe pour être accepté, même en pensant qu'il se trompe. Se démarquer a un coût social : des regards, une remarque, parfois une mise à l'écart, dont l'article sur <Link to="/blog/surmonter-rejet-social/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">les effets du rejet social</Link> détaille les mécanismes. Cette influence change surtout ce que l'on montre, moins ce que l'on pense.
          </p>
          <p>
            Pourquoi le regard des autres nous touche-t-il autant ? C'est la question qui ouvre notre guide gratuit <Link to="/#newsletter" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">« Le deuxième regard »</Link>, douze expériences de psychologie à lire et à essayer.
          </p>

          {/* H2 : Milgram */}
          <h2 id="milgram">Conformisme ou obéissance : que montre l'expérience de Milgram ?</h2>
          <p>
            On range souvent Asch et Milgram dans le même tiroir. Ce sont pourtant deux pressions différentes. Le conformisme de Asch est <strong>horizontal</strong> : on s'aligne sur des égaux, sans consigne. L'obéissance de Milgram est <strong>verticale</strong> : on exécute l'ordre d'une autorité.
          </p>

          <div className="not-prose my-6 overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <caption className="sr-only">Comparaison entre le conformisme étudié par Asch et l'obéissance étudiée par Milgram</caption>
              <thead>
                <tr className="border-b border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100">
                  <th scope="col" className="py-2 pr-3 font-semibold"><span className="sr-only">Critère</span></th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Conformisme (Asch)</th>
                  <th scope="col" className="py-2 font-semibold">Obéissance (Milgram)</th>
                </tr>
              </thead>
              <tbody className="text-neutral-700 dark:text-neutral-300">
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Source</th>
                  <td className="py-2 pr-3">Un groupe d'égaux</td>
                  <td className="py-2">Une autorité</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Ordre donné</th>
                  <td className="py-2 pr-3">Aucun</td>
                  <td className="py-2">Oui, répété</td>
                </tr>
                <tr className="align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Résultat</th>
                  <td className="py-2 pr-3">36,8 % de réponses alignées sur l'erreur</td>
                  <td className="py-2">26 participants sur 40 jusqu'au bout</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p>
            Dans la première expérience publiée par Stanley Milgram (Yale University, États-Unis), un expérimentateur demande au participant d'envoyer des décharges de plus en plus fortes à un autre volontaire, en réalité un complice qui ne reçoit rien. À 300 volts, celui-ci frappe contre le mur, puis ne répond plus. L'expérimentateur, lui, insiste pour continuer.
          </p>

          {/* StatBlock 3 : indigo */}
          <div className="not-prose my-6 bg-indigo-50 dark:bg-indigo-950/30 p-5 rounded-lg border border-indigo-200 dark:border-indigo-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 leading-none">65&nbsp;%</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">
                  des participants, soit 26 hommes sur 40, sont allés jusqu'au niveau de choc le plus élevé. Ce chiffre vaut pour cette version de l'expérience. Il mesure l'obéissance à une autorité, pas l'alignement sur un groupe.
                </p>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                  Milgram S., <em>Behavioral Study of Obedience</em>, <em>Journal of Abnormal and Social Psychology</em>, 1963, DOI : 10.1037/h0040525
                </p>
              </div>
            </div>
          </div>

          <p>
            Pour des raisons éthiques, l'étude ne peut plus être refaite à l'identique. En 2009, Jerry Burger (Santa Clara University, États-Unis) en a publié une reproduction partielle, arrêtée à 150 volts : les taux d'obéissance n'étaient que légèrement inférieurs à ceux de Milgram.
          </p>

          {/* H2 : cerveau */}
          <h2 id="cerveau">Que se passe-t-il dans le cerveau quand on se conforme ?</h2>
          <p>
            Deux études d'imagerie sont souvent citées. Elles sont éclairantes, mais portent sur de petits groupes et des tâches précises : elles décrivent des corrélations, pas une « zone du conformisme ».
          </p>

          <h3>Un signal d'écart avec le groupe</h3>
          <p>
            En 2009, l'équipe de Vasily Klucharev (alors au centre Donders de Nimègue, Pays-Bas) demande à des participants de noter l'attrait de visages, puis leur montre la note du groupe. Quand les deux divergent, l'activité change dans la zone cingulaire rostrale et le striatum ventral, deux régions impliquées dans l'apprentissage par l'erreur et la récompense. Plus ce signal est marqué, plus la personne rapproche ensuite sa note de celle du groupe. Se conformer ressemblerait donc, en partie, à un apprentissage.
          </p>

          <h3>Ce que coûte l'indépendance</h3>
          <p>
            En 2005, Gregory Berns (Emory University, États-Unis) utilise un exercice de rotation mentale où le groupe donne parfois de mauvaises réponses. Chez ceux qui maintiennent leur propre réponse, l'amygdale et le noyau caudé sont plus actifs. L'amygdale participe au traitement de ce qui est important sur le plan émotionnel ; elle appartient à ce qu'on appelle le <Link to="/blog/systeme-limbique-cerveau-emotionnel/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">système limbique</Link>. Les auteurs y voient un indice que faire cavalier seul n'est pas neutre émotionnellement. Si contredire tout le monde te met mal à l'aise, ce malaise ne prouve pas que tu as tort.
          </p>

          {/* H2 : personnalité */}
          <h2 id="personnalite">Certaines personnalités se conforment-elles moins ?</h2>
          <p>
            Un peu, peut-être, mais bien moins qu'on ne l'imagine. Dans l'étude suisse de 2023, ni l'intelligence, ni l'estime de soi, ni le besoin d'approbation n'étaient clairement liés au conformisme. Parmi les cinq grands traits de personnalité, un seul ressortait : les personnes plus <strong>ouvertes à l'expérience</strong> cédaient un peu moins. Les auteurs eux-mêmes demandent que ce résultat soit reproduit avant d'être tenu pour solide, car ils mesuraient la personnalité avec un questionnaire très court.
          </p>
          <p>
            La situation pèse donc lourd : la taille du groupe, son unanimité, la présence d'un allié. Si tu es curieux de savoir où tu te situes sur l'ouverture et les quatre autres traits, notre <Link to="/test-personnalite-big-five/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">test de personnalité Big Five</Link> est gratuit. Il ne mesure pas ton conformisme et ne le prédit pas.
          </p>

          {/* H2 : résister */}
          <h2 id="resister">Comment résister à la pression du groupe ?</h2>
          <p>
            Voici cinq leviers. Le premier et le quatrième s'appuient directement sur des expériences ; les autres sont des applications raisonnables de ce qui précède, pas des recettes prouvées.
          </p>
          <ol>
            <li><strong>Trouver un allié.</strong> C'est le levier le mieux établi : chez Asch, une seule voix juste divisait les erreurs par quatre environ. Avant une réunion délicate, parle de ton doute à une personne. Et si tu vois quelqu'un isolé avec un argument valable, dis-le : tu deviens cet allié.</li>
            <li><strong>Nommer la pression.</strong> Se dire « là, je ressens la pression du groupe » aide à séparer deux questions : suis-je mal à l'aise, et ai-je tort ?</li>
            <li><strong>Distinguer information et peur du rejet.</strong> Demande-toi si tu cèdes parce que le groupe a de meilleures raisons, ou seulement pour être accepté. Changer d'avis devant un bon argument n'est pas du conformisme, c'est de la <Link to="/blog/pensee-critique-developper/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">pensée critique</Link>.</li>
            <li><strong>S'engager avant d'entendre le groupe.</strong> Deutsch et Gerard l'ont observé en 1955 : ceux qui avaient noté leur réponse avant d'entendre les autres se laissaient moins influencer. Écris ton avis avant la réunion, ou demande que chacun note le sien avant le tour de table.</li>
            <li><strong>Rester cohérent, sans se rigidifier.</strong> Une position stable et argumentée est mieux entendue qu'une opposition changeante. C'est aussi la base pour <Link to="/blog/resoudre-un-conflit-methodes-psychologie/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">tenir sa position dans un désaccord</Link> sans braquer l'autre.</li>
          </ol>

          <h3>Une minorité peut-elle changer la majorité ?</h3>
          <p>
            C'est la question posée par Serge Moscovici (France) en 1969. Il montre des diapositives bleues à des groupes où deux complices affirment qu'elles sont vertes. Quand ces deux personnes ne varient jamais, environ 8 % des réponses des autres deviennent « vertes ». Quand elles hésitent, l'effet disparaît presque.
          </p>
          <p>
            L'effet est réel, mais modeste. Une méta-analyse de 97 expériences (Wendy Wood, 1994) précise comment il agit : une minorité cohérente influence surtout ce que les gens pensent en privé, et souvent sur des sujets voisins plutôt que sur la question débattue. On te donnera donc rarement raison sur le moment, même quand ton argument a fait son chemin. Savoir lire ces dynamiques fait partie des <Link to="/blog/intelligence-sociale-competences-relationnelles/" className="text-violet-600 dark:text-violet-400 underline underline-offset-2">compétences de l'intelligence sociale</Link>.
          </p>

          {/* H2 : à retenir */}
          <h2>À retenir sur le conformisme</h2>
          <div className="not-prose my-6 bg-neutral-50 dark:bg-neutral-900 p-6 rounded-lg border border-neutral-200 dark:border-neutral-700">
            <p className="text-sm font-bold text-neutral-800 dark:text-neutral-200 mb-2">Ce que l'on sait</p>
            <ul className="space-y-2 text-sm text-neutral-800 dark:text-neutral-200 mb-4">
              <li>✅ Le conformisme est l'alignement sur un groupe, sans ordre. L'obéissance répond à une autorité.</li>
              <li>✅ Chez Asch, 36,8 % des réponses suivaient l'erreur du groupe ; un participant sur quatre n'a jamais cédé.</li>
              <li>✅ Un seul allié réduit fortement la pression.</li>
              <li>✅ L'effet a été retrouvé en 2023, à un niveau proche (33 %).</li>
            </ul>
            <p className="text-sm font-bold text-neutral-800 dark:text-neutral-200 mb-2">Ce qu'il faut nuancer</p>
            <ul className="space-y-2 text-sm text-neutral-800 dark:text-neutral-200">
              <li>⚠️ Se conformer n'est pas toujours une erreur : le groupe a parfois raison.</li>
              <li>⚠️ Il n'existe pas de « zone du conformisme » dans le cerveau, ni de profil conformiste bien établi.</li>
              <li>⚠️ Une minorité cohérente peut peser, mais son effet est modeste et souvent indirect.</li>
            </ul>
          </div>

          {/* FAQ */}
          <h2>Questions fréquentes sur le conformisme</h2>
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
            <p className="text-lg font-bold text-violet-900 dark:text-violet-100 mb-2">Checklist : résister à la pression sociale en 5 leviers</p>
            <p className="text-sm text-violet-700 dark:text-violet-300 mb-4">
              Une fiche A4 à imprimer : les 5 leviers pour reprendre la main face au groupe, le mécanisme psychologique de chacun et une phrase-clé à se dire dans le feu de l'action. Téléchargement libre, sans inscription. Vous pourrez aussi recevoir le guide « Le deuxième regard » par email.
            </p>
            <button
              type="button"
              onClick={() => setLeadModalOpen(true)}
              className="inline-block bg-violet-600 hover:bg-violet-700 text-white font-semibold px-6 py-3 rounded-lg text-sm transition-colors"
            >
              Télécharger la checklist anti-pression sociale (PDF gratuit)
            </button>
          </div>

          <EmailCaptureModal
            isOpen={leadModalOpen}
            onClose={() => setLeadModalOpen(false)}
            resourceTitle="Checklist anti-pression sociale"
            resourceFile="/Downloads/influence-sociale-conformisme-checklist.pdf"
          />

          {/* Sources scientifiques */}
          <h2>Sources scientifiques</h2>
          <ol className="text-sm space-y-2 text-neutral-600 dark:text-neutral-400 [overflow-wrap:anywhere]">
            <li>
              [1] Asch S.E., <em>Opinions and Social Pressure</em>, <em>Scientific American</em>, vol. 193(5), 1955, DOI : <a href="https://doi.org/10.1038/scientificamerican1155-31" className="underline" target="_blank" rel="noopener noreferrer">10.1038/scientificamerican1155-31</a>
            </li>
            <li>
              [2] Asch S.E., <em>Studies of Independence and Conformity: I. A Minority of One Against a Unanimous Majority</em>, <em>Psychological Monographs</em>, vol. 70(9), 1956, DOI : <a href="https://doi.org/10.1037/h0093718" className="underline" target="_blank" rel="noopener noreferrer">10.1037/h0093718</a>
            </li>
            <li>
              [3] Bond R. &amp; Smith P.B., <em>Culture and Conformity: A Meta-Analysis of Studies Using Asch's Line Judgment Task</em>, <em>Psychological Bulletin</em>, vol. 119(1), 1996, DOI : <a href="https://doi.org/10.1037/0033-2909.119.1.111" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0033-2909.119.1.111</a>
            </li>
            <li>
              [4] Franzen A. &amp; Mader S., <em>The Power of Social Influence: A Replication and Extension of the Asch Experiment</em>, <em>PLOS ONE</em>, vol. 18(11), 2023, DOI : <a href="https://doi.org/10.1371/journal.pone.0294325" className="underline" target="_blank" rel="noopener noreferrer">10.1371/journal.pone.0294325</a>
            </li>
            <li>
              [5] Willis R.H., <em>Two Dimensions of Conformity-Nonconformity</em>, <em>Sociometry</em>, vol. 26(4), 1963, DOI : <a href="https://doi.org/10.2307/2786152" className="underline" target="_blank" rel="noopener noreferrer">10.2307/2786152</a>
            </li>
            <li>
              [6] Kelman H.C., <em>Compliance, Identification, and Internalization: Three Processes of Attitude Change</em>, <em>Journal of Conflict Resolution</em>, vol. 2(1), 1958, DOI : <a href="https://doi.org/10.1177/002200275800200106" className="underline" target="_blank" rel="noopener noreferrer">10.1177/002200275800200106</a>
            </li>
            <li>
              [7] Deutsch M. &amp; Gerard H.B., <em>A Study of Normative and Informational Social Influences upon Individual Judgment</em>, <em>Journal of Abnormal and Social Psychology</em>, vol. 51(3), 1955, DOI : <a href="https://doi.org/10.1037/h0046408" className="underline" target="_blank" rel="noopener noreferrer">10.1037/h0046408</a>
            </li>
            <li>
              [8] Milgram S., <em>Behavioral Study of Obedience</em>, <em>Journal of Abnormal and Social Psychology</em>, vol. 67(4), 1963, DOI : <a href="https://doi.org/10.1037/h0040525" className="underline" target="_blank" rel="noopener noreferrer">10.1037/h0040525</a>
            </li>
            <li>
              [9] Burger J.M., <em>Replicating Milgram: Would People Still Obey Today?</em>, <em>American Psychologist</em>, vol. 64(1), 2009, DOI : <a href="https://doi.org/10.1037/a0010932" className="underline" target="_blank" rel="noopener noreferrer">10.1037/a0010932</a>
            </li>
            <li>
              [10] Klucharev V. et al., <em>Reinforcement Learning Signal Predicts Social Conformity</em>, <em>Neuron</em>, vol. 61(1), 2009, DOI : <a href="https://doi.org/10.1016/j.neuron.2008.11.027" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.neuron.2008.11.027</a>
            </li>
            <li>
              [11] Berns G.S. et al., <em>Neurobiological Correlates of Social Conformity and Independence During Mental Rotation</em>, <em>Biological Psychiatry</em>, vol. 58(3), 2005, DOI : <a href="https://doi.org/10.1016/j.biopsych.2005.04.012" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.biopsych.2005.04.012</a>
            </li>
            <li>
              [12] Moscovici S., Lage E. &amp; Naffrechoux M., <em>Influence of a Consistent Minority on the Responses of a Majority in a Color Perception Task</em>, <em>Sociometry</em>, vol. 32(4), 1969, DOI : <a href="https://doi.org/10.2307/2786541" className="underline" target="_blank" rel="noopener noreferrer">10.2307/2786541</a>
            </li>
            <li>
              [13] Wood W. et al., <em>Minority Influence: A Meta-Analytic Review of Social Influence Processes</em>, <em>Psychological Bulletin</em>, vol. 115(3), 1994, DOI : <a href="https://doi.org/10.1037/0033-2909.115.3.323" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0033-2909.115.3.323</a>
            </li>
          </ol>

        </div>
      </article>
    </>
  );
}
