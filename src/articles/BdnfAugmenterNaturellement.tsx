// src/articles/BdnfAugmenterNaturellement.tsx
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
  slug: "bdnf-augmenter-naturellement-neurosciences",
  title: "BDNF : définition, rôle dans le cerveau et comment l'augmenter",
  description: "Le BDNF, c'est quoi ? Définition, rôle de cette protéine dans le cerveau et 8 pistes pour l'augmenter, classées selon la solidité des preuves chez l'humain.",
  cover: "/images/articles/bdnf-augmenter-naturellement-cover",
  datePublished: "2026-04-11T08:00:00+01:00",
  dateModified: "2026-12-22T08:00:00+01:00",
  tags: ["BDNF", "protéine BDNF", "neurosciences", "cerveau", "mémoire", "activité physique"],
  author: {
    "@type": "Person",
    "name": "Guesso",
    "url": "https://leveilmental.fr/a-propos/"
  },
  category: "Neurosciences",
  readingTime: "12 min",
  version: "2.0",
  verifiedDate: "Décembre 2026"
};

// ==================== FAQ DATA (enrichie pour featured snippets) ====================

const faqData = [
  {
    question: "Le BDNF, c'est quoi ?",
    answer: "Le BDNF (Brain-Derived Neurotrophic Factor), ou facteur neurotrophique dérivé du cerveau, est une protéine naturellement produite par l'organisme, surtout par les neurones. Elle aide les neurones à survivre et à renforcer leurs connexions, ce qui la rend importante pour l'apprentissage et la mémoire. À ne pas confondre avec BDnF, l'application de bande dessinée de la Bibliothèque nationale de France."
  },
  {
    question: "Quel est le rôle de la protéine BDNF dans le cerveau ?",
    answer: "Le BDNF se fixe sur un récepteur appelé TrkB et participe à la survie des neurones ainsi qu'au renforcement des synapses. Chez des souris privées du gène BDNF, ce renforcement est nettement altéré dans l'hippocampe (Korte, 1995). Chez l'humain, son rôle est surtout étudié de façon indirecte, par la génétique et les prises de sang."
  },
  {
    question: "Comment augmenter le BDNF naturellement ?",
    answer: "L'activité physique est la piste la mieux établie : une méta-analyse de 29 études montre une hausse modérée après une séance. L'apprentissage, la pleine conscience et les oméga-3 donnent des résultats encourageants, mais plus fragiles. Pour le jeûne, les études se contredisent. Pour le froid, aucune hausse n'est démontrée de façon convaincante."
  },
  {
    question: "Quel sport augmente le plus le BDNF ?",
    answer: "Aucun sport n'a fait la preuve de sa supériorité, mais l'intensité semble compter. Dans une petite étude néo-zélandaise de 2023, menée sur 12 volontaires, de courts intervalles intenses augmentaient le BDNF sanguin quatre à cinq fois plus que 90 minutes de vélo léger. Pour la santé, le meilleur choix reste l'activité que l'on pratique régulièrement."
  },
  {
    question: "Quels aliments contiennent du BDNF ou l'augmentent ?",
    answer: "Aucun aliment n'est connu pour apporter du BDNF utilisable par le cerveau : c'est l'organisme qui le fabrique. Des essais sur les oméga-3 et la curcumine rapportent une hausse du BDNF sanguin, avec des résultats très variables d'une étude à l'autre. Ils portent sur des compléments, pas sur une portion de poisson ou de curry."
  },
  {
    question: "Le jeûne intermittent augmente-t-il le BDNF ?",
    answer: "Ce n'est pas établi chez l'humain. Une revue de 16 études publiée en 2024 trouve cinq hausses, cinq baisses et six absences de changement. L'effet souvent cité vient surtout de travaux sur l'animal. Le jeûne n'est pas anodin en cas de diabète, de grossesse ou de trouble du comportement alimentaire : demandez un avis médical."
  },
  {
    question: "Peut-on mesurer son taux de BDNF par une prise de sang ?",
    answer: "Les chercheurs le font, mais le résultat individuel dit peu de chose. Une grande partie du BDNF sanguin est stockée dans les plaquettes, et le taux varie selon la saison et la méthode d'analyse. Il ne reflète qu'indirectement ce qui se passe dans le cerveau. Ce n'est pas un test de mémoire ni de dépression."
  },
  {
    question: "Un BDNF bas provoque-t-il la dépression ?",
    answer: "On ne peut pas l'affirmer. En moyenne, le BDNF sanguin est plus bas chez les personnes dépressives, mais l'écart diminue quand on corrige le biais de publication et il ne suit pas clairement la gravité des symptômes (Molendijk, 2014). C'est une association, pas une cause démontrée ni un outil de diagnostic."
  }
];

// Guide PDF BDNF : il reprend des chiffres que la révision du 22 déc. 2026 a retirés de l'article.
// Bouton masqué tant que le PDF n'est pas révisé. Repasser à true pour le réafficher.
const GUIDE_PDF_DISPONIBLE = false;

// ==================== COMPOSANT ====================

