import { useMemo, useRef, useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";
import Confetti from "../common/Confetti";
import { playSuccess, speak } from "../../utils/speech";

const COLORS = [
  "#ff5a5a",
  "#ff9147",
  "#ffd84d",
  "#4ddf8a",
  "#4dbcff",
  "#a064ff",
  "#ff6fb3",
];

export default function RainbowWrite() {
  const setView = useStore((s) => s.setView);
  const activeList = useStore((s) =>
    s.lists.find((l) => l.id === s.activeListId) ?? s.lists[0]
  );
  const addPoints = useStore((s) => s.addPoints);
  const words = useMemo(() => activeList?.words ?? [], [activeList]);
  const [idx, setIdx] = useState(0);
  const [value, setValue] = useState("");
  const [confetti, setConfetti] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const word = words[idx % (words.length || 1)] ?? "";

  if (!words.length) {
    return (
      <>
        <TopBar title="Rainbow Write" onBack={() => setView("games")} />
        <main className="mx-auto max-w-3xl px-4">
          <div className="card-kid mt-6 text-center">
            <p className="text-xl text-purple-700">No words yet!</p>
          </div>
        </main>
      </>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.toLowerCase().slice(0, word.length);
    setValue(v);
    if (v === word) {
      setConfetti(true);
      addPoints(6);
      playSuccess();
      speak("Beautiful rainbow!");
      setTimeout(() => {
        setConfetti(false);
        setValue("");
        setIdx((i) => i + 1);
        inputRef.current?.focus();
      }, 1500);
    }
  };

  return (
    <>
      <TopBar title="Rainbow Write" onBack={() => setView("games")} />
      <Confetti show={confetti} />
      <main className="mx-auto max-w-3xl px-4 pb-12">
        <div className="card-kid mt-4 text-center">
          <div className="text-lg text-purple-700">
            Type the word — each letter gets a rainbow color!
          </div>
          <button
            onClick={() => speak(word)}
            className="mt-3 rounded-full bg-candy-blue px-5 py-2 text-white shadow-kid"
          >
            🔊 Hear the word
          </button>
          <div className="mt-4 text-3xl font-bold text-purple-500">{word}</div>
          <div className="mt-6 min-h-[90px] rounded-3xl border-4 border-candy-purple/20 bg-white p-4">
            <div className="flex flex-wrap items-center justify-center gap-1">
              {value.split("").map((ch, i) => (
                <span
                  key={i}
                  className="animate-pop text-6xl font-extrabold"
                  style={{ color: COLORS[i % COLORS.length] }}
                >
                  {ch}
                </span>
              ))}
              {value.length === 0 && (
                <span className="text-purple-400">type here…</span>
              )}
            </div>
          </div>
          <input
            ref={inputRef}
            value={value}
            onChange={handleChange}
            autoFocus
            className="input-kid mt-4"
            placeholder="type the word"
            aria-label="Type the word"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            inputMode="text"
            enterKeyHint="done"
            spellCheck={false}
          />
          <div className="mt-4 flex justify-center gap-2">
            <BigButton
              color="white"
              onClick={() => {
                setValue("");
                inputRef.current?.focus();
              }}
            >
              Clear
            </BigButton>
            <BigButton color="purple" onClick={() => setIdx((i) => i + 1)}>
              Next ➡️
            </BigButton>
          </div>
        </div>
      </main>
    </>
  );
}
