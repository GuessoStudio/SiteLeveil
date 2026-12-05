import { QUESTIONS, TRAITS, type Trait } from '../data/bigFiveQuestions';

export type Answers = Partial<Record<number, number>>;
export type Scores = Record<Trait, number>;

export const PROGRESS_KEY = 'bigfive-progress';

function isAnswer(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function firstUnansweredIndex(answers: Answers): number {
    return QUESTIONS.findIndex(({ id }) => !isAnswer(answers[id]));
}

export function parseProgress(raw: string): Answers | null {
    try {
        const saved: unknown = JSON.parse(raw);
        if (!isRecord(saved) || saved.step !== 'test' || !isRecord(saved.answers)) return null;

        const answers: Answers = {};
        for (const { id } of QUESTIONS) {
            const value = saved.answers[id];
            if (isAnswer(value)) answers[id] = value;
        }
        return answers;
    } catch {
        return null;
    }
}

export function serializeProgress(answers: Answers): string {
    return JSON.stringify({ step: 'test', answers });
}

export function calculateScores(answers: Answers): Scores | null {
    if (firstUnansweredIndex(answers) !== -1) return null;

    const sums: Scores = { Ouverture: 0, Conscience: 0, Extraversion: 0, Agréabilité: 0, Névrosisme: 0 };
    const counts: Scores = { ...sums };
    for (const { id, trait, reversed } of QUESTIONS) {
        const value = answers[id]!;
        sums[trait] += reversed ? 6 - value : value;
        counts[trait] += 1;
    }

    for (const trait of TRAITS) {
        const min = counts[trait];
        const max = counts[trait] * 5;
        sums[trait] = Math.round(((sums[trait] - min) / (max - min)) * 100);
    }
    return sums;
}
