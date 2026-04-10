import { useEffect, useMemo, useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";
import Confetti from "../common/Confetti";
import { playOops, playSuccess, speak } from "../../utils/speech";

function pickMissing(word: string): { display: string; answer: string; pos: number } {
  const pos = Math.floor(Math.random() * word.length);
  const display =
    word.slice(0, pos) + "_" + word.slice(pos + 1);
  return { display, answer: word[pos], pos };
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MissingLetter() {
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
  const [round, setRound] = useState(() =>
    words[0] ? pickMissing(words[0]) : null
  );
  const [choices, setChoices] = useState<string[]>([]);
  const [status, setStatus] = useState<"playing" | "right" | "wrong">("playing");
  const [confetti, setConfetti] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!words.length) return;
    const word = words[idx % words.length];
    const r = pickMissing(word);
    setRound(r);
    // Build 4 choices
    const distractors = new Set<string>();
    const letters = "abcdefghijklmnopqrstuvwxyz";
    while (distractors.size < 3) {
      const c = letters[Math.floor(Math.random() * letters.length)];
      if (c !== r.answer) distractors.add(c);
    }
    setChoices(shuffle([r.answer, ...Array.from(distractors)]));
    setStatus("playing");
    speak(word);
  }, [idx, words]);

  if (!words.length || !round) {
    return (
      <>
        <TopBar title="Missing Letter" onBack={() => setView("games")} />
        <main className="mx-auto max-w-3xl px-4">
          <div className="card-kid mt-6 text-center">
            <p className="text-xl text-purple-700">No words to play with yet!</p>
          </div>
        </main>
      </>
    );
  }

  const word = words[idx % words.length];
  const pickLetter = (c: string) => {
    if (status !== "playing") return;
    if (c === round.answer) {
      setStatus("right");
      addPoints(5);
      setScore((s) => s + 1);
      setConfetti(true);
      playSuccess();
      speak("Yes!");
      setTimeout(() => setConfetti(false), 1500);
      setTimeout(() => setIdx((i) => i + 1), 1400);
    } else {
      setStatus("wrong");
      playOops();
      setTimeout(() => setStatus("playing"), 800);
    }
  };

  return (
    <>
      <TopBar title="Missing Letter" onBack={() => setView("games")} />
      <Confetti show={confetti} />
      <main className="mx-auto max-w-3xl px-4 pb-12">
        <div className="card-kid mt-4 text-center">
          <div className="text-xl text-purple-700">Which letter is missing?</div>
          <button
            onClick={() => speak(word)}
            className="mt-2 rounded-full bg-candy-blue px-4 py-2 text-white shadow-kid"
          >
            🔊 Hear the word
          </button>
          <div className={`mt-6 text-7xl font-extrabold tracking-[0.5rem] text-candy-purple ${status === "wrong" ? "animate-shake" : ""}`}>
            {round.display.split("").map((ch, i) => (
              <span
                key={i}
                className={
                  ch === "_"
                    ? "text-candy-orange"
                    : "text-candy-purple"
                }
              >
                {ch}
              </span>
            ))}
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {choices.map((c) => (
              <button
                key={c}
                onClick={() => pickLetter(c)}
                disabled={status !== "playing"}
                className="btn-kid btn-kid-lg bg-candy-pink"
              >
                {c}
              </button>
            ))}
          </div>
          <p className="mt-4 text-lg text-purple-700">
            Score: <span className="font-bold">{score}</span>
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <BigButton color="white" onClick={() => setView("games")}>
              ← Games
            </BigButton>
          </div>
        </div>
      </main>
    </>
  );
}
