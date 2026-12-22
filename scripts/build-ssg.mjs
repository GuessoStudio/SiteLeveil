// Lance vite-react-ssg avec le flux React corrigé (voir flux-react-utf8.mjs).
// Usage : node scripts/build-ssg.mjs build
// La correction doit précéder l'import de vite-react-ssg, qui copie les fonctions de
// react-dom/server à son chargement.
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { corrigerServeurReact } from './flux-react-utf8.mjs'

const outil = fileURLToPath(new URL('../node_modules/vite-react-ssg/bin/vite-react-ssg.js', import.meta.url))
const require = createRequire(outil)
const serveur = require('react-dom/server')

let blocs = 0
corrigerServeurReact(serveur, () => { blocs++ })

const vuParVite = await import(pathToFileURL(require.resolve('react-dom/server')).href)
if (vuParVite.renderToPipeableStream !== serveur.renderToPipeableStream) {
  throw new Error('Correction du flux React inactive : react-dom/server était déjà chargé.')
}

process.on('exit', () => console.log(`Encodage : ${blocs} bloc(s) React corrigé(s) avant décodage.`))
await import(pathToFileURL(outil).href)
