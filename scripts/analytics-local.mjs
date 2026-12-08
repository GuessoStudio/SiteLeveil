import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const secret = process.env.LEVEIL_ANALYTICS_ADMIN_SECRET ?? randomBytes(24).toString('base64url')
if (!process.env.LEVEIL_ANALYTICS_ADMIN_SECRET) console.log('Clé du tableau de bord local pour cette session :', secret)
console.log('Tableau privé : http://127.0.0.1:4326/admin/analytics/')
const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url))
const server = spawn(process.execPath, [vite, '--host', '127.0.0.1', '--port', '4326', '--strictPort', '--mode', 'analytics'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    LEVEIL_ANALYTICS_ADMIN_SECRET: secret,
    VITE_BIG_FIVE_VERSION: 'bfas40',
    VITE_LEGACY_GA_DISABLED: 'true',
  },
})
server.on('error', error => { console.error(error.message); process.exitCode = 1 })
server.on('exit', code => { process.exitCode = code ?? 1 })
