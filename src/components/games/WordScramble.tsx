import { useEffect, useMemo, useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";
import Confetti from "../common/Confetti";
import { playOops, playSuccess, speak } from "../../utils/speech";
import { scrambleWord } from "../../utils/grading";

interface Tile {
  id: number;
  char: string;
}

export default function WordScramble() {
  const setView = useStore((s) => s.setView);
  const activeList = useStore((s) =>
    s.lists.find((l) => l.id === s.activeListId) ?? s.lists[0]
  );
  const addPoints = useStore((s) => s.addPoints);
  const words = useMemo(
    () => activeList?.words.filter((w) => w.length >= 2) ?? [],
    [activeList]
  );

  const [idx, setIdx] = useState(0);
  const [pool, setPool] = useState<Tile[]>([]);
  const [chosen, setChosen] = useState<Tile[]>([]);
  const [confetti, setConfetti] = useState(false);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState(false);

  const word = words[idx % (words.length || 1)];

  useEffect(() => {
    if (!word) return;
    const scrambled = scrambleWord(word);
    setPool(scrambled.split("").map((c, i) => ({ id: i, char: c })));
    setChosen([]);
    setWrong(false);
    speak(word);
  }, [word]);

  if (!words.length || !word) {
    return (
      <>
        <TopBar title="Word Scramble" onBack={() => setView("games")} />
        <main className="mx-auto max-w-3xl px-4">
          <div className="card-kid mt-6 text-center">
            <p className="text-xl text-purple-700">No words yet!</p>
          </div>
        </main>
      </>
    );
  }

  const pick = (t: Tile) => {
    setPool((p) => p.filter((x) => x.id !== t.id));
    setChosen((c) => {
      const next = [...c, t];
      if (next.length === word.length) {
        const built = next.map((x) => x.char).join("");
        if (built === word) {
          setConfetti(true);
          addPoints(8);
          setScore((s) => s + 1);
          playSuccess();
          speak("Perfect!");
          setTimeout(() => setConfetti(false), 1500);
          setTimeout(() => setIdx((i) => i + 1), 1400);
        } else {
          playOops();
          setWrong(true);
          setTimeout(() => {
            setPool(scrambleWord(word).split("").map((c, i) => ({ id: i, char: c })));
            setChosen([]);
            setWrong(false);
          }, 900);
        }
      }
      return next;
    });
  };

  const unpick = (t: Tile) => {
    setChosen((c) => c.filter((x) => x.id !== t.id));
    setPool((p) => [...p, t]);
  };

  return (
    <>
      <TopBar title="Word Scramble" onBack={() => setView("games")} />
      <Confetti show={confetti} />
      <main className="mx-auto max-w-3xl px-4 pb-12">
        <div className="card-kid mt-4 text-center">
          <div className="text-lg text-purple-700">
            Tap the letters in order!
          </div>
          <button
            onClick={() => speak(word)}
            className="mt-2 rounded-full bg-candy-blue px-4 py-2 text-white shadow-kid"
          >
            🔊 Hear the word
          </button>
          <div
            className={`mt-5 flex min-h-[80px] flex-wrap items-center justify-center gap-2 rounded-3xl border-4 border-dashed border-candy-purple/40 p-3 ${
              wrong ? "animate-shake" : ""
            }`}
          >
            {chosen.length === 0 && (
              <span className="text-purple-400">pick letters below</span>
            )}
            {chosen.map((t) => (
              <button
                key={t.id}
                onClick={() => unpick(t)}
                className="rounded-2xl bg-candy-green px-5 py-3 text-4xl font-extrabold text-white shadow-kid"
              >
                {t.char}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {pool.map((t) => (
              <button
                key={t.id}
                onClick={() => pick(t)}
                className="rounded-2xl bg-candy-yellow px-5 py-4 text-4xl font-extrabold text-purple-900 shadow-kid active:translate-y-0.5"
              >
                {t.char}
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
