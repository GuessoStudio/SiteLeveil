import { DOMAINS } from '../data/bfas40Questions'
import { EDITORIAL } from '../data/bfas40Editorial'
import { radarPoint, type DomainScores } from './bfas40'

const WIDTH = 1080
const HEIGHT = 1350
export const PUBLIC_TEST_URL = 'https://leveilmental.fr/test-personnalite-big-five/'
export const SHARE_TEXT = 'J’ai exploré les cinq dimensions de ma personnalité avec L’Éveil. Découvrez votre profil gratuitement.'

export function buildProfileCard(scores: DomainScores | null): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.reject(new Error('Le navigateur ne permet pas de créer une image.'))

  const ink = '#29231c'
  const gold = '#78571d'
  const line = '#ded2bc'
  ctx.fillStyle = '#f6f0e5'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  ctx.strokeStyle = line
  ctx.lineWidth = 2
  ctx.strokeRect(48, 48, 984, 1254)
  ctx.textAlign = 'center'
  ctx.fillStyle = gold
  ctx.font = '32px Georgia'
  ctx.fillText('L’Éveil Mental', 540, 123)
  ctx.fillStyle = ink
  ctx.font = '55px Georgia'
  ctx.fillText('Mon profil de personnalité', 540, 222)
  ctx.fillStyle = gold
  ctx.font = '23px sans-serif'
  ctx.fillText('BIG FIVE  ·  BFAS-40', 540, 269)

  const centerX = 540
  const centerY = 548
  const radius = 175
  function trace(values: number[]) {
    if (!ctx) return
    ctx.beginPath()
    values.forEach((value, i) => {
      const { x, y } = radarPoint(i, value, centerX, centerY, radius)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.closePath()
  }
  ctx.strokeStyle = line
  for (const level of [25, 50, 75, 100]) {
    trace(DOMAINS.map(() => level))
    ctx.stroke()
  }
  if (scores) {
    trace(DOMAINS.map(key => scores[key]))
    ctx.fillStyle = 'rgba(177,130,46,.24)'
    ctx.fill()
    ctx.strokeStyle = gold
    ctx.lineWidth = 4
    ctx.stroke()
  }
  ctx.fillStyle = gold
  ctx.font = 'bold 25px sans-serif'
  DOMAINS.forEach((key, i) => {
    const { x, y } = radarPoint(i, 100, centerX, centerY, radius + 37)
    ctx.fillText(key, x, y + 8)
  })
  DOMAINS.forEach((key, i) => {
    const y = 843 + i * 65
    ctx.textAlign = 'left'
    ctx.font = 'bold 32px Georgia'
    ctx.fillText(key, 102, y)
    ctx.fillStyle = ink
    ctx.font = '29px sans-serif'
    ctx.fillText(EDITORIAL[key].name, 155, y, 680)
    ctx.fillStyle = gold
    if (scores) {
      ctx.textAlign = 'right'
      ctx.font = 'bold 30px sans-serif'
      ctx.fillText(Math.round(scores[key]) + '/100', 978, y)
    }
  })
  ctx.textAlign = 'center'
  ctx.fillStyle = ink
  ctx.font = '23px sans-serif'
  ctx.fillText(scores ? 'Scores de mes réponses, sans comparaison avec la population.' : 'Carte sans résultats personnels.', 540, 1196)
  ctx.fillStyle = gold
  ctx.font = '32px Georgia'
  ctx.fillText('Et vous, quel est votre profil ?', 540, 1249)
  ctx.font = '22px sans-serif'
  ctx.fillText(PUBLIC_TEST_URL.replace('https://', ''), 540, 1298)

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Impossible de créer le PNG.')), 'image/png')
  })
}
