// Usage : npm run validate:placeholders
//
// Garde-fou : la politique de confidentialité (src/pages/Legal.tsx) contient des
// mentions « [À COMPLÉTER ...] » tant que l'éditeur n'a pas fourni les informations
// manquantes (durées de conservation, prestataires...). Le build échoue s'il en
// reste, pour qu'aucune version incomplète ne parte en production.
import * as fs from 'fs'

const FICHIERS = ['src/pages/Legal.tsx']
const restes = []
for (const f of FICHIERS) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((ligne, i) => {
    if (ligne.includes('[À COMPLÉTER')) restes.push(`${f}:${i + 1}: ${ligne.trim().slice(0, 120)}`)
  })
}
// Identité légale du responsable du traitement : jamais dans le dépôt, fournie au
// build par la variable VITE_RESPONSABLE_TRAITEMENT. Obligatoire pour le build de
// production Netlify (CONTEXT=production) ; les prévisualisations affichent une
// mention neutre.
if (process.env.CONTEXT === 'production' && !String(process.env.VITE_RESPONSABLE_TRAITEMENT ?? '').trim()) {
  restes.push('variable VITE_RESPONSABLE_TRAITEMENT absente du build de production (identité légale du responsable du traitement)')
}
if (restes.length) {
  console.error(`❌ ${restes.length} mention(s) « [À COMPLÉTER] » à remplir avant publication :`)
  for (const r of restes) console.error('  ' + r)
  process.exit(1)
}
console.log('✅ Aucune mention « [À COMPLÉTER] » dans la politique de confidentialité.')
