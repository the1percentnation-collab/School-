export interface WordStat {
  word: string;
  attempts: number;
  correctFirstTry: number;
  correctTotal: number;
  wrong: number;
  timeSpentMs: number;
  lastPracticedAt?: number;
}

export interface SpellingList {
  id: string;
  label: string; // e.g. "Week of April 10, 2026"
  createdAt: number;
  words: string[];
  sentences?: Record<string, string>; // word -> example sentence
}

export interface PracticeSession {
  id: string;
  listId: string;
  startedAt: number;
  endedAt?: number;
  mode:
    | "practice"
    | "reading"
    | "missing-letter"
    | "scramble"
    | "match"
    | "rainbow"
    | "trace"
    | "bee";
  pointsEarned: number;
  wordsAttempted: number;
  wordsCorrect: number;
}

export interface Reward {
  id: string;
  name: string;
  cost: number;
  emoji?: string;
}

export interface RedeemedReward {
  id: string;
  rewardId: string;
  name: string;
  cost: number;
  redeemedAt: number;
}

export interface TestGrade {
  id: string;
  listId: string;
  score: number;
  total: number;
  enteredAt: number;
}

export interface Badge {
  id: string;
  name: string;
  emoji: string;
  description: string;
  earnedAt: number;
}

export interface Settings {
  parentPin: string;
  dyslexicFont: boolean;
  soundEffects: boolean;
  voiceRate: number;
  /** Pinned SpeechSynthesisVoice.name, or null to auto-pick. */
  voiceName?: string | null;
}

export type View =
  | "home"
  | "practice"
  | "reading"
  | "games"
  | "rewards"
  | "parent-login"
  | "parent"
  | "parent-upload"
  | "parent-review"
  | "parent-lists"
  | "parent-rewards"
  | "parent-progress"
  | "parent-grades"
  | "game-missing-letter"
  | "game-scramble"
  | "game-match"
  | "game-rainbow"
  | "game-trace"
  | "game-bee";
