// src/articles/SystemeLimbique.tsx
// Article optimisé SEO 2026 avec schemas JSON-LD complets
// Optimisé pour : Featured Snippets, Rich Results, E-E-A-T, GEO
// Auteur : Guesso | L'Éveil Mental
// Dernière mise à jour : 22 décembre 2026

import { Link } from "react-router-dom";
import SEO from "../components/SEO";

// ==================== MÉTADONNÉES ====================

const meta = {
  slug: "systeme-limbique-cerveau-emotionnel",
  title: "Système limbique : définition, rôle et émotions",
  description: "Système limbique, ou cerveau limbique : définition simple, composition, rôle dans les émotions et la mémoire, effets du stress, et ce que la science conteste.",
  cover: "/images/articles/systeme-limbique-cerveau-emotionnel-cover",
  datePublished: "2026-04-12T08:00:00+01:00",
  dateModified: "2026-12-22T08:00:00+01:00",
  tags: ["système limbique", "cerveau limbique", "émotions", "amygdale", "hippocampe", "neurosciences"],
  author: {
    "@type": "Person",
    "name": "Guesso",
    "url": "https://leveilmental.fr/a-propos/"
  },
  category: "Neurosciences",
  readingTime: "11 min",
  version: "2.0",
  verifiedDate: "Décembre 2026"
};

// ==================== FAQ DATA ====================

const faqData = [
  {
    question: "C'est quoi le système limbique ?",
    answer: "Le système limbique est un ensemble de structures situées au centre et sur la face interne du cerveau, dont l'amygdale, l'hippocampe et le cortex cingulaire. Il participe aux émotions, à la mémoire et à la motivation. Le terme reste pratique, mais plusieurs chercheurs estiment qu'il réunit en réalité plusieurs réseaux distincts."
  },
  {
    question: "Quelles sont les parties du système limbique ?",
    answer: "Les structures les plus souvent citées sont l'amygdale, l'hippocampe, l'hypothalamus, le cortex cingulaire et certains noyaux du thalamus. Selon les auteurs, on y ajoute le cortex orbitofrontal, l'insula ou le noyau accumbens. Il n'existe pas de liste officielle : la composition dépend du modèle anatomique retenu."
  },
  {
    question: "L'hypothalamus fait-il partie du système limbique ?",
    answer: "Oui, dans la plupart des descriptions. L'hypothalamus figure déjà dans le circuit des émotions proposé par James Papez en 1937. Il relie l'activité du cerveau aux réactions du corps : rythme cardiaque, température, faim et hormones du stress. Certains modèles le placent plutôt parmi les régions étroitement connectées au système limbique."
  },
  {
    question: "Quelle partie du cerveau gère les émotions ?",
    answer: "Aucune zone ne gère à elle seule les émotions. Une synthèse de 2012 menée par Kristen Lindquist montre qu'elles mobilisent un ensemble de régions en interaction : amygdale, insula, cortex cingulaire, cortex préfrontal. Ces régions servent aussi à d'autres fonctions. L'amygdale compte dans la peur, mais elle n'est pas le siège des émotions."
  },
  {
    question: "Où se trouve le système limbique dans le cerveau ?",
    answer: "Il se situe en profondeur, sur la face interne des deux hémisphères, autour du corps calleux et du haut du tronc cérébral. L'amygdale et l'hippocampe se trouvent dans la partie interne des lobes temporaux, à peu près à hauteur des oreilles. Son nom vient du latin limbus, qui signifie bordure."
  },
  {
    question: "Avons-nous vraiment trois cerveaux : reptilien, limbique et néocortex ?",
    answer: "Non. Cette théorie de Paul MacLean, dite du cerveau triunique, est abandonnée par les spécialistes de l'évolution du cerveau. Les vertébrés partagent les mêmes grandes régions cérébrales, qui se sont transformées au fil de l'évolution. Aucune couche émotionnelle ne s'est ajoutée sur un cerveau de reptile (Cesario, 2020)."
  },
  {
    question: "Quel est l'impact du stress sur le cerveau limbique ?",
    answer: "Un stress ponctuel mobilise l'amygdale, l'hypothalamus et l'hippocampe pour adapter le corps. Un stress prolongé peut remodeler l'hippocampe, l'amygdale et le cortex préfrontal, un phénomène surtout démontré chez l'animal. Chez l'humain, les différences de volume observées sont faibles, et leur cause reste discutée."
  },
  {
    question: "Comment calmer son système limbique ?",
    answer: "On ne peut pas éteindre une zone du cerveau, mais on peut agir sur ses réactions. Réinterpréter la situation diminue l'activité de l'amygdale dans les études d'imagerie. La respiration lente et l'activité physique régulière aident aussi à faire face au stress. Si l'anxiété s'installe, l'avis d'un professionnel de santé reste préférable."
  }
];

// ==================== COMPOSANT ====================