export default function BdnfAugmenterNaturellement() {
  // Capture d'email avant livraison du guide BDNF. useState(false) est
  // deterministe : meme valeur au rendu SSG et au premier rendu client.
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const site = import.meta.env.VITE_SITE_URL?.replace(/\/$/, "") || "https://leveilmental.fr";
  const url = `${site}/blog/${meta.slug}/`;
  const og = `${site}/og?title=${encodeURIComponent(meta.title)}&tag=${encodeURIComponent(meta.category)}`;
  const coverImageUrl = `${site}${meta.cover}.webp`;

  // ==================== SCHEMAS JSON-LD (7 schemas V2) ====================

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
    caption: "Illustration scientifique du BDNF et de son rôle dans la formation de nouvelles connexions synaptiques dans l'hippocampe humain"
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
      name: "BDNF (facteur neurotrophique dérivé du cerveau)",
      description: "Protéine de la famille des neurotrophines qui aide les neurones à survivre et à renforcer leurs connexions"
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    keywords: meta.tags.join(", "),
    inLanguage: "fr-FR",
    articleSection: meta.category,
    wordCount: 2500
  };

  const schemaBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: site },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${site}/blog/` },
      { "@type": "ListItem", position: 3, name: meta.category, item: `${site}/blog/?category=${meta.category.toLowerCase()}` },
      { "@type": "ListItem", position: 4, name: meta.title, item: url }
    ]
  };

  const schemaItemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "8 pistes pour augmenter le BDNF, classées selon les preuves chez l'humain",
    description: "Ce que montrent les études humaines sur chaque piste, de la plus solide à la plus fragile",
    numberOfItems: 8,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Activité physique", description: "Niveau de preuve chez l'humain : solide. Hausse modérée après une séance, faible au repos." },
      { "@type": "ListItem", position: 2, name: "Apprentissage", description: "Niveau de preuve chez l'humain : limitée. Une hausse d'environ 10 % dans un essai ; surtout des données animales." },
      { "@type": "ListItem", position: 3, name: "Pleine conscience, yoga", description: "Niveau de preuve chez l'humain : encourageante. Hausse moyenne, études petites et disparates." },
      { "@type": "ListItem", position: 4, name: "Oméga-3, curcumine", description: "Niveau de preuve chez l'humain : encourageante. Hausse avec des compléments, résultats très variables." },
      { "@type": "ListItem", position: 5, name: "Sommeil", description: "Niveau de preuve chez l'humain : association. BDNF plus bas en cas d'insomnie, cause inconnue." },
      { "@type": "ListItem", position: 6, name: "Lumière du jour", description: "Niveau de preuve chez l'humain : association. Variation selon la saison, lien faible." },
      { "@type": "ListItem", position: 7, name: "Jeûne", description: "Niveau de preuve chez l'humain : contradictoire. 5 études en hausse, 5 en baisse, 6 sans effet." },
      { "@type": "ListItem", position: 8, name: "Froid", description: "Niveau de preuve chez l'humain : insuffisante. Aucune hausse démontrée." }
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

      <article className="prose prose-neutral dark:prose-invert mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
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
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
              Neuroplasticité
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
            Version {meta.version}, {meta.verifiedDate} | 30 sources vérifiées, 1982-2024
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
              alt="Illustration du BDNF (Brain-Derived Neurotrophic Factor) et ses effets sur la formation de nouvelles connexions synaptiques dans l'hippocampe humain"
              width={1200}
              height={630}
              className="w-full h-auto rounded-2xl"
              loading="eager"
              decoding="async"
            />
          </div>
        </header>

        {/* Contenu principal */}
        <div className="mt-10">

          {/* QUICK ANSWER BLOCK : dans les 200 premiers mots */}
          <div className="not-prose my-8 bg-emerald-50 dark:bg-emerald-950/30 p-6 rounded-lg border-l-4 border-emerald-500">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide mb-2">Réponse rapide</p>
            <p className="text-emerald-800 dark:text-emerald-200 text-sm leading-relaxed">
              <strong>En bref :</strong> Le BDNF (facteur neurotrophique dérivé du cerveau) est une protéine qui aide les neurones à survivre et à renforcer leurs connexions. Pour l'augmenter, l'activité physique est la piste la mieux établie chez l'humain, avec une hausse modérée. Les autres pistes, comme les oméga-3, la pleine conscience ou le jeûne, reposent sur des preuves plus fragiles ou contradictoires.
            </p>
            <p className="text-emerald-700 dark:text-emerald-300 text-xs mt-2">
              <strong>Sources :</strong> Szuhany et al., <em>Journal of Psychiatric Research</em>, 2015 ; Alkurd et al., <em>Medicina</em>, 2024 ; Molendijk et al., <em>Molecular Psychiatry</em>, 2014.
            </p>
          </div>

          {/* Introduction */}
          <p className="lead">
            On présente souvent le BDNF comme l'« engrais du cerveau », avec des promesses chiffrées : triplez-le en courant, quadruplez-le en jeûnant. L'image est parlante, les chiffres beaucoup moins solides. La plupart viennent d'études sur le rat ou la souris, et beaucoup ne se retrouvent pas chez l'humain.
          </p>
          <p>
            Cet article explique ce qu'est la protéine BDNF, à quoi elle sert dans le cerveau et comment on la mesure. Il passe ensuite en revue huit pistes pour l'augmenter naturellement, <strong>classées selon la solidité des preuves chez l'humain</strong>. Certaines tiennent bien. D'autres, très populaires, beaucoup moins.
          </p>

          {/* Section 1 : Définition */}
          <h2 id="definition-bdnf">Le BDNF, c'est quoi ? Définition</h2>
          <p>
            <strong>Le BDNF, pour <em>Brain-Derived Neurotrophic Factor</em>, est une protéine qui aide les neurones à survivre, à se développer et à renforcer leurs connexions.</strong> En français, on parle de facteur neurotrophique dérivé du cerveau. Il appartient à la famille des neurotrophines, avec le facteur de croissance nerveuse (NGF), connu avant lui.
          </p>
          <p>
            Yves-Alain Barde, David Edgar et Hans Thoenen l'ont isolé en 1982 à partir de cerveaux de porc. Il leur a fallu 1,5 kg de cerveau pour obtenir environ un microgramme de protéine. Ajoutée à des neurones d'embryon de poulet, elle les maintenait en vie et faisait pousser leurs prolongements.
          </p>

          <h2 id="role-cerveau">Quel est le rôle du BDNF dans le cerveau ?</h2>
          <p>
            Pour agir, le BDNF se fixe sur un récepteur à la surface du neurone, appelé TrkB, un peu comme une clé dans une serrure. Ce contact déclenche dans la cellule une série de réactions qui favorisent sa survie et modifient ses connexions.
          </p>

          <h3>Il participe au renforcement des synapses</h3>
          <p>
            Quand deux neurones s'activent ensemble de façon répétée, leur connexion peut se renforcer durablement. Ce phénomène, la potentialisation à long terme, est considéré comme l'un des mécanismes de l'apprentissage ; l'article sur la <Link to="/blog/plasticite-synaptique-apprentissage-cerveau/" className="text-indigo-600 dark:text-indigo-400 hover:underline">plasticité synaptique</Link> le détaille. En 1995, l'équipe de Martin Korte a montré que, chez des souris privées du gène BDNF, ce renforcement était nettement altéré dans l'hippocampe, une région essentielle à la mémoire.
          </p>

          <h3>Fait-il naître de nouveaux neurones chez l'adulte ?</h3>
          <p>
            Chez le rongeur adulte, l'hippocampe produit de nouveaux neurones et le BDNF y contribue. Chez l'humain, la question reste ouverte. En 1998, Peter Eriksson (Suède) et Fred Gage (Salk Institute, États-Unis) en décrivent chez l'adulte. En 2018, deux études publiées à quelques semaines d'intervalle concluent à l'inverse l'une de l'autre : l'équipe de Shawn Sorrells n'en détecte plus à l'âge adulte, celle de Maura Boldrini en observe jusqu'à 79 ans. Présenter le BDNF comme une protéine qui « fabrique des neurones » va donc plus loin que les données.
          </p>

          <h3>Le gène BDNF et la variante Val66Met</h3>
          <p>
            Certaines personnes portent une variante du gène, appelée Val66Met. En 2003, Michael Egan (National Institute of Mental Health, États-Unis) l'associe à une mémoire des événements un peu moins bonne et à une moindre libération de BDNF dans des neurones en culture. On a aussi cru qu'elle réduisait la taille de l'hippocampe. Une méta-analyse de 2014, portant sur 5 298 personnes, n'a pas confirmé d'effet fiable. Une variante génétique n'est pas un destin.
          </p>

          <h2 id="mesurer-bdnf">Peut-on mesurer le BDNF chez l'humain ?</h2>
          <p>
            C'est le point que la plupart des articles oublient. Chez une personne vivante, on ne mesure pas directement le BDNF dans le cerveau : on fait une <strong>prise de sang</strong>. Or une grande partie du BDNF sanguin est stockée dans les plaquettes, les cellules de la coagulation. Chez le rat et le porc, le taux sanguin et le taux cérébral varient dans le même sens, mais le lien est partiel (Klein, 2011).
          </p>
          <p>
            Conséquence pour toute la suite : quand une étude humaine annonce que « le BDNF augmente », elle parle du sang. C'est un indice, pas une photographie de votre cerveau.
          </p>

          {/* Section 2 : pistes */}
          <h2 id="methodes-augmenter-bdnf">Comment augmenter le BDNF naturellement ? 8 pistes classées par niveau de preuve</h2>
          <p>
            Le tableau résume ce que montrent les études chez l'humain. Le détail suit, de la piste la plus solide à la plus fragile.
          </p>

          <div className="not-prose my-6 overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <caption className="sr-only">Huit pistes pour augmenter le BDNF, classées selon la solidité des preuves chez l'humain</caption>
              <thead>
                <tr className="border-b border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100">
                  <th scope="col" className="py-2 pr-3 font-semibold">Piste</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Preuve humaine</th>
                  <th scope="col" className="py-2 font-semibold">Ce qu'on observe</th>
                </tr>
              </thead>
              <tbody className="text-neutral-700 dark:text-neutral-300">
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Activité physique</th>
                  <td className="py-2 pr-3">Solide</td>
                  <td className="py-2">Hausse modérée après une séance, faible au repos</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Apprentissage</th>
                  <td className="py-2 pr-3">Limitée</td>
                  <td className="py-2">Une hausse d'environ 10 % dans un essai ; surtout des données animales</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Pleine conscience, yoga</th>
                  <td className="py-2 pr-3">Encourageante</td>
                  <td className="py-2">Hausse moyenne, études petites et disparates</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Oméga-3, curcumine</th>
                  <td className="py-2 pr-3">Encourageante</td>
                  <td className="py-2">Hausse avec des compléments, résultats très variables</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Sommeil</th>
                  <td className="py-2 pr-3">Association</td>
                  <td className="py-2">BDNF plus bas en cas d'insomnie, cause inconnue</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Lumière du jour</th>
                  <td className="py-2 pr-3">Association</td>
                  <td className="py-2">Variation selon la saison, lien faible</td>
                </tr>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Jeûne</th>
                  <td className="py-2 pr-3">Contradictoire</td>
                  <td className="py-2">5 études en hausse, 5 en baisse, 6 sans effet</td>
                </tr>
                <tr className="align-top">
                  <th scope="row" className="py-2 pr-3 font-medium">Froid</th>
                  <td className="py-2 pr-3">Insuffisante</td>
                  <td className="py-2">Aucune hausse démontrée</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>1. L'activité physique : la piste la mieux établie</h3>
          <p>
            En 1995, l'équipe de Carl Cotman (University of California, Irvine, États-Unis) montre que des rats qui courent produisent davantage de BDNF dans le cerveau. Chez l'humain, une méta-analyse de Kristin Szuhany a rassemblé 29 études et 1 111 participants.
          </p>

          {/* StatBlock 1 */}
          <div className="not-prose my-6 bg-indigo-50 dark:bg-indigo-950/30 p-5 rounded-lg border border-indigo-200 dark:border-indigo-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 leading-none">29 études</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">
                  montrent une hausse modérée du BDNF sanguin après une séance (taille d'effet de 0,46), un peu plus forte chez les personnes entraînées (0,59). Au repos, l'effet d'un entraînement régulier est faible (0,27).
                </p>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                  Szuhany K.L. et al., <em>Journal of Psychiatric Research</em>, 2015, DOI : 10.1016/j.jpsychires.2014.10.003
                </p>
              </div>
            </div>
          </div>

          <p>
            On est loin des « 200 à 300 % » souvent annoncés. L'intérêt de bouger ne se limite pourtant pas au BDNF. En 2011, Kirk Erickson (University of Pittsburgh, États-Unis) a suivi 120 personnes âgées pendant un an : chez celles qui suivaient un programme d'endurance, le volume de l'hippocampe a augmenté d'environ 2 %, alors qu'il diminuait dans l'autre groupe. Cette hausse était associée à un BDNF sanguin plus élevé, sans prouver qu'il en était la cause.
          </p>

          <div className="not-prose my-6 bg-neutral-100 dark:bg-neutral-800/50 p-5 rounded-lg">
            <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">En pratique</p>
            <ul className="text-sm text-neutral-600 dark:text-neutral-400 space-y-1 list-disc list-inside">
              <li>Aucune « dose BDNF » n'est établie. Le repère utile est celui de l'OMS pour la santé des adultes : 150 à 300 minutes d'activité modérée par semaine, ou 75 à 150 minutes d'activité soutenue.</li>
              <li>Marche rapide, vélo, natation, course : choisissez ce que vous tiendrez dans la durée.</li>
              <li>En cas de maladie cardiaque ou de longue interruption, demandez un avis médical avant les efforts intenses.</li>
            </ul>
          </div>

          <h3>2. Apprendre : une piste logique, encore peu testée</h3>
          <p>
            Chez le rat, un environnement stimulant et des exercices de mémoire s'accompagnent d'une plus forte activité du gène BDNF dans l'hippocampe. Chez l'humain, un essai de 2019 a réparti 146 personnes âgées entre exercice physique, entraînement cognitif, pleine conscience et groupe témoin, 35 minutes par jour pendant cinq semaines. Seul l'entraînement cognitif a fait monter le BDNF sanguin, d'environ 10 %. Le résultat est intéressant, mais statistiquement fragile et isolé. Il rappelle surtout qu'aucune piste ne fonctionne à tous les coups.
          </p>

          <h3>3. La pleine conscience et les pratiques corps-esprit</h3>
          <p>
            Une méta-analyse de 2020 (Gomutbutra, Thaïlande) a combiné huit études et 479 participants : le BDNF sanguin était plus élevé après des pratiques comme la méditation ou le yoga. Mais les études sont petites et leurs résultats varient beaucoup. L'effet est donc encourageant, pas établi.
          </p>

          <h3>4. L'alimentation : oméga-3 et curcumine</h3>
          <p>
            Douze essais sur les <strong>oméga-3</strong>, réunissant 587 personnes, montrent en moyenne une hausse du BDNF sanguin (Ziaei, 2024). Quatre essais sur la <strong>curcumine</strong>, avec 139 participants seulement, vont dans le même sens (Sarraf, 2019). Dans les deux cas, les écarts entre études sont très importants. Et ces essais testent des compléments, pas une assiette équilibrée.
          </p>
          <p>
            Prudence avec les gélules de curcuma : l'Anses a recensé des cas d'hépatite et recommande un avis médical en cas de traitement, notamment par anticoagulants, anticancéreux ou immunosuppresseurs.
          </p>

          <h3>5. Le sommeil : un lien réel, mais complexe</h3>
          <p>
            Les personnes qui souffrent d'insomnie ont en moyenne un BDNF sanguin plus bas (Giese, 2013). C'est une association : on ne sait pas lequel entraîne l'autre, et le stress joue probablement dans les deux sens. Plus surprenant, une nuit écourtée peut faire <em>monter</em> le BDNF à court terme, alors qu'un manque chronique s'accompagnerait d'une baisse. Ce n'est évidemment pas une raison de moins dormir : les bénéfices du <Link to="/blog/sommeil-reparateur-7-strategies-validees/" className="text-indigo-600 dark:text-indigo-400 hover:underline">sommeil réparateur</Link> pour la mémoire et l'humeur ne dépendent pas de cette seule protéine.
          </p>

          <h3>6. La lumière du jour : une association saisonnière</h3>
          <p>
            Aux Pays-Bas, le dosage du BDNF de 2 851 personnes montre un taux qui monte au printemps et en été, puis baisse en automne et en hiver. Le lien avec le nombre d'heures d'ensoleillement existe, mais il est faible. Personne n'a démontré que s'exposer à la lumière le matin augmente le BDNF. La <Link to="/blog/lumiere-naturelle-cerveau-sommeil-sante-mentale/" className="text-indigo-600 dark:text-indigo-400 hover:underline">lumière naturelle</Link> a d'autres effets mieux connus, en particulier sur l'horloge biologique.
          </p>

          <h3>7. Le jeûne intermittent : des résultats contradictoires</h3>
          <p>
            C'est ici que l'écart entre la réputation et les preuves est le plus grand.
          </p>

          {/* StatBlock 2 */}
          <div className="not-prose my-6 bg-rose-50 dark:bg-rose-950/30 p-5 rounded-lg border border-rose-200 dark:border-rose-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-rose-600 dark:text-rose-400 leading-none">5 / 5 / 6</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-rose-900 dark:text-rose-100">
                  Sur 16 études humaines consacrées au jeûne et à la restriction calorique, cinq trouvent une hausse du BDNF, cinq une baisse et six aucun changement.
                </p>
                <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                  Alkurd R. et al., <em>Medicina</em>, 2024, DOI : 10.3390/medicina60010191
                </p>
              </div>
            </div>
          </div>

          <p>
            Les travaux de Mark Mattson (National Institute on Aging, États-Unis), souvent cités, portent surtout sur l'animal. En 2023, une équipe néo-zélandaise a comparé directement les deux approches chez 12 volontaires : 20 heures de jeûne n'ont rien changé au BDNF sanguin, alors que de courts efforts intenses l'ont nettement augmenté. Le jeûne est à éviter sans avis médical en cas de diabète traité, de grossesse ou d'antécédent de trouble du comportement alimentaire.
          </p>

          <h3>8. Le froid : pas de preuve convaincante</h3>
          <p>
            Douches froides et bains glacés sont régulièrement présentés comme des « boosters » de BDNF. L'article le plus cité, celui de Nikolai Shevchuk (2008), est une hypothèse sur la dépression : il ne mesure pas le BDNF. Et dans un petit essai mené auprès de 20 athlètes, des séances répétées de cryothérapie ont été suivies d'une <em>baisse</em> du BDNF sanguin. En l'état, rien ne justifie de s'imposer le froid pour cette raison, d'autant que l'immersion en eau froide comporte des risques cardiaques.
          </p>

          {/* Section 3 : Causes */}
          <h2 id="causes-baisse-bdnf">Qu'est-ce qui fait baisser le BDNF ?</h2>
          <p>
            La réponse la plus nette vient de l'animal. En 1995, Mark Smith (National Institute of Mental Health, États-Unis) montre que, chez des rats immobilisés deux heures par jour, l'activité du gène BDNF chute dans l'hippocampe. La baisse persiste en partie chez des rats privés de glandes surrénales : l'hormone du stress ne suffit donc pas à l'expliquer. Le <Link to="/blog/cortisol-stress-chronique-cerveau-memoire/" className="text-indigo-600 dark:text-indigo-400 hover:underline">stress chronique</Link> a bien des effets sur le cerveau, mais aucun pourcentage de baisse du BDNF cérébral n'est établi chez l'humain.
          </p>

          <h3>BDNF et dépression : que sait-on vraiment ?</h3>
          <p>
            Ronald Duman et Lisa Monteggia ont popularisé en 2006 l'idée qu'un manque de BDNF contribue à la dépression. Les données humaines invitent à la mesure.
          </p>

          {/* StatBlock 3 */}
          <div className="not-prose my-6 bg-sky-50 dark:bg-sky-950/30 p-5 rounded-lg border border-sky-200 dark:border-sky-800">
            <div className="flex items-start gap-4">
              <div className="text-3xl font-black text-sky-600 dark:text-sky-400 leading-none">9 484</div>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm font-semibold text-sky-900 dark:text-sky-100">
                  participants réunis dans une méta-analyse : le BDNF sanguin est plus bas en moyenne en cas de dépression. L'écart passe de 0,71 à 0,47 après correction du biais de publication, et ne suit pas clairement la gravité des symptômes.
                </p>
                <p className="text-xs text-sky-600 dark:text-sky-400 mt-1">
                  Molendijk M.L. et al., <em>Molecular Psychiatry</em>, 2014, DOI : 10.1038/mp.2013.105
                </p>
              </div>
            </div>
          </div>

          <p>
            Autrement dit, le BDNF n'est ni un test de dépression ni un traitement. Si vous prenez un traitement, ne le modifiez jamais pour « remonter votre BDNF ». Pour comprendre les autres messagers en jeu, voyez l'article sur les <Link to="/blog/neurotransmetteurs-humeur-cerveau/" className="text-indigo-600 dark:text-indigo-400 hover:underline">neurotransmetteurs de l'humeur</Link>.
          </p>

          {/* Section À retenir */}
          <h2 id="a-retenir">À retenir sur le BDNF</h2>
          <div className="not-prose my-8 bg-neutral-50 dark:bg-neutral-900/50 p-6 rounded-xl border border-neutral-200 dark:border-neutral-700">
            <ul className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300 list-disc list-inside">
              <li>Le BDNF est une protéine qui soutient la survie des neurones et le renforcement des synapses.</li>
              <li>Chez l'humain, on le mesure dans le sang : c'est un indice indirect de ce qui se passe dans le cerveau.</li>
              <li>L'activité physique est la piste la mieux établie, avec un effet modéré.</li>
              <li>Pleine conscience, oméga-3 et apprentissage : encourageant. Jeûne : contradictoire. Froid : non démontré.</li>
              <li>Bouger, dormir et apprendre restent de bonnes habitudes, quel que soit l'effet exact sur cette protéine.</li>
            </ul>
          </div>

          {/* FAQ */}
          <h2 id="faq">Questions fréquentes sur le BDNF</h2>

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

          {/* Liens internes contextuels */}
          <h2 id="aller-plus-loin">Pour approfondir</h2>
          <p>
            Le BDNF n'est qu'une pièce du puzzle. Pour une vue d'ensemble de la façon dont le cerveau se modifie avec l'expérience, lisez l'article sur{" "}
            <Link to="/blog/neuroplasticite-cerveau/" className="text-indigo-600 dark:text-indigo-400 hover:underline">
              la neuroplasticité
            </Link>.
          </p>

          {/* CTA : masqué, voir GUIDE_PDF_DISPONIBLE */}
          {GUIDE_PDF_DISPONIBLE && (<>
          <div className="not-prose my-10 bg-indigo-600 dark:bg-indigo-700 p-8 rounded-xl text-center">
            <h3 className="text-xl font-bold text-white mb-3">
              Le guide complet du BDNF
            </h3>
            <p className="text-indigo-100 text-sm mb-6">
              Les leviers validés pour stimuler naturellement votre BDNF, avec les protocoles
              et les sources. Téléchargement libre, sans inscription. Vous pourrez aussi recevoir le guide « Le deuxième regard » par email.
            </p>
            <button
              type="button"
              onClick={() => setLeadModalOpen(true)}
              className="inline-block bg-white text-indigo-700 font-semibold px-6 py-3 rounded-lg hover:bg-indigo-50 transition-colors text-sm"
            >
              Télécharger le guide BDNF (PDF gratuit)
            </button>
          </div>

          <EmailCaptureModal
            isOpen={leadModalOpen}
            onClose={() => setLeadModalOpen(false)}
            resourceTitle="Le guide complet du BDNF"
            resourceFile="/Downloads/bdnf-guide-scientifique-leveilmental.pdf"
          />
          </>)}

          {/* Sources scientifiques */}
          <h2 id="sources">Sources scientifiques</h2>

          <ol className="text-sm text-neutral-600 dark:text-neutral-400 space-y-2 [overflow-wrap:anywhere]">
            <li>
              <strong>[1]</strong> Barde YA, Edgar D, Thoenen H. Purification of a new neurotrophic factor from mammalian brain. <em>EMBO Journal</em>. 1982;1(5):549-553. DOI : <a href="https://doi.org/10.1002/j.1460-2075.1982.tb01207.x" className="underline" target="_blank" rel="noopener noreferrer">10.1002/j.1460-2075.1982.tb01207.x</a>
            </li>
            <li>
              <strong>[2]</strong> Korte M et al. Hippocampal long-term potentiation is impaired in mice lacking brain-derived neurotrophic factor. <em>PNAS</em>. 1995;92(19):8856-8860. DOI : <a href="https://doi.org/10.1073/pnas.92.19.8856" className="underline" target="_blank" rel="noopener noreferrer">10.1073/pnas.92.19.8856</a>
            </li>
            <li>
              <strong>[3]</strong> Eriksson PS et al. Neurogenesis in the adult human hippocampus. <em>Nature Medicine</em>. 1998;4(11):1313-1317. DOI : <a href="https://doi.org/10.1038/3305" className="underline" target="_blank" rel="noopener noreferrer">10.1038/3305</a>
            </li>
            <li>
              <strong>[4]</strong> Sorrells SF et al. Human hippocampal neurogenesis drops sharply in children to undetectable levels in adults. <em>Nature</em>. 2018;555:377-381. DOI : <a href="https://doi.org/10.1038/nature25975" className="underline" target="_blank" rel="noopener noreferrer">10.1038/nature25975</a>
            </li>
            <li>
              <strong>[5]</strong> Boldrini M et al. Human hippocampal neurogenesis persists throughout aging. <em>Cell Stem Cell</em>. 2018;22(4):589-599. DOI : <a href="https://doi.org/10.1016/j.stem.2018.03.015" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.stem.2018.03.015</a>
            </li>
            <li>
              <strong>[6]</strong> Egan MF et al. The BDNF val66met polymorphism affects activity-dependent secretion of BDNF and human memory and hippocampal function. <em>Cell</em>. 2003;112(2):257-269. DOI : <a href="https://doi.org/10.1016/S0092-8674(03)00035-7" className="underline" target="_blank" rel="noopener noreferrer">10.1016/S0092-8674(03)00035-7</a>
            </li>
            <li>
              <strong>[7]</strong> Harrisberger F et al. The association of the BDNF Val66Met polymorphism and the hippocampal volumes in healthy humans: a joint meta-analysis. <em>Neuroscience &amp; Biobehavioral Reviews</em>. 2014;42:267-278. DOI : <a href="https://doi.org/10.1016/j.neubiorev.2014.03.011" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.neubiorev.2014.03.011</a>
            </li>
            <li>
              <strong>[8]</strong> Klein AB et al. Blood BDNF concentrations reflect brain-tissue BDNF levels across species. <em>International Journal of Neuropsychopharmacology</em>. 2011;14(3):347-353. DOI : <a href="https://doi.org/10.1017/S1461145710000738" className="underline" target="_blank" rel="noopener noreferrer">10.1017/S1461145710000738</a>
            </li>
            <li>
              <strong>[9]</strong> Fujimura H et al. Brain-derived neurotrophic factor is stored in human platelets and released by agonist stimulation. <em>Thrombosis and Haemostasis</em>. 2002;87(4):728-734.
            </li>
            <li>
              <strong>[10]</strong> Neeper SA et al. Exercise and brain neurotrophins. <em>Nature</em>. 1995;373:109. DOI : <a href="https://doi.org/10.1038/373109a0" className="underline" target="_blank" rel="noopener noreferrer">10.1038/373109a0</a>
            </li>
            <li>
              <strong>[11]</strong> Szuhany KL et al. A meta-analytic review of the effects of exercise on brain-derived neurotrophic factor. <em>Journal of Psychiatric Research</em>. 2015;60:56-64. DOI : <a href="https://doi.org/10.1016/j.jpsychires.2014.10.003" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.jpsychires.2014.10.003</a>
            </li>
            <li>
              <strong>[12]</strong> Erickson KI et al. Exercise training increases size of hippocampus and improves memory. <em>PNAS</em>. 2011;108(7):3017-3022. DOI : <a href="https://doi.org/10.1073/pnas.1015950108" className="underline" target="_blank" rel="noopener noreferrer">10.1073/pnas.1015950108</a>
            </li>
            <li>
              <strong>[13]</strong> Bull FC et al. World Health Organization 2020 guidelines on physical activity and sedentary behaviour. <em>British Journal of Sports Medicine</em>. 2020;54(24):1451-1462. DOI : <a href="https://doi.org/10.1136/bjsports-2020-102955" className="underline" target="_blank" rel="noopener noreferrer">10.1136/bjsports-2020-102955</a>
            </li>
            <li>
              <strong>[14]</strong> Falkenberg T et al. Increased expression of brain-derived neurotrophic factor mRNA in rat hippocampus is associated with improved spatial memory and enriched environment. <em>Neuroscience Letters</em>. 1992;138(1):153-156. DOI : <a href="https://doi.org/10.1016/0304-3940(92)90494-R" className="underline" target="_blank" rel="noopener noreferrer">10.1016/0304-3940(92)90494-R</a>
            </li>
            <li>
              <strong>[15]</strong> Ledreux A et al. Differential effects of physical exercise, cognitive training, and mindfulness practice on serum BDNF levels in healthy older adults. <em>Journal of Alzheimer's Disease</em>. 2019;71(4):1245-1261. DOI : <a href="https://doi.org/10.3233/JAD-190756" className="underline" target="_blank" rel="noopener noreferrer">10.3233/JAD-190756</a>
            </li>
            <li>
              <strong>[16]</strong> Gomutbutra P et al. The effect of mindfulness-based intervention on brain-derived neurotrophic factor: a systematic review and meta-analysis. <em>Frontiers in Psychology</em>. 2020;11:2209. DOI : <a href="https://doi.org/10.3389/fpsyg.2020.02209" className="underline" target="_blank" rel="noopener noreferrer">10.3389/fpsyg.2020.02209</a>
            </li>
            <li>
              <strong>[17]</strong> Ziaei S et al. A systematic review and meta-analysis of the omega-3 fatty acids effects on brain-derived neurotrophic factor (BDNF). <em>Nutritional Neuroscience</em>. 2024;27. DOI : <a href="https://doi.org/10.1080/1028415X.2023.2245996" className="underline" target="_blank" rel="noopener noreferrer">10.1080/1028415X.2023.2245996</a>
            </li>
            <li>
              <strong>[18]</strong> Sarraf P et al. Short-term curcumin supplementation enhances serum brain-derived neurotrophic factor in adult men and women. <em>Nutrition Research</em>. 2019;69:1-8. DOI : <a href="https://doi.org/10.1016/j.nutres.2019.05.001" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.nutres.2019.05.001</a>
            </li>
            <li>
              <strong>[19]</strong> Anses. Compléments alimentaires contenant du curcuma. <em>Vigil'Anses</em>. n° 17, juin 2022. <a href="https://vigilanses.anses.fr/sites/default/files/VigilAnsesN17_Juin2022_Curcuma_0.pdf" className="underline" target="_blank" rel="noopener noreferrer">bulletin en ligne</a>
            </li>
            <li>
              <strong>[20]</strong> Giese M et al. The interplay of stress and sleep impacts BDNF level. <em>PLOS ONE</em>. 2013;8(10):e76050. DOI : <a href="https://doi.org/10.1371/journal.pone.0076050" className="underline" target="_blank" rel="noopener noreferrer">10.1371/journal.pone.0076050</a>
            </li>
            <li>
              <strong>[21]</strong> Schmitt K et al. BDNF in sleep, insomnia, and sleep deprivation. <em>Annals of Medicine</em>. 2016;48(1-2):42-51. DOI : <a href="https://doi.org/10.3109/07853890.2015.1131327" className="underline" target="_blank" rel="noopener noreferrer">10.3109/07853890.2015.1131327</a>
            </li>
            <li>
              <strong>[22]</strong> Molendijk ML et al. Serum BDNF concentrations show strong seasonal variation and correlations with the amount of ambient sunlight. <em>PLOS ONE</em>. 2012;7(11):e48046. DOI : <a href="https://doi.org/10.1371/journal.pone.0048046" className="underline" target="_blank" rel="noopener noreferrer">10.1371/journal.pone.0048046</a>
            </li>
            <li>
              <strong>[23]</strong> Alkurd R et al. Effect of calorie restriction and intermittent fasting regimens on brain-derived neurotrophic factor levels and cognitive function in humans. <em>Medicina</em>. 2024;60(1):191. DOI : <a href="https://doi.org/10.3390/medicina60010191" className="underline" target="_blank" rel="noopener noreferrer">10.3390/medicina60010191</a>
            </li>
            <li>
              <strong>[24]</strong> Gibbons TD et al. Fasting for 20 h does not affect exercise-induced increases in circulating BDNF in humans. <em>Journal of Physiology</em>. 2023;601(11):2121-2137. DOI : <a href="https://doi.org/10.1113/JP283582" className="underline" target="_blank" rel="noopener noreferrer">10.1113/JP283582</a>
            </li>
            <li>
              <strong>[25]</strong> Mattson MP. Energy intake and exercise as determinants of brain health and vulnerability to injury and disease. <em>Cell Metabolism</em>. 2012;16(6):706-722. DOI : <a href="https://doi.org/10.1016/j.cmet.2012.08.012" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.cmet.2012.08.012</a>
            </li>
            <li>
              <strong>[26]</strong> Shevchuk NA. Adapted cold shower as a potential treatment for depression. <em>Medical Hypotheses</em>. 2008;70(5):995-1001. DOI : <a href="https://doi.org/10.1016/j.mehy.2007.04.052" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.mehy.2007.04.052</a>
            </li>
            <li>
              <strong>[27]</strong> Zembron-Lacny A et al. Multiple cryotherapy attenuates oxi-inflammatory response following skeletal muscle injury. <em>International Journal of Environmental Research and Public Health</em>. 2020;17(21):7855. DOI : <a href="https://doi.org/10.3390/ijerph17217855" className="underline" target="_blank" rel="noopener noreferrer">10.3390/ijerph17217855</a>
            </li>
            <li>
              <strong>[28]</strong> Smith MA et al. Stress and glucocorticoids affect the expression of brain-derived neurotrophic factor and neurotrophin-3 mRNAs in the hippocampus. <em>Journal of Neuroscience</em>. 1995;15(3):1768-1777. DOI : <a href="https://doi.org/10.1523/JNEUROSCI.15-03-01768.1995" className="underline" target="_blank" rel="noopener noreferrer">10.1523/JNEUROSCI.15-03-01768.1995</a>
            </li>
            <li>
              <strong>[29]</strong> Duman RS, Monteggia LM. A neurotrophic model for stress-related mood disorders. <em>Biological Psychiatry</em>. 2006;59(12):1116-1127. DOI : <a href="https://doi.org/10.1016/j.biopsych.2006.02.013" className="underline" target="_blank" rel="noopener noreferrer">10.1016/j.biopsych.2006.02.013</a>
            </li>
            <li>
              <strong>[30]</strong> Molendijk ML et al. Serum BDNF concentrations as peripheral manifestations of depression: evidence from a systematic review and meta-analyses on 179 associations. <em>Molecular Psychiatry</em>. 2014;19(7):791-800. DOI : <a href="https://doi.org/10.1038/mp.2013.105" className="underline" target="_blank" rel="noopener noreferrer">10.1038/mp.2013.105</a>
            </li>
          </ol>

        </div>
      </article>
    </>
  );
}
