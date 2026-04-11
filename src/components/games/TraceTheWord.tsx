import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";
import Confetti from "../common/Confetti";
import { playSuccess, speak } from "../../utils/speech";

export default function TraceTheWord() {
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

  useEffect(() => {
    setValue("");
    if (word) speak(word);
  }, [word]);

  if (!words.length) {
    return (
      <>
        <TopBar title="Trace the Word" onBack={() => setView("games")} />
        <main className="mx-auto max-w-3xl px-4">
          <div className="card-kid mt-6 text-center">
            <p className="text-xl text-purple-700">No words yet!</p>
          </div>
        </main>
      </>
    );
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.toLowerCase().slice(0, word.length);
    setValue(v);
    if (v === word) {
      setConfetti(true);
      addPoints(5);
      playSuccess();
      speak("Awesome tracing!");
      setTimeout(() => {
        setConfetti(false);
        setIdx((i) => i + 1);
        inputRef.current?.focus();
      }, 1500);
    }
  };

  return (
    <>
      <TopBar title="Trace the Word" onBack={() => setView("games")} />
      <Confetti show={confetti} />
      <main className="mx-auto max-w-3xl px-4 pb-12">
        <div className="card-kid mt-4 text-center">
          <div className="text-lg text-purple-700">
            Type on top of the dotted letters!
          </div>
          <button
            onClick={() => speak(word)}
            className="mt-3 rounded-full bg-candy-blue px-5 py-2 text-white shadow-kid"
          >
            🔊 Hear the word
          </button>

          <div className="relative mt-6 select-none">
            <div
              className="flex flex-wrap items-center justify-center gap-2 text-7xl font-extrabold tracking-widest"
              style={{
                color: "transparent",
                WebkitTextStroke: "3px rgba(160,100,255,0.4)",
                letterSpacing: "0.3rem",
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(160,100,255,0.2) 0 4px, transparent 4px 8px)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
              }}
              aria-hidden
            >
              {word.split("").map((ch, i) => (
                <span
                  key={i}
                  style={{
                    color: value[i] === ch ? "#4ddf8a" : "transparent",
                    WebkitTextStroke:
                      value[i] === ch ? "0" : "3px rgba(160,100,255,0.4)",
                  }}
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          <input
            ref={inputRef}
            value={value}
            onChange={onChange}
            autoFocus
            className="input-kid mt-6"
            placeholder="trace here"
            aria-label="Trace the word"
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
