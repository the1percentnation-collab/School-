export interface Word {
  id: string;
  text: string;
  listId: string;
}

export interface WordList {
  id: string;
  label: string;
  createdAt: string;
  active: boolean;
  words: Word[];
}

export type PracticeMode = 'spell' | 'listen' | 'sound' | 'games';

export interface Attempt {
  id: string;
  wordId: string;
  wordText: string;
  mode: PracticeMode;
  correct: boolean;
  typed?: string;
  durationMs: number;
  timestamp: string;
}

export interface Session {
  id: string;
  startedAt: string;
  endedAt?: string;
  mode: PracticeMode;
  correctCount: number;
  totalCount: number;
}

export interface TestGrade {
  id: string;
  listLabel: string;
  date: string;
  scorePct: number;
  pointsAwarded: number;
  notes?: string;
}

export interface Reward {
  id: string;
  label: string;
  costPoints: number;
  redeemedAt?: string;
}

export interface ChildProfile {
  name: string;
  points: number;
}

export interface AppData {
  profile: ChildProfile;
  lists: WordList[];
  attempts: Attempt[];
  sessions: Session[];
  grades: TestGrade[];
  rewards: Reward[];
  parentPinHash: string | null;
  speechRate: number;
}
