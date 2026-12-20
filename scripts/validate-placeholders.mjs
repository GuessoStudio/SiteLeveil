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
if (restes.length) {
  console.error(`❌ ${restes.length} mention(s) « [À COMPLÉTER] » à remplir avant publication :`)
  for (const r of restes) console.error('  ' + r)
  process.exit(1)
}
console.log('✅ Aucune mention « [À COMPLÉTER] » dans la politique de confidentialité.')
