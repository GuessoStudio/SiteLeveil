import { writeFileSync, readFileSync, readdirSync } from "fs";

const base = "https://leveilmental.fr";
// RÈGLE DES DATES (lastmod) : une date ne change que si le contenu visible
// de la page change (texte, titre, description, sources). Une retouche
// technique (CSS, liens, performance, analytics) ne la change pas.
// Google n'utilise lastmod que s'il le juge fiable : la date du build, qui
// changeait à chaque déploiement, ne l'était pas.

// Articles : dateModified de l'objet meta du fichier. Absente = erreur.
const erreurs = [];
function getDateModified(filePath) {
  let content = "";
  try { content = readFileSync(filePath, "utf-8"); } catch { erreurs.push(`${filePath} : fichier introuvable`); return null; }
  const match = content.match(/dateModified:\s*["']([0-9]{4}-[0-9]{2}-[0-9]{2})/);
  if (!match) erreurs.push(`${filePath} : dateModified absente`);
  return match ? match[1] : null;
}

// Pages fixes : date de la dernière modification visible, relevée dans
// l'historique Git le 16 décembre 2026. À mettre à jour à la main, en même
// temps que la modification de contenu. /blog/ prend la date de l'article
// le plus récent (calculée plus bas).
const staticRoutes = [
  { path: "/",                            lastmod: "2026-12-26" }, // nouvelle page d'accueil : mettre le jour réel de publication
  { path: "/blog/",                       lastmod: null },          // = dernier article modifié
  { path: "/a-propos/",                   lastmod: "2026-08-15" },
  { path: "/ressources/",                 lastmod: "2026-12-05" }, // ajout du test BFAS-40
  { path: "/contact/",                    lastmod: "2026-08-09" },
  { path: "/methodologie/",               lastmod: "2026-08-05" },
  { path: "/test-personnalite-big-five/", lastmod: "2026-12-07" },
  { path: "/neuro-journal/",              lastmod: "2026-08-14" },
  { path: "/calculateur-sommeil/",        lastmod: "2026-08-03" },
  { path: "/habit-tracker/",              lastmod: "2026-01-25" },
];

const articles = [
  { path: "/blog/surmonter-rejet-social/",                          file: "src/pages/Blog/RejetSocial.tsx" },
  { path: "/blog/neuroplasticite-cerveau/",                         file: "src/articles/NeuroplasticiteCerveau.tsx" },
  { path: "/blog/confiance-en-soi-durable/",                        file: "src/articles/ConfianceEnSoi.tsx" },
  { path: "/blog/neuro-dopamine-routine/",                          file: "src/articles/NeuroDopamineRoutine.tsx" },
  { path: "/blog/rumination-mentale-pensees-obsessionnelles/",      file: "src/articles/RuminationMentale.tsx" },
  { path: "/blog/attention-fragmentee-concentration-numerique/",    file: "src/articles/AttentionFragmenteeArticle.tsx" },
  { path: "/blog/procrastination-cerveau-agir-neurosciences/",      file: "src/articles/ProcrastinationCerveau.tsx" },
  { path: "/blog/methode-acr-repondre-aux-bonnes-nouvelles/",       file: "src/articles/MethodeAcrRepondreAuxBonnesNouvelles.tsx" },
  { path: "/blog/syndrome-imposteur-solutions/",                    file: "src/articles/SyndromeImposteur.tsx" },
  { path: "/blog/sommeil-reparateur-7-strategies-validees/",        file: "src/articles/SommeilReparateur.tsx" },
  { path: "/blog/lumiere-naturelle-cerveau-sommeil-sante-mentale/", file: "src/articles/LumiereNaturelle.tsx" },
  { path: "/blog/bdnf-augmenter-naturellement-neurosciences/",      file: "src/articles/BdnfAugmenterNaturellement.tsx" },
  { path: "/blog/systeme-limbique-cerveau-emotionnel/",             file: "src/articles/SystemeLimbique.tsx" },
  { path: "/blog/plasticite-synaptique-apprentissage-cerveau/",     file: "src/articles/PlasticiteSynaptique.tsx" },
  { path: "/blog/empathie-neurones-miroirs-connexion-humaine/",     file: "src/articles/EmpathieNeuronesMiroirs.tsx" },
  { path: "/blog/neurotransmetteurs-humeur-cerveau/",               file: "src/articles/NeurotransmetteurHumeur.tsx" },
  { path: "/blog/cortisol-stress-chronique-cerveau-memoire/",       file: "src/articles/CortisolStressChronique.tsx" },
  { path: "/blog/communication-non-violente-cnv/",                  file: "src/articles/CommunicationNonViolente.tsx" },
  { path: "/blog/ecoute-active-technique-carl-rogers/",             file: "src/articles/EcouteActive.tsx" },
  { path: "/blog/mindset-de-croissance-psychologie-dweck/",         file: "src/articles/MindsetDeCroissance.tsx" },
  { path: "/blog/routine-matinale-scientifique-cerveau/",           file: "src/articles/RoutineMatinaleScientifique.tsx" },
  { path: "/blog/regulation-emotionnelle-techniques-psychologie/",  file: "src/articles/RegulationEmotionnelle.tsx" },
  { path: "/blog/resoudre-un-conflit-methodes-psychologie/",         file: "src/articles/ResoudreUnConflit.tsx" },
  { path: "/blog/objectifs-smart-methode-neurosciences/",            file: "src/articles/ObjectifsSmart.tsx" },
  { path: "/blog/formation-habitudes-cerveau-neurosciences/",        file: "src/articles/FormationHabitudes.tsx" },
  { path: "/blog/concentration-profonde-deep-work-neurosciences/",   file: "src/articles/ConcentrationProfonde.tsx" },
  { path: "/blog/biais-cognitifs-liste-psychologie/",                file: "src/articles/BiaisCognitifs.tsx" },
  { path: "/blog/dissonance-cognitive-definition-exemples/",         file: "src/articles/DissonanceCognitive.tsx" },
  { path: "/blog/anxiete-mecanismes-neurologiques-solutions-scientifiques/", file: "src/articles/AnxieteMecanismes.tsx" },
  { path: "/blog/burn-out-signaux-neurobiologiques-recuperation/", file: "src/articles/BurnOut.tsx" },
  { path: "/blog/meditation-effets-cerveau/",                       file: "src/articles/MeditationEffetsCerveau.tsx" },
  { path: "/blog/axe-intestin-cerveau-microbiote-humeur/",          file: "src/articles/AxeIntestinCerveau.tsx" },
  { path: "/blog/resilience-psychologique-developper/",             file: "src/articles/ResiliencePsychologique.tsx" },
  { path: "/blog/intelligence-sociale-competences-relationnelles/", file: "src/articles/IntelligenceSociale.tsx" },
  { path: "/blog/influence-sociale-conformisme/",                   file: "src/articles/InfluenceSociale.tsx" },
  { path: "/blog/pensee-critique-developper/",                      file: "src/articles/PenseeCritique.tsx" },
  { path: "/blog/guide-communication-interpersonnelle/",            file: "src/articles/GuideCommunicationInterpersonnelle.tsx" },
];

const articleUrls = articles.map(({ path, file }) => ({ path, lastmod: getDateModified(file), isArticle: true }));
if (erreurs.length) {
  console.error("❌ Sitemap : dates manquantes\n  " + erreurs.join("\n  "));
  process.exit(1);
}
const dernierArticle = articleUrls.map(u => u.lastmod).sort().at(-1);
const allUrls = [
  ...staticRoutes.map(({ path, lastmod }) => ({ path, lastmod: lastmod ?? dernierArticle, isArticle: false })),
  ...articleUrls,
];

const urls = allUrls.map(({ path, lastmod, isArticle }) => `
  <url>
    <loc>${base}${path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${isArticle ? "monthly" : "weekly"}</changefreq>
    <priority>${path === "/" ? "1.0" : isArticle ? "0.8" : "0.6"}</priority>
  </url>`).join("");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

writeFileSync("public/sitemap.xml", xml);
console.log("sitemap.xml mis à jour");

// Listes fermées de la mesure d'audience anonyme (server/analytics-content.ts) :
// pages publiées et fiches PDF liées depuis le site. Rien à tenir à la main.
// Le guide envoyé par e-mail est exclu : il relève des conversions.
const sources = readdirSync("src", { recursive: true, withFileTypes: true })
  .filter(f => f.isFile() && /\.(tsx?|jsx?)$/.test(f.name))
  .map(f => readFileSync(`${f.parentPath ?? f.path}/${f.name}`, "utf-8")).join("\n");
const downloads = [...new Set([...sources.matchAll(/["'`]\/(?:Downloads|resources)\/([A-Za-z0-9-]+)\.pdf/g)].map(m => m[1].toLowerCase()))]
  .filter(nom => nom !== "le-deuxieme-regard-leveil-mental").sort();
writeFileSync("src/lib/siteAnalytics/content-catalog.json",
  JSON.stringify({ paths: allUrls.map(u => u.path).sort(), downloads }, null, 2) + "\n");
