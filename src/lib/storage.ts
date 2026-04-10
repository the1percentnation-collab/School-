import type { AppData, WordList } from '../types';

const KEY = 'spelling-dashboard-v1';

function seedList(): WordList {
  const words = ['cat', 'dog', 'run', 'jump', 'play', 'the', 'and', 'was', 'said', 'with'];
  return {
    id: 'seed',
    label: 'Starter List',
    createdAt: new Date().toISOString(),
    active: true,
    words: words.map((w, i) => ({ id: `seed-${i}`, text: w, listId: 'seed' })),
  };
}

function defaults(): AppData {
  return {
    profile: { name: 'Friend', points: 0 },
    lists: [seedList()],
    attempts: [],
    sessions: [],
    grades: [],
    rewards: [
      { id: 'r1', label: 'Sticker', costPoints: 50 },
      { id: 'r2', label: 'Ice Cream Trip', costPoints: 200 },
      { id: 'r3', label: 'Movie Night Pick', costPoints: 300 },
    ],
    parentPinHash: null,
    speechRate: 0.85,
  };
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return { ...defaults(), ...parsed };
  } catch {
    return defaults();
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save', e);
  }
}

export function getActiveList(data: AppData): WordList | undefined {
  return data.lists.find((l) => l.active) ?? data.lists[0];
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