export default function SystemeLimbique() {
  const site = import.meta.env.VITE_SITE_URL?.replace(/\/$/, "") || "https://leveilmental.fr";
  const url = `${site}/blog/${meta.slug}/`;
  const og = `${site}/og?title=${encodeURIComponent(meta.title)}&tag=${encodeURIComponent(meta.category)}`;

  // ==================== SCHEMAS JSON-LD ====================

  const schemaBlogPosting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: meta.title,
    description: meta.description,
    image: og,
    datePublished: meta.datePublished,
    dateModified: meta.dateModified,
    author: {
      "@type": "Person",
      "name": "Guesso",
      "url": "https://leveilmental.fr/a-propos/"
    },
    publisher: {
      "@type": "Organization",
      "name": "L'Éveil Mental",
      "url": site,
      "logo": {
        "@type": "ImageObject",
        "url": `${site}/images/logo.webp`,
        "width": 600,
        "height": 150
      }
    },
    about: {
      "@type": "DefinedTerm",
      "name": "Système limbique",
      "description": "Ensemble de structures cérébrales, dont l'amygdale, l'hippocampe et le cortex cingulaire, associées aux émotions, à la mémoire et à la motivation"
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    keywords: meta.tags.join(", "),
    inLanguage: "fr-FR",
    articleSection: meta.category,
    wordCount: 3000
  };

  const schemaBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: site },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${site}/blog/` },
      { "@type": "ListItem", position: 3, name: "Neurosciences", item: `${site}/blog/?category=neurosciences` },
      { "@type": "ListItem", position: 4, name: meta.title }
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
        jsonLd={[schemaBlogPosting, schemaBreadcrumb, schemaFAQ]}
      />

      <article className="prose prose-neutral dark:prose-invert mx-auto px-4 sm:px-6 lg:px-8">

        <header className="not-prose mb-12">

          {/* Fil d'Ariane 4 niveaux */}
          <nav aria-label="Fil d'Ariane" className="text-sm mb-6">
            <Link to="/" className="text-neutral-500 hover:text-neutral-700 dark:text-neutral-400">Accueil</Link>
            <span className="mx-2 text-neutral-400" aria-hidden>›</span>
            <Link to="/blog/" className="text-neutral-500 hover:text-neutral-700 dark:text-neutral-400">Blog</Link>
            <span className="mx-2 text-neutral-400" aria-hidden>›</span>
            <Link to="/blog/?category=neurosciences" className="text-neutral-500 hover:text-neutral-700 dark:text-neutral-400">Neurosciences</Link>
            <span className="mx-2 text-neutral-400" aria-hidden>›</span>
            <span aria-current="page" className="text-neutral-700 dark:text-neutral-300 inline-block max-w-full truncate align-bottom">{meta.title}</span>
          </nav>

          {/* Badges */}
          <div className="flex items-center gap-3 mb-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
              Neurosciences
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              Émotions
            </span>
          </div>

          {/* H1 */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 dark:text-white mb-4 leading-tight">
            {meta.title}
          </h1>

          {/* Description */}
          <p className="text-lg sm:text-xl text-neutral-600 dark:text-neutral-300 mb-4 leading-relaxed">
            {meta.description}
          </p>

          {/* Signal fraîcheur */}
          <div className="text-xs text-neutral-500 dark:text-neutral-500 mt-2 mb-6">
            Version {meta.version}, {meta.verifiedDate} | 32 sources vérifiées, 1937-2024
          </div>

          {/* Métadonnées */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-500 dark:text-neutral-400 mb-8">
            <span>par {meta.author.name}</span>
            <span className="hidden sm:inline text-neutral-400" aria-hidden>•</span>
            <span>{meta.readingTime} de lecture</span>
            <span className="hidden sm:inline text-neutral-400" aria-hidden>•</span>
            <time dateTime={meta.datePublished}>
              {new Date(meta.datePublished).toLocaleDateString("fr-FR", { timeZone: "UTC", day: "2-digit", month: "long", year: "numeric" })}
            </time>
            <span className="hidden sm:inline text-neutral-400" aria-hidden>•</span>
            <div className="flex gap-1 flex-wrap">
              {meta.tags.map((tag, i) => (
                <span key={tag} className="text-indigo-600 dark:text-indigo-400">
                  #{tag}{i < meta.tags.length - 1 && " "}
                </span>
              ))}
            </div>
          </div>

          {/* Image de couverture */}
          <div className="rounded-xl overflow-hidden shadow-lg">
            <img
              src={`${meta.cover}.webp`}
              alt="Illustration artistique du système limbique : un cerveau transparent vu de profil, avec les structures profondes éclairées en jaune et en violet au centre"
              width={1200}
              height={630}
              className="w-full h-auto rounded-2xl"
              loading="eager"
              decoding="async"
            />
          </div>
        </header>

        <div className="mt-10">

          {/* QUICK ANSWER BLOCK : dans les 200 premiers mots */}
          <div className="not-prose my-8 bg-emerald-50 dark:bg-emerald-950/30 p-6 rounded-lg border-l-4 border-emerald-500">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide mb-2">Réponse rapide</p>
            <p className="text-emerald-800 dark:text-emerald-200 text-sm leading-relaxed">
              <strong>En bref :</strong> Le système limbique, aussi appelé cerveau limbique, est le nom donné depuis 1952 à un ensemble de structures profondes du cerveau qui participent aux émotions, à la mémoire et à la motivation : notamment l'amygdale, l'hippocampe, l'hypothalamus et le cortex cingulaire. Ce n'est pas un « centre des émotions » : les neurosciences actuelles y voient plutôt plusieurs réseaux, reliés au reste du cerveau.
            </p>
            <p className="text-emerald-700 dark:text-emerald-300 text-xs mt-2">
              <strong>Sources :</strong> Catani et al., <em>Neuroscience &amp; Biobehavioral Reviews</em>, 2013 ; Rolls, <em>Cortex</em>, 2015 ; Lindquist et al., <em>Behavioral and Brain Sciences</em>, 2012.
            </p>
          </div>

          <p>
            Tu as déjà sursauté à un bruit avant même de savoir d'où il venait ? Ou retrouvé, grâce à une odeur, un souvenir vieux de vingt ans ? On attribue souvent ces réactions au <strong>système limbique</strong>, le fameux « cerveau émotionnel ».
          </p>

          <p>
            L'idée est utile, mais elle est souvent simplifiée à l'excès. Cet article explique ce qu'est le système limbique, de quoi il se compose, quel est son rôle dans les émotions, et pourquoi une partie des neuroscientifiques aimerait se passer du terme.
          </p>

          <h2 id="definition-systeme-limbique">Qu'est-ce que le système limbique ? Définition</h2>

          <p>
            <strong>Le système limbique est un ensemble de structures cérébrales, situées en profondeur et sur la face interne des hémisphères, qui participent aux émotions, à la mémoire et à la motivation.</strong> Son nom vient du latin <em>limbus</em>, « bordure » : ces régions forment une sorte d'anneau autour du centre du cerveau.
          </p>

          <p>
            Le concept s'est construit en trois temps. Au XIX<sup>e</sup> siècle, le médecin français Paul Broca décrit un « grand lobe limbique ». En 1937, l'anatomiste américain James Papez propose un circuit cérébral des émotions. En 1952, Paul MacLean, alors à l'université Yale, popularise l'expression « système limbique ».
          </p>

          <h3>Système limbique, cerveau limbique, lobe limbique : quelle différence ?</h3>

          <ul>
            <li><strong>Système limbique</strong> et <strong>cerveau limbique</strong> sont souvent employés l'un pour l'autre. Le second renvoie parfois à la théorie des trois cerveaux, aujourd'hui abandonnée.</li>
            <li><strong>Lobe limbique</strong> est plus précis : il désigne la partie corticale, visible sur la face interne du cerveau, sans les noyaux profonds.</li>
            <li><strong>Cerveau émotionnel</strong> est une image. Elle est parlante, mais trompeuse, car ces régions ne servent pas qu'aux émotions.</li>
          </ul>

          <h2 id="composition-systeme-limbique">Quelle est la composition du système limbique ?</h2>

          <p>
            Il n'existe pas de liste officielle : la composition varie d'un auteur à l'autre. Voici les structures les plus souvent citées, avec leur rôle principal.
          </p>

          <div className="not-prose my-6 overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <caption className="sr-only">Structures du système limbique, avec leur emplacement et leur rôle principal</caption>
              <thead>
                <tr className="border-b border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100">
                  <th scope="col" className="py-2 pr-3 font-semibold">Structure</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Où ?</th>
                  <th scope="col" className="py-2 font-semibold">Rôle principal</th>
                </tr>
              </thead>
              <tbody className="text-neutral-700 dark:text-neutral-300">
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Amygdale</th>
                  <td className="py-2 pr-3">Dans le lobe temporal, en avant de l'hippocampe</td>
                  <td className="py-2">Repère ce qui est important ou menaçant, participe à la peur et aux souvenirs émotionnels</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Hippocampe</th>
                  <td className="py-2 pr-3">Dans la partie interne du lobe temporal</td>
                  <td className="py-2">Forme les nouveaux souvenirs et aide à se repérer dans l'espace</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Hypothalamus</th>
                  <td className="py-2 pr-3">À la base du cerveau, au-dessus de l'hypophyse</td>
                  <td className="py-2">Relie le cerveau au corps : hormones, rythme cardiaque, faim, température</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Cortex cingulaire</th>
                  <td className="py-2 pr-3">Au-dessus du corps calleux</td>
                  <td className="py-2">Participe aux émotions, à l'attention et au choix des actions</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Noyaux antérieurs du thalamus</th>
                  <td className="py-2 pr-3">Au centre du cerveau</td>
                  <td className="py-2">Relaient l'information entre l'hippocampe et le cortex cingulaire</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Selon les auteurs : cortex orbitofrontal, insula, noyau accumbens</th>
                  <td className="py-2 pr-3">Avant du cerveau et régions profondes</td>
                  <td className="py-2">Valeur des récompenses, perception de l'état du corps, motivation</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p>
            L'amygdale et l'hippocampe existent en double, un exemplaire dans chaque hémisphère. En 2013, Marco Catani (King's College London, Royaume-Uni) et ses collègues ont proposé de répartir l'ensemble en <strong>trois réseaux</strong> qui se recouvrent en partie : un pour la mémoire et l'orientation, un pour relier sensations, émotions et comportement, et un pour les souvenirs personnels et la pensée tournée vers soi.
          </p>

          <h2 id="comment-systeme-limbique-genere-emotions">Quel est le rôle du système limbique dans les émotions ?</h2>

          <p>
            Le système limbique contribue aux émotions, mais il ne les produit pas seul. En 2012, l'équipe de Kristen Lindquist a rassemblé les études d'imagerie disponibles et n'a trouvé que peu d'éléments en faveur d'une zone propre à chaque émotion. La peur, la joie ou la colère mobilisent plutôt un ensemble de régions qui servent aussi à autre chose.
          </p>

          <p>
            Le débat n'est pas clos : une autre méta-analyse, publiée en 2010 par Katherine Vytal et Stephan Hamann, distingue des profils d'activation différents selon les émotions. Mais, là encore, il s'agit de profils répartis dans le cerveau, pas d'un « bouton » unique par émotion.
          </p>

          <h3>L'amygdale est-elle le centre de la peur ?</h3>

          <p>
            Pas tout à fait. Une patiente connue sous les initiales S.M. a perdu ses deux amygdales. Face à des serpents, dans une maison hantée ou devant des films effrayants, elle n'a montré aucune peur, alors qu'elle ressentait bien les autres émotions (Feinstein, 2011).
          </p>

          <p>
            On pourrait en conclure que l'amygdale fabrique la peur. Mais deux ans plus tard, la même équipe a obtenu un résultat inattendu.
          </p>

          <div className="not-prose my-6 bg-indigo-50 dark:bg-indigo-950/30 p-5 rounded-lg border border-indigo-200 dark:border-indigo-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 leading-none">3</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">
                  patients dont les deux amygdales sont lésées ont ressenti de la peur, et même fait une attaque de panique, en inhalant de l'air enrichi à 35 % de CO₂. L'amygdale n'est donc pas indispensable à la peur, surtout quand le danger vient de l'intérieur du corps.
                </p>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                  Feinstein et al., <em>Nature Neuroscience</em>, 2013
                </p>
              </div>
            </div>
          </div>

          <p>
            Joseph LeDoux (New York University, États-Unis), dont les travaux ont rendu l'amygdale célèbre, invite lui-même à distinguer deux choses : les circuits qui <strong>détectent la menace</strong> et préparent le corps, et ceux qui produisent la <strong>sensation consciente</strong> d'avoir peur (LeDoux et Pine, 2016). Cette distinction éclaire aussi <Link to="/blog/anxiete-mecanismes-neurologiques-solutions-scientifiques/" className="text-indigo-600 dark:text-indigo-400 hover:underline">les mécanismes de l'anxiété</Link>.
          </p>

          <h3>Pourquoi réagit-on avant de réfléchir ?</h3>

          <p>
            Chez l'animal, LeDoux a décrit deux trajets vers l'amygdale : l'un, court et imprécis, passe directement par le thalamus ; l'autre, plus long et plus détaillé, passe par le cortex. Chez l'humain, des enregistrements réalisés à l'intérieur du cerveau ont montré une réponse de l'amygdale dès <strong>74 millisecondes</strong> devant des visages apeurés, avant celle du cortex visuel (Méndez-Bértolo, 2016).
          </p>

          <p>
            L'existence d'une « voie rapide » reste pourtant discutée. Luiz Pessoa et Ralph Adolphs soutiennent que le cortex joue un rôle bien plus important qu'on ne le dit, et que plusieurs trajets fonctionnent en parallèle. L'image de l'alarme qui se déclenche avant la réflexion est donc utile, à condition de ne pas la prendre au pied de la lettre.
          </p>

          <h3>Quel rôle joue-t-il dans la mémoire ?</h3>

          <p>
            En 1957, William Scoville et Brenda Milner décrivent notamment un patient opéré des deux côtés de la partie interne des lobes temporaux, hippocampe compris. Il ne parvient presque plus à former de nouveaux souvenirs. L'hippocampe est depuis reconnu comme une pièce centrale de la mémoire des événements.
          </p>

          <p>
            L'amygdale, elle, semble renforcer le souvenir de ce qui nous a émus : un patient dont les deux amygdales étaient lésées ne bénéficiait pas de ce « bonus » émotionnel (Cahill, 1995). C'est une piste pour comprendre pourquoi on se rappelle mieux un premier baiser qu'un mardi ordinaire. Au niveau des neurones, l'apprentissage repose sur la <Link to="/blog/plasticite-synaptique-apprentissage-cerveau/" className="text-indigo-600 dark:text-indigo-400 hover:underline">plasticité synaptique</Link>.
          </p>

          <h3>Le système limbique décide-t-il à notre place ?</h3>

          <p>
            Non, mais les émotions pèsent sur nos choix. Dans une expérience célèbre de jeu de cartes, des patients atteints d'une lésion du cortex préfrontal continuaient à faire de mauvais choix, même après avoir compris quelle était la bonne stratégie (Bechara, 1997). L'interprétation de cette étude est débattue : en 2004, Tiago Maia et James McClelland ont montré que les participants en savaient plus sur le jeu qu'on ne le croyait. Dire que le système limbique « contrôle » nos décisions va donc trop loin.
          </p>

          <h2 id="concept-systeme-limbique-critique">Le cerveau limbique existe-t-il vraiment ?</h2>

          <p>
            Les structures existent, bien sûr. C'est leur regroupement en un seul « système » qui pose problème. Pour Edmund Rolls (Oxford Centre for Computational Neuroscience, Royaume-Uni), l'idée d'un système limbique unique est dépassée : l'amygdale et le cortex orbitofrontal servent surtout aux émotions, l'hippocampe et ses connexions surtout à la mémoire, et les deux ensembles fonctionnent de façon largement indépendante.
          </p>

          <p>
            D'autres, comme Catani, préfèrent mettre le modèle à jour plutôt que l'abandonner. En pratique, « système limbique » reste un raccourci commode, à condition de se rappeler qu'il désigne plusieurs réseaux.
          </p>

          <h3>Modèle historique et connaissances actuelles</h3>

          <div className="not-prose my-6 overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <caption className="sr-only">Le système limbique : ce que proposait le modèle historique et ce que l'on sait aujourd'hui</caption>
              <thead>
                <tr className="border-b border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100">
                  <th scope="col" className="py-2 pr-3 font-semibold">Modèle historique</th>
                  <th scope="col" className="py-2 font-semibold">Ce que l'on sait aujourd'hui</th>
                </tr>
              </thead>
              <tbody className="text-neutral-700 dark:text-neutral-300">
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <td className="py-2 pr-3">Un seul système produit les émotions (MacLean, 1952)</td>
                  <td className="py-2">Plusieurs réseaux se recouvrent, et l'un d'eux sert surtout à la mémoire (Catani, 2013 ; Rolls, 2015)</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <td className="py-2 pr-3">L'hippocampe est au cœur du circuit des émotions (Papez, 1937)</td>
                  <td className="py-2">L'hippocampe sert d'abord à la mémoire des événements et à l'orientation dans l'espace</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <td className="py-2 pr-3">Les émotions ont leur siège dans une région à part</td>
                  <td className="py-2">Elles mobilisent aussi le cortex ; leur organisation exacte reste débattue (Lindquist, 2012 ; Vytal, 2010)</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <td className="py-2 pr-3">Un cerveau émotionnel s'est ajouté à un cerveau de reptile</td>
                  <td className="py-2">Les vertébrés partagent les mêmes grandes régions, transformées par l'évolution (Cesario, 2020)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>D'où vient le mythe du « cerveau reptilien » ?</h3>

          <p>
            MacLean a aussi imaginé que nous aurions trois cerveaux empilés : un cerveau reptilien pour l'instinct, un cerveau limbique pour les émotions et un néocortex pour la raison. L'image est restée célèbre, mais elle ne correspond pas à ce que l'on sait de l'évolution.
          </p>

          <p>
            Joseph Cesario, David Johnson et Heather Eisthen le résument dans le titre d'un article de 2020 : ton cerveau n'est pas un oignon avec un petit reptile à l'intérieur. Les vertébrés partagent les mêmes grandes régions cérébrales. L'évolution les a transformées, elle n'a pas ajouté des couches les unes sur les autres. Émotion et raison ne sont donc pas deux étages en guerre.
          </p>

          <h2 id="stress-systeme-limbique">Quel est l'impact du stress sur le système limbique ?</h2>

          <p>
            Face à une situation menaçante, l'hypothalamus lance deux réponses. La première, nerveuse, libère de l'adrénaline en quelques secondes. La seconde, hormonale, passe par l'hypophyse et les glandes surrénales, et aboutit à la libération de <Link to="/blog/cortisol-stress-chronique-cerveau-memoire/" className="text-indigo-600 dark:text-indigo-400 hover:underline">cortisol</Link>. Toutes les contraintes n'ont pas le même effet : d'après une méta-analyse de 208 études, le cortisol monte surtout quand la situation est incontrôlable ou que l'on se sent jugé (Dickerson et Kemeny, 2004).
          </p>

          <p>
            À court terme, cette réponse protège. C'est sa répétition qui use l'organisme, ce que Bruce McEwen (Rockefeller University, États-Unis) appelait la <strong>charge allostatique</strong>. Un stress prolongé peut remodeler l'hippocampe, l'amygdale et le cortex préfrontal. L'essentiel de ces preuves vient de l'animal (McEwen, 2007 ; Arnsten, 2009). Le stress ne reste pas non plus cantonné à la tête : le cerveau et le système digestif s'influencent dans les deux sens, comme l'explique notre article sur l'<Link to="/blog/axe-intestin-cerveau-microbiote-humeur/" className="text-indigo-600 dark:text-indigo-400 hover:underline">axe intestin-cerveau</Link>.
          </p>

          <h3>Le stress rétrécit-il l'hippocampe ?</h3>

          <p>
            C'est souvent affirmé, avec des chiffres impressionnants tirés de petites études. Les données les plus larges sont plus mesurées.
          </p>

          <div className="not-prose my-6 bg-violet-50 dark:bg-violet-950/30 p-5 rounded-lg border border-violet-200 dark:border-violet-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-violet-600 dark:text-violet-400 leading-none">1,24&nbsp;%</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-violet-900 dark:text-violet-100">
                  de volume en moins pour l'hippocampe, en moyenne, chez 1 728 personnes ayant une dépression, comparées à 7 199 personnes sans dépression. L'écart concerne surtout les dépressions récurrentes ; il n'apparaît pas lors d'un premier épisode.
                </p>
                <p className="text-xs text-violet-600 dark:text-violet-400 mt-1">
                  Schmaal et al., consortium ENIGMA, <em>Molecular Psychiatry</em>, 2016
                </p>
              </div>
            </div>
          </div>

          <p>
            Et une différence n'est pas une cause. Chez de vrais jumeaux dont un seul avait connu le combat, l'hippocampe plus petit associé au stress post-traumatique sévère se retrouvait aussi chez le jumeau <em>non exposé</em> (Gilbertson, 2002). Il s'agirait donc, au moins en partie, d'une vulnérabilité présente avant le traumatisme.
          </p>

          <h2 id="cortex-prefrontal-regulation-amygdale">Comment le cortex préfrontal régule-t-il les émotions ?</h2>

          <p>
            Le cortex préfrontal, à l'avant du cerveau, participe à la régulation des émotions en dialoguant avec d'autres régions, dont l'amygdale. La stratégie la plus étudiée est la <strong>réinterprétation</strong> (ou recadrage cognitif) : changer la façon de voir une situation pour en changer l'effet.
          </p>

          <div className="not-prose my-6 bg-rose-50 dark:bg-rose-950/30 p-5 rounded-lg border border-rose-200 dark:border-rose-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-rose-600 dark:text-rose-400 leading-none">48</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-rose-900 dark:text-rose-100">
                  études d'imagerie réunies dans une méta-analyse : réinterpréter une situation active des régions du contrôle cognitif et modifie l'activité de l'amygdale, des deux côtés du cerveau.
                </p>
                <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                  Buhle et al., <em>Cerebral Cortex</em>, 2014
                </p>
              </div>
            </div>
          </div>

          <p>
            Une autre méta-analyse, portant sur 15 études, montre que l'amygdale et plusieurs zones du cortex préfrontal coordonnent davantage leur activité pendant cet effort (Berboth et Morawetz, 2021). Tu trouveras la méthode pas à pas dans notre guide des <Link to="/blog/regulation-emotionnelle-techniques-psychologie/" className="text-indigo-600 dark:text-indigo-400 hover:underline">techniques de régulation émotionnelle</Link>.
          </p>

          <h3>Que se passe-t-il dans la dépression et le trouble bipolaire ?</h3>

          <p>
            En moyenne, les études d'imagerie trouvent des différences dans ces réseaux. Une méta-analyse de 33 études, qui regroupe dépression et trouble bipolaire, relève une activité plus forte de l'insula et plus faible de zones préfrontales pendant la régulation des émotions (Wu, 2024). Une autre, consacrée au trouble bipolaire, observe une amygdale et un hippocampe plus actifs face à des stimuli émotionnels, mais seulement chez les personnes stabilisées, en dehors des épisodes (Mesbah, 2023 : 20 études sur ce point, 324 patients).
          </p>

          <p>
            Ce sont des moyennes de groupe. Elles ne permettent ni de poser un diagnostic à partir d'une image du cerveau, ni de dire que le système limbique « cause » ces troubles.
          </p>

          <h2 id="methodes-moduler-systeme-limbique">Comment calmer son système limbique ? 4 pistes évaluées</h2>

          <p>
            On ne calme pas une zone du cerveau sur commande. On peut en revanche agir sur ses réactions au stress et aux émotions. Voici ce que montrent les études, de la piste la plus directement liée à l'amygdale à la plus incertaine sur ce point.
          </p>

          <h3>1. Réinterpréter la situation</h3>

          <p>
            C'est la piste la mieux documentée en imagerie. Dans une petite étude de Philippe Goldin et James Gross, menée sur 17 femmes, réinterpréter des films pénibles diminuait l'émotion négative et la réponse de l'amygdale. Cacher ses émotions, au contraire, augmentait cette réponse (Goldin, 2008).
          </p>

          <div className="not-prose my-6 bg-neutral-100 dark:bg-neutral-800/50 p-5 rounded-lg">
            <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">En pratique, en 3 étapes</p>
            <ol className="text-sm text-neutral-600 dark:text-neutral-400 space-y-1 list-decimal list-inside">
              <li><strong>Nommer</strong> l'émotion : « je ressens de l'inquiétude ».</li>
              <li><strong>Repérer</strong> l'interprétation : « je pense que ce message sec veut dire qu'on m'en veut ».</li>
              <li><strong>Chercher</strong> deux ou trois autres explications plausibles : fatigue, manque de temps, écriture rapide.</li>
            </ol>
          </div>

          <h3>2. Respirer lentement</h3>

          <p>
            La respiration lente augmente la variabilité du rythme cardiaque, un indice de l'activité du nerf vague (Laborde, 2022, 223 études). Avec un retour visuel sur le rythme cardiaque, une méta-analyse de 24 études trouve une nette baisse du stress et de l'anxiété déclarés, tout en demandant des essais mieux contrôlés (Goessl, 2017). Que cette respiration « calme l'amygdale » reste une hypothèse : ces deux synthèses n'évaluent pas l'activité du cerveau.
          </p>

          <h3>3. Bouger régulièrement</h3>

          <p>
            Dans un essai mené auprès de 120 personnes âgées, un an de marche régulière a augmenté le volume de l'hippocampe d'environ 2 %, alors qu'il diminuait dans le groupe de comparaison (Erickson, 2011). Ce résultat ne se transpose pas automatiquement aux adultes plus jeunes. Une des pistes explicatives est une protéine, le <Link to="/blog/bdnf-augmenter-naturellement-neurosciences/" className="text-indigo-600 dark:text-indigo-400 hover:underline">BDNF, dont nous détaillons le rôle et les limites</Link>.
          </p>

          <h3>4. Méditer, sans attendre un cerveau remodelé</h3>

          <p>
            En 2010, une étude sur 26 personnes stressées a fait grand bruit : après huit semaines de méditation, plus leur stress baissait, plus la densité d'une partie de l'amygdale diminuait. Mais en 2022, l'analyse de deux essais contrôlés réunissant 218 participants n'a retrouvé <strong>aucun changement de structure</strong> du cerveau (Kral, 2022). La méditation peut aider à mieux vivre le stress ; l'idée qu'elle « réduit l'amygdale » en huit semaines n'est pas confirmée. Nous faisons le point sur <Link to="/blog/meditation-effets-cerveau/" className="text-indigo-600 dark:text-indigo-400 hover:underline">les effets de la méditation sur le cerveau</Link>.
          </p>

          <h2 id="a-retenir">À retenir sur le système limbique</h2>

          <div className="not-prose my-8 bg-neutral-50 dark:bg-neutral-900/50 p-6 rounded-xl border border-neutral-200 dark:border-neutral-700">
            <ul className="space-y-3 text-sm text-neutral-700 dark:text-neutral-300">
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold mt-0.5" aria-hidden>→</span>
                <span>Le système limbique, ou cerveau limbique, regroupe des structures profondes liées aux émotions, à la mémoire et à la motivation.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold mt-0.5" aria-hidden>→</span>
                <span>Ses principales structures sont l'amygdale, l'hippocampe, l'hypothalamus et le cortex cingulaire. La liste varie selon les auteurs.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold mt-0.5" aria-hidden>→</span>
                <span>Aucune zone n'est le siège des émotions : elles naissent d'un réseau qui inclut aussi le cortex.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold mt-0.5" aria-hidden>→</span>
                <span>Le « système limbique » est un concept historique : on parle aujourd'hui de plusieurs réseaux. La théorie des trois cerveaux empilés, elle, est abandonnée.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold mt-0.5" aria-hidden>→</span>
                <span>Le stress prolongé peut remodeler ces régions, mais chez l'humain les différences de volume sont faibles et leur cause est discutée.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold mt-0.5" aria-hidden>→</span>
                <span>Réinterpréter une situation est la stratégie dont l'effet sur l'amygdale est le mieux documenté.</span>
              </li>
            </ul>
          </div>

          {/* FAQ */}
          <h2 id="faq">Questions fréquentes sur le système limbique</h2>

          <div className="not-prose space-y-4 my-8">
            {faqData.map((item, index) => (
              <details
                key={index}
                className="group border border-neutral-200 dark:border-neutral-700 rounded-lg overflow-hidden"
              >
                <summary className="flex items-center justify-between p-4 cursor-pointer bg-neutral-50 dark:bg-neutral-800/50 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                  <span className="font-medium text-neutral-900 dark:text-white text-sm pr-4">
                    {item.question}
                  </span>
                  <span className="text-neutral-400 dark:text-neutral-500 flex-shrink-0 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <div className="p-4 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed border-t border-neutral-200 dark:border-neutral-700">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>

          {/* Liens internes */}
          <h2 id="aller-plus-loin">Pour approfondir</h2>

          <p>
            Quand une émotion tourne en boucle, d'autres mécanismes entrent en jeu : nous les décrivons dans l'article sur la <Link to="/blog/rumination-mentale-pensees-obsessionnelles/" className="text-indigo-600 dark:text-indigo-400 hover:underline">rumination mentale</Link>. Pour comprendre comment le cerveau change avec l'expérience, à tout âge, lis notre dossier sur la <Link to="/blog/neuroplasticite-cerveau/" className="text-indigo-600 dark:text-indigo-400 hover:underline">neuroplasticité</Link>.
          </p>

          {/* CTA */}
          <div className="not-prose my-10 bg-indigo-600 dark:bg-indigo-700 p-8 rounded-xl text-center">
            <h3 className="text-xl font-bold text-white mb-3">
              Recevez nos analyses neuroscientifiques
            </h3>
            <p className="text-indigo-100 text-sm mb-6">
              Des mécanismes neurologiques décryptés, avec leurs applications pratiques validées.
            </p>
            <Link
              to="/ressources/"
              className="inline-block bg-white text-indigo-700 font-semibold px-6 py-3 rounded-lg hover:bg-indigo-50 transition-colors text-sm"
            >
              Accéder aux ressources gratuites
            </Link>
          </div>

          {/* Sources */}
          <h2 id="sources">Sources scientifiques</h2>

          <ol className="text-sm text-neutral-600 dark:text-neutral-400 space-y-2 [overflow-wrap:anywhere]">
            <li>
              <strong>[1]</strong> Papez JW. A proposed mechanism of emotion (1937). Réédition : <em>Journal of Neuropsychiatry and Clinical Neurosciences</em>. 1995;7(1):103-112. DOI : <a href="https://doi.org/10.1176/jnp.7.1.103" className="underline" target="_blank" rel="noopener noreferrer">10.1176/jnp.7.1.103</a>
            </li>
            <li>
              <strong>[2]</strong> MacLean PD. Some psychiatric implications of physiological studies on frontotemporal portion of limbic system (visceral brain). <em>Electroencephalography and Clinical Neurophysiology</em>. 1952;4(4):407-418. DOI : <a href="https://doi.org/10.1016/0013-4694(52)90073-4" className="underline" target="_blank" rel="noopener noreferrer">10.1016/0013-4694(52)90073-4</a>
            </li>
            <li>
              <strong>[3]</strong> Catani M, Dell'Acqua F, Thiebaut de Schotten M. A revised limbic system model for memory, emotion and behaviour. <em>Neuroscience &amp; Biobehavioral Reviews</em>. 2013;37(8):1724-1737. DOI : <a href="https://doi.org/10.1016/j.neubiorev.2013.07.001" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.neubiorev.2013.07.001</a>
            </li>
            <li>
              <strong>[4]</strong> Rolls ET. Limbic systems for emotion and for memory, but no single limbic system. <em>Cortex</em>. 2015;62:119-157. DOI : <a href="https://doi.org/10.1016/j.cortex.2013.12.005" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.cortex.2013.12.005</a>
            </li>
            <li>
              <strong>[5]</strong> Cesario J, Johnson DJ, Eisthen HL. Your brain is not an onion with a tiny reptile inside. <em>Current Directions in Psychological Science</em>. 2020;29(3):255-260. DOI : <a href="https://doi.org/10.1177/0963721420917687" className="underline" target="_blank" rel="noopener noreferrer">10.1177/0963721420917687</a>
            </li>
            <li>
              <strong>[6]</strong> Lindquist KA et al. The brain basis of emotion: a meta-analytic review. <em>Behavioral and Brain Sciences</em>. 2012;35(3):121-143. DOI : <a href="https://doi.org/10.1017/S0140525X11000446" className="underline" target="_blank" rel="noopener noreferrer">10.1017/S0140525X11000446</a>
            </li>
            <li>
              <strong>[7]</strong> Vytal K, Hamann S. Neuroimaging support for discrete neural correlates of basic emotions. <em>Journal of Cognitive Neuroscience</em>. 2010;22(12):2864-2885. DOI : <a href="https://doi.org/10.1162/jocn.2009.21366" className="underline" target="_blank" rel="noopener noreferrer">10.1162/jocn.2009.21366</a>
            </li>
            <li>
              <strong>[8]</strong> Feinstein JS et al. The human amygdala and the induction and experience of fear. <em>Current Biology</em>. 2011;21(1):34-38. DOI : <a href="https://doi.org/10.1016/j.cub.2010.11.042" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.cub.2010.11.042</a>
            </li>
            <li>
              <strong>[9]</strong> Feinstein JS et al. Fear and panic in humans with bilateral amygdala damage. <em>Nature Neuroscience</em>. 2013;16(3):270-272. DOI : <a href="https://doi.org/10.1038/nn.3323" className="underline" target="_blank" rel="noopener noreferrer">10.1038/nn.3323</a>
            </li>
            <li>
              <strong>[10]</strong> LeDoux JE. Emotion circuits in the brain. <em>Annual Review of Neuroscience</em>. 2000;23:155-184. DOI : <a href="https://doi.org/10.1146/annurev.neuro.23.1.155" className="underline" target="_blank" rel="noopener noreferrer">10.1146/annurev.neuro.23.1.155</a>
            </li>
            <li>
              <strong>[11]</strong> LeDoux JE, Pine DS. Using neuroscience to help understand fear and anxiety: a two-system framework. <em>American Journal of Psychiatry</em>. 2016;173(11):1083-1093. DOI : <a href="https://doi.org/10.1176/appi.ajp.2016.16030353" className="underline" target="_blank" rel="noopener noreferrer">10.1176/appi.ajp.2016.16030353</a>
            </li>
            <li>
              <strong>[12]</strong> Méndez-Bértolo C et al. A fast pathway for fear in human amygdala. <em>Nature Neuroscience</em>. 2016;19(8):1041-1049. DOI : <a href="https://doi.org/10.1038/nn.4324" className="underline" target="_blank" rel="noopener noreferrer">10.1038/nn.4324</a>
            </li>
            <li>
              <strong>[13]</strong> Pessoa L, Adolphs R. Emotion processing and the amygdala: from a 'low road' to 'many roads' of evaluating biological significance. <em>Nature Reviews Neuroscience</em>. 2010;11(11):773-783. DOI : <a href="https://doi.org/10.1038/nrn2920" className="underline" target="_blank" rel="noopener noreferrer">10.1038/nrn2920</a>
            </li>
            <li>
              <strong>[14]</strong> Scoville WB, Milner B. Loss of recent memory after bilateral hippocampal lesions. <em>Journal of Neurology, Neurosurgery &amp; Psychiatry</em>. 1957;20(1):11-21. DOI : <a href="https://doi.org/10.1136/jnnp.20.1.11" className="underline" target="_blank" rel="noopener noreferrer">10.1136/jnnp.20.1.11</a>
            </li>
            <li>
              <strong>[15]</strong> Cahill L et al. The amygdala and emotional memory. <em>Nature</em>. 1995;377:295-296. DOI : <a href="https://doi.org/10.1038/377295a0" className="underline" target="_blank" rel="noopener noreferrer">10.1038/377295a0</a>
            </li>
            <li>
              <strong>[16]</strong> Bechara A et al. Deciding advantageously before knowing the advantageous strategy. <em>Science</em>. 1997;275(5304):1293-1295. DOI : <a href="https://doi.org/10.1126/science.275.5304.1293" className="underline" target="_blank" rel="noopener noreferrer">10.1126/science.275.5304.1293</a>
            </li>
            <li>
              <strong>[17]</strong> Maia TV, McClelland JL. A reexamination of the evidence for the somatic marker hypothesis. <em>PNAS</em>. 2004;101(45):16075-16080. DOI : <a href="https://doi.org/10.1073/pnas.0406666101" className="underline" target="_blank" rel="noopener noreferrer">10.1073/pnas.0406666101</a>
            </li>
            <li>
              <strong>[18]</strong> Dickerson SS, Kemeny ME. Acute stressors and cortisol responses: a theoretical integration and synthesis of laboratory research. <em>Psychological Bulletin</em>. 2004;130(3):355-391. DOI : <a href="https://doi.org/10.1037/0033-2909.130.3.355" className="underline" target="_blank" rel="noopener noreferrer">10.1037/0033-2909.130.3.355</a>
            </li>
            <li>
              <strong>[19]</strong> McEwen BS. Physiology and neurobiology of stress and adaptation: central role of the brain. <em>Physiological Reviews</em>. 2007;87(3):873-904. DOI : <a href="https://doi.org/10.1152/physrev.00041.2006" className="underline" target="_blank" rel="noopener noreferrer">10.1152/physrev.00041.2006</a>
            </li>
            <li>
              <strong>[20]</strong> Arnsten AFT. Stress signalling pathways that impair prefrontal cortex structure and function. <em>Nature Reviews Neuroscience</em>. 2009;10(6):410-422. DOI : <a href="https://doi.org/10.1038/nrn2648" className="underline" target="_blank" rel="noopener noreferrer">10.1038/nrn2648</a>
            </li>
            <li>
              <strong>[21]</strong> Schmaal L et al. Subcortical brain alterations in major depressive disorder: findings from the ENIGMA Major Depressive Disorder working group. <em>Molecular Psychiatry</em>. 2016;21(6):806-812. DOI : <a href="https://doi.org/10.1038/mp.2015.69" className="underline" target="_blank" rel="noopener noreferrer">10.1038/mp.2015.69</a>
            </li>
            <li>
              <strong>[22]</strong> Gilbertson MW et al. Smaller hippocampal volume predicts pathologic vulnerability to psychological trauma. <em>Nature Neuroscience</em>. 2002;5(11):1242-1247. DOI : <a href="https://doi.org/10.1038/nn958" className="underline" target="_blank" rel="noopener noreferrer">10.1038/nn958</a>
            </li>
            <li>
              <strong>[23]</strong> Buhle JT et al. Cognitive reappraisal of emotion: a meta-analysis of human neuroimaging studies. <em>Cerebral Cortex</em>. 2014;24(11):2981-2990. DOI : <a href="https://doi.org/10.1093/cercor/bht154" className="underline" target="_blank" rel="noopener noreferrer">10.1093/cercor/bht154</a>
            </li>
            <li>
              <strong>[24]</strong> Berboth S, Morawetz C. Amygdala-prefrontal connectivity during emotion regulation: a meta-analysis of psychophysiological interactions. <em>Neuropsychologia</em>. 2021;153:107767. DOI : <a href="https://doi.org/10.1016/j.neuropsychologia.2021.107767" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.neuropsychologia.2021.107767</a>
            </li>
            <li>
              <strong>[25]</strong> Wu D, Li J, Wang J. Altered neural activities during emotion regulation in depression: a meta-analysis. <em>Journal of Psychiatry and Neuroscience</em>. 2024;49(5):E334-E344. DOI : <a href="https://doi.org/10.1503/jpn.240046" className="underline" target="_blank" rel="noopener noreferrer">10.1503/jpn.240046</a>
            </li>
            <li>
              <strong>[26]</strong> Mesbah R et al. Association between the fronto-limbic network and cognitive and emotional functioning in individuals with bipolar disorder. <em>JAMA Psychiatry</em>. 2023;80(5):432-440. DOI : <a href="https://doi.org/10.1001/jamapsychiatry.2023.0131" className="underline" target="_blank" rel="noopener noreferrer">10.1001/jamapsychiatry.2023.0131</a>
            </li>
            <li>
              <strong>[27]</strong> Goldin PR et al. The neural bases of emotion regulation: reappraisal and suppression of negative emotion. <em>Biological Psychiatry</em>. 2008;63(6):577-586. DOI : <a href="https://doi.org/10.1016/j.biopsych.2007.05.031" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.biopsych.2007.05.031</a>
            </li>
            <li>
              <strong>[28]</strong> Laborde S et al. Effects of voluntary slow breathing on heart rate and heart rate variability: a systematic review and a meta-analysis. <em>Neuroscience &amp; Biobehavioral Reviews</em>. 2022;138:104711. DOI : <a href="https://doi.org/10.1016/j.neubiorev.2022.104711" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.neubiorev.2022.104711</a>
            </li>
            <li>
              <strong>[29]</strong> Goessl VC, Curtiss JE, Hofmann SG. The effect of heart rate variability biofeedback training on stress and anxiety: a meta-analysis. <em>Psychological Medicine</em>. 2017;47(15):2578-2586. DOI : <a href="https://doi.org/10.1017/S0033291717001003" className="underline" target="_blank" rel="noopener noreferrer">10.1017/S0033291717001003</a>
            </li>
            <li>
              <strong>[30]</strong> Erickson KI et al. Exercise training increases size of hippocampus and improves memory. <em>PNAS</em>. 2011;108(7):3017-3022. DOI : <a href="https://doi.org/10.1073/pnas.1015950108" className="underline" target="_blank" rel="noopener noreferrer">10.1073/pnas.1015950108</a>
            </li>
            <li>
              <strong>[31]</strong> Hölzel BK et al. Stress reduction correlates with structural changes in the amygdala. <em>Social Cognitive and Affective Neuroscience</em>. 2010;5(1):11-17. DOI : <a href="https://doi.org/10.1093/scan/nsp034" className="underline" target="_blank" rel="noopener noreferrer">10.1093/scan/nsp034</a>
            </li>
            <li>
              <strong>[32]</strong> Kral TRA et al. Absence of structural brain changes from mindfulness-based stress reduction: two combined randomized controlled trials. <em>Science Advances</em>. 2022;8(20):eabk3316. DOI : <a href="https://doi.org/10.1126/sciadv.abk3316" className="underline" target="_blank" rel="noopener noreferrer">10.1126/sciadv.abk3316</a>
            </li>
          </ol>

        </div>
      </article>
    </>
  );
}
