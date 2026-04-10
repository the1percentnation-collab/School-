import { useEffect, useMemo, useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";
import Confetti from "../common/Confetti";
import { playOops, playSuccess, speak } from "../../utils/speech";

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MatchTheWord() {
  const setView = useStore((s) => s.setView);
  const activeList = useStore((s) =>
    s.lists.find((l) => l.id === s.activeListId) ?? s.lists[0]
  );
  const addPoints = useStore((s) => s.addPoints);
  const words = useMemo(() => activeList?.words ?? [], [activeList]);
  const [target, setTarget] = useState<string>("");
  const [choices, setChoices] = useState<string[]>([]);
  const [confetti, setConfetti] = useState(false);
  const [score, setScore] = useState(0);
  const [wrongPick, setWrongPick] = useState<string | null>(null);

  const nextRound = () => {
    if (!words.length) return;
    const t = words[Math.floor(Math.random() * words.length)];
    const pool = new Set<string>([t]);
    while (pool.size < Math.min(4, words.length)) {
      pool.add(words[Math.floor(Math.random() * words.length)]);
    }
    setTarget(t);
    setChoices(shuffle(Array.from(pool)));
    setWrongPick(null);
    setTimeout(() => speak(t), 200);
  };

  useEffect(() => {
    nextRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeList?.id]);

  if (!words.length) {
    return (
      <>
        <TopBar title="Match the Word" onBack={() => setView("games")} />
        <main className="mx-auto max-w-3xl px-4">
          <div className="card-kid mt-6 text-center">
            <p className="text-xl text-purple-700">No words yet!</p>
          </div>
        </main>
      </>
    );
  }

  const pick = (w: string) => {
    if (w === target) {
      setConfetti(true);
      addPoints(5);
      setScore((s) => s + 1);
      playSuccess();
      speak("Yes!");
      setTimeout(() => setConfetti(false), 1200);
      setTimeout(nextRound, 1200);
    } else {
      setWrongPick(w);
      playOops();
      setTimeout(() => setWrongPick(null), 600);
    }
  };

  return (
    <>
      <TopBar title="Match the Word" onBack={() => setView("games")} />
      <Confetti show={confetti} />
      <main className="mx-auto max-w-3xl px-4 pb-12">
        <div className="card-kid mt-4 text-center">
          <div className="text-lg text-purple-700">
            Listen and tap the right word!
          </div>
          <button
            onClick={() => speak(target)}
            className="mt-3 rounded-full bg-candy-blue px-6 py-3 text-2xl text-white shadow-kid"
          >
            🔊 Play again
          </button>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-2">
            {choices.map((c) => (
              <button
                key={c}
                onClick={() => pick(c)}
                className={`rounded-3xl px-4 py-6 text-3xl font-extrabold shadow-kid ${
                  wrongPick === c
                    ? "bg-candy-red text-white animate-shake"
                    : "bg-candy-pink text-white hover:brightness-105"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="mt-4 text-lg text-purple-700">
            Score: <span className="font-bold">{score}</span>
          </p>
        </div>
      </main>
    </>
  );
}
