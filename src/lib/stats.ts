import type { AppData, Attempt, Word } from '../types';

export type Mastery = 'mastered' | 'practicing' | 'struggling' | 'new';

export interface WordStat {
  word: Word;
  attempts: number;
  correct: number;
  accuracy: number;
  avgMs: number;
  lastPracticed?: string;
  mastery: Mastery;
}

export function statsForWords(data: AppData, words: Word[]): WordStat[] {
  return words.map((w) => {
    const wAttempts = data.attempts.filter((a) => a.wordId === w.id);
    const attempts = wAttempts.length;
    const correct = wAttempts.filter((a) => a.correct).length;
    const accuracy = attempts === 0 ? 0 : correct / attempts;
    const avgMs =
      attempts === 0 ? 0 : wAttempts.reduce((s, a) => s + a.durationMs, 0) / attempts;
    const last = wAttempts[wAttempts.length - 1]?.timestamp;
    let mastery: Mastery = 'new';
    if (attempts === 0) mastery = 'new';
    else if (accuracy >= 0.85 && attempts >= 4) mastery = 'mastered';
    else if (accuracy < 0.6 && attempts >= 3) mastery = 'struggling';
    else mastery = 'practicing';
    return {
      word: w,
      attempts,
      correct,
      accuracy,
      avgMs,
      lastPracticed: last,
      mastery,
    };
  });
}

// Weighted order: struggling first, then new, then practicing, then mastered.
export function practiceOrder(stats: WordStat[]): WordStat[] {
  const rank: Record<Mastery, number> = {
    struggling: 0,
    new: 1,
    practicing: 2,
    mastered: 3,
  };
  return [...stats].sort((a, b) => rank[a.mastery] - rank[b.mastery]);
}

export function pointsForGrade(pct: number): number {
  if (pct >= 100) return 50;
  if (pct >= 90) return 30;
  if (pct >= 80) return 15;
  return 5;
}

export function latestAttempts(data: AppData, limit = 20): Attempt[] {
  return [...data.attempts]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, limit);
}
