import fs from 'node:fs';
import path from 'node:path';

const DUREES = {
  // Nom unique à chaque version.
  assets: 'public, max-age=31536000, immutable',
  // Nom stable : changer le nom du fichier si la police change.
  fonts: 'public, max-age=31536000',
  // Nom stable, contenu parfois remplacé.
  images: 'public, max-age=86400, stale-while-revalidate=604800',
};

// Netlify applique une règle « /assets/* » même aux fichiers introuvables : le navigateur
// garderait l'erreur 404 un an, y compris après un retour arrière. D'où une règle par fichier.
export function reglesCache(dist) {
  const regles = [];
  for (const [dossier, duree] of Object.entries(DUREES)) {
    const racine = path.join(dist, dossier);
    if (!fs.existsSync(racine)) continue;
    for (const f of fs.readdirSync(racine, { recursive: true, withFileTypes: true })) {
      if (!f.isFile()) continue;
      const url = '/' + path.relative(dist, path.join(f.parentPath ?? f.path, f.name)).split(path.sep).join('/');
      regles.push(`${encodeURI(url)}\n  Cache-Control: ${duree}\n`);
    }
  }
  return { texte: regles.sort().join(''), nombre: regles.length };
}
