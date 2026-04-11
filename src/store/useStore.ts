import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Badge,
  PracticeSession,
  RedeemedReward,
  Reward,
  Settings,
  SpellingList,
  TestGrade,
  View,
  WordStat,
} from "../types";

const SEED_WORDS = [
  "cat",
  "dog",
  "sun",
  "run",
  "fun",
  "big",
  "red",
  "jump",
  "tree",
  "fish",
];

const DEFAULT_REWARDS: Reward[] = [
  { id: "r1", name: "15 min extra play time", cost: 50, emoji: "🎮" },
  { id: "r2", name: "Pick the bedtime story", cost: 75, emoji: "📖" },
  { id: "r3", name: "Ice cream treat", cost: 100, emoji: "🍦" },
  { id: "r4", name: "30 min extra screen time", cost: 150, emoji: "📺" },
  { id: "r5", name: "Trip to the park", cost: 250, emoji: "🏞️" },
  { id: "r6", name: "Small toy from the store", cost: 400, emoji: "🧸" },
];

const seedList: SpellingList = {
  id: "seed-list",
  label: "Starter Words",
  createdAt: Date.now(),
  words: SEED_WORDS,
};

interface StoreState {
  // persisted
  lists: SpellingList[];
  activeListId: string | null;
  wordStats: Record<string, WordStat>; // key: word (lowercase)
  sessions: PracticeSession[];
  points: number;
  lifetimePoints: number;
  badges: Badge[];
  rewards: Reward[];
  redeemed: RedeemedReward[];
  testGrades: TestGrade[];
  settings: Settings;
  streakDays: number;
  lastPracticeDay: string | null; // YYYY-MM-DD

  // ephemeral / navigation
  view: View;
  parentAuthed: boolean;
  pendingOcrWords: string[];

  // actions
  setView: (v: View) => void;
  setParentAuthed: (b: boolean) => void;
  setPendingOcrWords: (w: string[]) => void;

  addList: (label: string, words: string[]) => SpellingList;
  updateList: (id: string, patch: Partial<SpellingList>) => void;
  deleteList: (id: string) => void;
  setActiveList: (id: string) => void;

  recordAttempt: (args: {
    word: string;
    attempts: number;
    correct: boolean;
    timeSpentMs: number;
  }) => number; // returns points earned
  addPoints: (n: number, reason?: string) => void;
  startSession: (mode: PracticeSession["mode"]) => string;
  endSession: (
    id: string,
    patch: Partial<Omit<PracticeSession, "id" | "listId" | "startedAt">>
  ) => void;

  addReward: (r: Omit<Reward, "id">) => void;
  updateReward: (id: string, patch: Partial<Reward>) => void;
  deleteReward: (id: string) => void;
  redeemReward: (id: string) => boolean;

  addTestGrade: (listId: string, score: number, total: number) => number; // bonus pts

  updateSettings: (patch: Partial<Settings>) => void;
  awardBadge: (b: Omit<Badge, "earnedAt">) => void;

