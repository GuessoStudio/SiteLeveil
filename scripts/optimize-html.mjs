import fs from 'fs';
import path from 'path';
import { reglesCache } from './regles-cache.mjs';

function findHtmlFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...findHtmlFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(fullPath);
    }
  }
  return files;
}

const distDir = path.resolve('dist');
const htmlFiles = findHtmlFiles(distDir);

console.log(`🔄 Optimizing ${htmlFiles.length} HTML file(s)...`);

// Note : l'inline du CSS critique + le chargement async du bundle CSS sont gérés
// nativement par vite-react-ssg (via `beasties`, configuré dans vite.config.ts
// `ssgOptions.beastiesOptions`). Ce script ne s'occupe plus du CSS — il applique
// les optimisations restantes (fetchpriority LCP + neutralisation du loader manifest).

const PRECHARGE_CERVEAU = /<link rel="preload" as="image" href="\/brain-cerebral\.svg"[^>]*>\s*/;

let totalOptimized = 0;

for (const filePath of htmlFiles) {
  try {
    let html = fs.readFileSync(filePath, 'utf-8');
    let changed = false;

    // 1. fetchpriority sur l'image LCP
    if (!html.includes('fetchpriority="high"') && html.includes('loading="eager"')) {
      html = html.replace('loading="eager"', 'loading="eager" fetchpriority="high"');
      changed = true;
    }

    // 2. Neutraliser le loader vite-react-ssg qui fetch un manifest JSON inexistant
    // Problème : vite-react-ssg injecte un loader sur toutes les routes SSR qui tente de
    // fetcher `static-loader-data-manifest-{RANDOM_HASH}.json`. Le hash change à chaque build.
    // Après un nouveau déploiement, l'ancien hash en cache SW pointe vers un fichier supprimé.
    // Netlify renvoie alors index.html (SPA fallback) → JSON.parse échoue → crash navigation.
    // Solution : pré-initialiser __VITE_REACT_SSG_STATIC_LOADER_MANIFEST__ = {} pour que
    // le loader court-circuite le fetch et retourne null (comportement attendu sans loader).
    if (!html.includes('__VITE_REACT_SSG_STATIC_LOADER_MANIFEST__')) {
      html = html.replace('</head>', '<script>window.__VITE_REACT_SSG_STATIC_LOADER_MANIFEST__={}</script></head>');
      changed = true;
    }

    // 3. Le cerveau n'est dessiné que sur l'accueil : inutile de le précharger ailleurs.
    if (path.relative(distDir, filePath) !== 'index.html' && PRECHARGE_CERVEAU.test(html)) {
      html = html.replace(PRECHARGE_CERVEAU, '');
      changed = true;
    }

    // 4. Styles du Big Five dans la page : sinon ils n'arrivent qu'avec le JavaScript et
    // toute la page se déplace (CLS de 0,57 à 0,72 mesuré en décembre 2026).
    if (path.relative(distDir, filePath) === path.join('test-personnalite-big-five', 'index.html') && html.includes('class="bfas-page"')) {
      const css = fs.readdirSync(path.join(distDir, 'assets')).filter(f => /^Bfas40Test-[\w-]+\.css$/.test(f));
      if (css.length !== 1) throw new Error(`Styles du Big Five : ${css.length} fichier(s) trouvé(s), 1 attendu`);
      const styles = fs.readFileSync(path.join(distDir, 'assets', css[0]), 'utf-8');
      html = html.replace('</head>', () => `<style data-bfas>${styles}</style></head>`);
      changed = true;
    }

    if (changed) {
      fs.writeFileSync(filePath, html);
      totalOptimized++;
    }
  } catch (e) {
    console.error(`❌ Error optimizing ${filePath}:`, e);
    process.exit(1);
  }
}

console.log(`✅ Optimized ${totalOptimized}/${htmlFiles.length} HTML file(s).`);
if (process.env.VITE_BIG_FIVE_VERSION === 'bfas40') {
  const llmsPath = path.join(distDir, 'llms.txt');
  const current = fs.readFileSync(llmsPath, 'utf8');
  const next = current.replace(
    /^- Test de Personnalité Big Five \(OCEAN\)[^\r\n]*\r?\n  > Scores descriptifs[^\r\n]*/m,
    '- Test de personnalité Big Five (BFAS-40) — 40 questions : https://leveilmental.fr/test-personnalite-big-five/\n' +
    '  > Scores descriptifs sur cinq dimensions et dix aspects, sans comparaison avec la population.'
  );
  if (next === current) throw new Error('Entrée Big Five introuvable dans dist/llms.txt');
  fs.writeFileSync(llmsPath, next);
}

// Téléchargement en arrière-plan (service worker) : garder un socle léger.
const PLAFOND = 1024 * 1024;
const sw = fs.readFileSync(path.join(distDir, 'sw.js'), 'utf-8');
const precache = [...new Set([...sw.matchAll(/\{\s*"?url"?:\s*"([^"]+)"/g)].map(m => m[1]))];
const poids = precache.reduce((total, f) => total + fs.statSync(path.join(distDir, f)).size, 0);
if (!precache.length || poids > PLAFOND) {
  console.error(`❌ Service worker : ${precache.length} fichier(s), ${Math.round(poids / 1024)} Kio téléchargés d'avance (plafond ${PLAFOND / 1024} Kio). Voir globPatterns dans vite.config.ts.`);
  process.exit(1);
}
console.log(`✅ Service worker : ${precache.length} fichiers, ${Math.round(poids / 1024)} Kio téléchargés d'avance.`);
const regles = reglesCache(distDir);
fs.writeFileSync(path.join(distDir, '_headers'), regles.texte);
console.log(`✅ Cache du navigateur : ${regles.nombre} fichiers, un par un.`);
console.log('🚀 HTML Optimization complete.');
