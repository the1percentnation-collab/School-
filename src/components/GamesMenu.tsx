import { useStore } from "../store/useStore";
import BigButton from "./common/BigButton";
import TopBar from "./common/TopBar";
import type { View } from "../types";

interface GameDef {
  key: View;
  title: string;
  icon: string;
  color: "pink" | "purple" | "yellow" | "green" | "blue" | "orange" | "red";
  subtitle: string;
}

const GAMES: GameDef[] = [
  {
    key: "game-missing-letter",
    title: "Missing Letter",
    icon: "🔤",
    color: "pink",
    subtitle: "Find the letter that's gone!",
  },
  {
    key: "game-scramble",
    title: "Word Scramble",
    icon: "🔀",
    color: "purple",
    subtitle: "Unscramble the letters.",
  },
  {
    key: "game-match",
    title: "Match the Word",
    icon: "🎯",
    color: "blue",
    subtitle: "Listen, then tap the right word.",
  },
  {
    key: "game-rainbow",
    title: "Rainbow Write",
    icon: "🌈",
    color: "orange",
    subtitle: "Every letter a different color!",
  },
  {
    key: "game-trace",
    title: "Trace the Word",
    icon: "✏️",
    color: "green",
    subtitle: "Type over the dotted letters.",
  },
  {
    key: "game-bee",
    title: "Spelling Bee",
    icon: "🐝",
    color: "yellow",
    subtitle: "How many can you spell in 60s?",
  },
];

export default function GamesMenu() {
  const setView = useStore((s) => s.setView);
  return (
    <>
      <TopBar title="Games" onBack={() => setView("home")} />
      <main className="mx-auto max-w-5xl px-4 pb-12">
        <p className="mt-2 text-center text-lg text-purple-700">
          Pick a game!
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {GAMES.map((g) => (
            <button
              key={g.key}
              onClick={() => setView(g.key)}
              className="card-kid flex flex-col items-center justify-center gap-1 py-6 text-center transition-transform active:translate-y-1"
              aria-label={g.title}
            >
              <div className="text-6xl">{g.icon}</div>
              <div className="mt-2 text-2xl font-extrabold text-candy-purple">
                {g.title}
              </div>
              <div className="text-sm text-purple-600">{g.subtitle}</div>
            </button>
          ))}
        </div>
        <div className="mt-6 text-center">
          <BigButton color="white" onClick={() => setView("home")}>
            🏠 Home
          </BigButton>
        </div>
      </main>
    </>
  );
}