  resetAll: () => void;
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function id(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      lists: [seedList],
      activeListId: seedList.id,
      wordStats: {},
      sessions: [],
      points: 0,
      lifetimePoints: 0,
      badges: [],
      rewards: DEFAULT_REWARDS,
      redeemed: [],
      testGrades: [],
      settings: {
        parentPin: "1234",
        dyslexicFont: false,
        soundEffects: true,
        voiceRate: 0.92,
        voiceName: null,
      },
      streakDays: 0,
      lastPracticeDay: null,

      view: "home",
      parentAuthed: false,
      pendingOcrWords: [],

      setView: (v) => set({ view: v }),
      setParentAuthed: (b) => set({ parentAuthed: b }),
      setPendingOcrWords: (w) => set({ pendingOcrWords: w }),

      addList: (label, words) => {
        const list: SpellingList = {
          id: id(),
          label,
          createdAt: Date.now(),
          words: words.map((w) => w.toLowerCase().trim()).filter(Boolean),
        };
        set((s) => ({
          lists: [list, ...s.lists],
          activeListId: list.id,
        }));
        return list;
      },

      updateList: (lid, patch) =>
        set((s) => ({
          lists: s.lists.map((l) => (l.id === lid ? { ...l, ...patch } : l)),
        })),

      deleteList: (lid) =>
        set((s) => {
          const lists = s.lists.filter((l) => l.id !== lid);
          return {
            lists,
            activeListId:
              s.activeListId === lid ? (lists[0]?.id ?? null) : s.activeListId,
          };
        }),

      setActiveList: (lid) => set({ activeListId: lid }),

      recordAttempt: ({ word, attempts, correct, timeSpentMs }) => {
        const key = word.toLowerCase();
        let pts = 0;
        if (correct) {
          if (attempts === 1) pts = 10;
          else if (attempts === 2) pts = 5;
          else pts = 2;
        }
        set((s) => {
          const prev: WordStat = s.wordStats[key] ?? {
            word: key,
            attempts: 0,
            correctFirstTry: 0,
            correctTotal: 0,
            wrong: 0,
            timeSpentMs: 0,
          };
          const next: WordStat = {
            ...prev,
            attempts: prev.attempts + attempts,
            correctFirstTry:
              prev.correctFirstTry + (correct && attempts === 1 ? 1 : 0),
            correctTotal: prev.correctTotal + (correct ? 1 : 0),
            wrong: prev.wrong + (correct ? attempts - 1 : attempts),
            timeSpentMs: prev.timeSpentMs + timeSpentMs,
            lastPracticedAt: Date.now(),
          };

          // streak tracking
          const today = todayKey();
          let streak = s.streakDays;
          let lastDay = s.lastPracticeDay;
          let streakBonus = 0;
          if (lastDay !== today) {
            if (lastDay === yesterdayKey()) streak += 1;
            else streak = 1;
            lastDay = today;
            if (streak > 0 && streak % 5 === 0) streakBonus = 20;
          }

          return {
            wordStats: { ...s.wordStats, [key]: next },
            points: s.points + pts + streakBonus,
            lifetimePoints: s.lifetimePoints + pts + streakBonus,
            streakDays: streak,
            lastPracticeDay: lastDay,
          };
        });
        return pts;
      },

      addPoints: (n) =>
        set((s) => ({
          points: s.points + n,
          lifetimePoints: s.lifetimePoints + n,
        })),

      startSession: (mode) => {
        const sid = id();
        const listId = get().activeListId ?? "";
        const session: PracticeSession = {
          id: sid,
          listId,
          startedAt: Date.now(),
          mode,
          pointsEarned: 0,
          wordsAttempted: 0,
          wordsCorrect: 0,
        };
        set((s) => ({ sessions: [session, ...s.sessions] }));
        return sid;
      },

      endSession: (sid, patch) =>
        set((s) => ({
          sessions: s.sessions.map((ss) =>
            ss.id === sid ? { ...ss, endedAt: Date.now(), ...patch } : ss
          ),
        })),

      addReward: (r) =>
        set((s) => ({
          rewards: [...s.rewards, { ...r, id: id() }],
        })),
      updateReward: (rid, patch) =>
        set((s) => ({
          rewards: s.rewards.map((r) => (r.id === rid ? { ...r, ...patch } : r)),
        })),
      deleteReward: (rid) =>
        set((s) => ({ rewards: s.rewards.filter((r) => r.id !== rid) })),

      redeemReward: (rid) => {
        const r = get().rewards.find((x) => x.id === rid);
        if (!r) return false;
        if (get().points < r.cost) return false;
        set((s) => ({
          points: s.points - r.cost,
          redeemed: [
            {
              id: id(),
              rewardId: r.id,
              name: r.name,
              cost: r.cost,
              redeemedAt: Date.now(),
            },
            ...s.redeemed,
          ],
        }));
        return true;
      },

      addTestGrade: (listId, score, total) => {
        const pct = total > 0 ? score / total : 0;
        let bonus = 0;
        if (pct >= 1) bonus = 100;
        else if (pct >= 0.9) bonus = 60;
        else if (pct >= 0.8) bonus = 30;
        else bonus = 10;
        const grade: TestGrade = {
          id: id(),
          listId,
          score,
          total,
          enteredAt: Date.now(),
        };
        set((s) => ({
          testGrades: [grade, ...s.testGrades],
          points: s.points + bonus,
          lifetimePoints: s.lifetimePoints + bonus,
        }));
        // Badges
        if (pct >= 1) {
          get().awardBadge({
            id: "perfect-score",
            name: "Perfect Score!",
            emoji: "💯",
            description: "Got 100% on a spelling test!",
          });
        } else if (pct >= 0.9) {
          get().awardBadge({
            id: "great-test",
            name: "Test Star",
            emoji: "🥇",
            description: "Scored 90% or higher on a test",
          });
        }
        return bonus;
      },

      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      awardBadge: (b) =>
        set((s) => {
          if (s.badges.find((x) => x.id === b.id)) return {};
          return {
            badges: [...s.badges, { ...b, earnedAt: Date.now() }],
          };
        }),

      resetAll: () =>
        set({
          lists: [seedList],
          activeListId: seedList.id,
          wordStats: {},
          sessions: [],
          points: 0,
          lifetimePoints: 0,
          badges: [],
          rewards: DEFAULT_REWARDS,
          redeemed: [],
          testGrades: [],
          streakDays: 0,
          lastPracticeDay: null,
        }),
    }),
    {
      name: "spelling-stars-v1",
      partialize: (s) => ({
        lists: s.lists,
        activeListId: s.activeListId,
        wordStats: s.wordStats,
        sessions: s.sessions,
        points: s.points,
        lifetimePoints: s.lifetimePoints,
        badges: s.badges,
        rewards: s.rewards,
        redeemed: s.redeemed,
        testGrades: s.testGrades,
        settings: s.settings,
        streakDays: s.streakDays,
        lastPracticeDay: s.lastPracticeDay,
      }),
    }
  )
);

export function getActiveList(): SpellingList | null {
  const s = useStore.getState();
  return s.lists.find((l) => l.id === s.activeListId) ?? s.lists[0] ?? null;
}
