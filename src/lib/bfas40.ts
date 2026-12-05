import { ASPECTS, ASPECTS_BY_DOMAIN, DOMAINS, ITEMS, type Answer, type Aspect, type Domain, type ItemId, type Scale } from '../data/bfas40Questions'
import { DIRECTIONAL_SUMMARIES, EDITORIAL, MIDDLE_SUMMARY, SOME_MIDDLE_SUMMARY, type Band } from '../data/bfas40Editorial'

export const BFAS_VERSION = 'bfas40_v2'
export const BFAS_DRAFT_KEY = 'leveil-bigfive:bfas40:v2'

export type BfasAnswers = Partial<Record<ItemId, Answer>>
export type DomainScores = Record<Domain, number>
export interface BfasScores {
  domains: DomainScores
  aspects: Record<Aspect, number>
}

export function isAnswer(value: unknown): value is Answer {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5
}

export function firstIncomplete(answers: BfasAnswers) {
  return ITEMS.findIndex(({ id }) => !Object.prototype.hasOwnProperty.call(answers, id) || !isAnswer(answers[id]))
}

export function answeredCount(answers: BfasAnswers) {
  return ITEMS.filter(({ id }) => Object.prototype.hasOwnProperty.call(answers, id) && isAnswer(answers[id])).length
}

export function calculateBfas40(answers: BfasAnswers): BfasScores | null {
  if (firstIncomplete(answers) !== -1) return null

  const totals = Object.fromEntries(ASPECTS.map(aspect => [aspect, 0])) as Record<Aspect, number>
  for (const { id, aspect, reversed } of ITEMS) {
    const answer = answers[id]!
    totals[aspect] += reversed ? 6 - answer : answer
  }
  const aspects = Object.fromEntries(ASPECTS.map(aspect => [aspect, (totals[aspect] / 4 - 1) * 25])) as BfasScores['aspects']
  const domains = Object.fromEntries(DOMAINS.map(domain => {
    const [left, right] = ASPECTS_BY_DOMAIN[domain]
    return [domain, ((totals[left] + totals[right]) / 8 - 1) * 25]
  })) as DomainScores
  return { domains, aspects }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseBfasDraft(raw: string): BfasAnswers | null {
  try {
    const draft: unknown = JSON.parse(raw)
    if (!isRecord(draft) || draft.version !== BFAS_VERSION || !isRecord(draft.answers)) return null
    const saved = draft.answers
    const valid: BfasAnswers = {}
    for (const { id } of ITEMS) {
      const value = saved[id]
      if (isAnswer(value)) valid[id] = value
    }
    return valid
  } catch {
    return null
  }
}

export function serializeBfasDraft(answers: BfasAnswers) {
  return JSON.stringify({ version: BFAS_VERSION, answers })
}

export function bandFor(score: number): Band {
  if (score < 37.5) return 'A'
  if (score > 62.5) return 'C'
  return 'B'
}

export function scoreLabel(score: number) {
  if (score === 50) return 'Milieu de l’échelle'
  return {
    A: 'Orientation vers le pôle inférieur',
    B: 'Autour du milieu de l’échelle',
    C: 'Orientation vers le pôle supérieur',
  }[bandFor(score)]
}

export function interpretation(scale: Scale, score: number) {
  return EDITORIAL[scale].branches[bandFor(score)]
}

export function summarizeBfas40(scores: DomainScores) {
  const directional = DOMAINS.flatMap(domain => {
    const band = bandFor(scores[domain])
    return band === 'B' ? [] : [DIRECTIONAL_SUMMARIES[domain][band]]
  })
  if (!directional.length) return [MIDDLE_SUMMARY]
  return directional.length === DOMAINS.length
    ? directional.slice(0, 3)
    : [...directional.slice(0, 3), SOME_MIDDLE_SUMMARY]
}

export function oppositeAspects(first: number, second: number) {
  const left = bandFor(first)
  const right = bandFor(second)
  return (left === 'A' && right === 'C') || (left === 'C' && right === 'A')
}

export function radarPoint(index: number, score: number, centerX: number, centerY: number, radius: number) {
  const angle = index * Math.PI * 2 / DOMAINS.length
  const distance = radius * score / 100
  return { x: centerX + distance * Math.sin(angle), y: centerY - distance * Math.cos(angle) }
}
