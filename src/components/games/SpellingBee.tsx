import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";
import Confetti from "../common/Confetti";
import { playOops, playSuccess, playWoohoo, speak } from "../../utils/speech";

const ROUND_SECONDS = 60;

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function SpellingBee() {
  const setView = useStore((s) => s.setView);
  const activeList = useStore((s) =>
    s.lists.find((l) => l.id === s.activeListId) ?? s.lists[0]
  );
  const addPoints = useStore((s) => s.addPoints);
  const awardBadge = useStore((s) => s.awardBadge);
  const baseWords = useMemo(() => activeList?.words ?? [], [activeList]);

  const [state, setState] = useState<"idle" | "playing" | "done">("idle");
  const [queue, setQueue] = useState<string[]>([]);
  const [value, setValue] = useState("");
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [correct, setCorrect] = useState(0);
  const [confetti, setConfetti] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  const current = queue[0] ?? "";

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const start = () => {
    if (!baseWords.length) return;
    setQueue(shuffle(baseWords));
    setCorrect(0);
    setTimeLeft(ROUND_SECONDS);
    setValue("");
    setState("playing");
    setTimeout(() => {
      speak(baseWords[0]);
      inputRef.current?.focus();
    }, 200);
    timerRef.current = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          finish();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const finish = () => {
    setState("done");
    playWoohoo();
    // give points - 2 per correct
    setTimeout(() => {
      addPoints(correct * 2);
      if (correct >= 10) {
        awardBadge({
          id: "bee-10",
          name: "Bee Champion",
          emoji: "🐝",
          description: "Spelled 10+ words in a Spelling Bee round",
        });
      }
    }, 0);
  };

  // Auto-speak next word when queue changes while playing
  useEffect(() => {
    if (state === "playing" && current) speak(current);
  }, [current, state]);

  const submit = () => {
    if (!value.trim() || state !== "playing") return;
    if (value.trim().toLowerCase() === current) {
      setCorrect((c) => c + 1);
      setConfetti(true);
      playSuccess();
      setTimeout(() => setConfetti(false), 600);
      setQueue((q) => {
        const next = q.slice(1);
        if (next.length === 0) return shuffle(baseWords);
        return next;
      });
      setValue("");
    } else {
      playOops();
      // Skip on fail — encouraging, not punishing
      setQueue((q) => {
        const next = q.slice(1);
        if (next.length === 0) return shuffle(baseWords);
        return next;
      });
      setValue("");
    }
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  if (!baseWords.length) {
    return (
      <>
        <TopBar title="Spelling Bee" onBack={() => setView("games")} />
        <main className="mx-auto max-w-3xl px-4">
          <div className="card-kid mt-6 text-center">
            <p className="text-xl text-purple-700">No words yet!</p>
          </div>
        </main>
      </>
    );
  }

  if (state === "idle") {
    return (
      <>
        <TopBar title="Spelling Bee" onBack={() => setView("games")} />
        <main className="mx-auto max-w-3xl px-4 pb-12">
          <div className="card-kid mt-4 text-center">
            <div className="text-7xl">🐝</div>
            <h2 className="mt-2 text-3xl font-extrabold text-candy-purple">
              Spelling Bee
            </h2>
            <p className="mt-2 text-lg text-purple-700">
              How many words can you spell in 60 seconds?
            </p>
            <div className="mt-4 flex justify-center">
              <BigButton color="yellow" size="lg" icon="▶️" onClick={start}>
                Start!
              </BigButton>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (state === "done") {
    return (
      <>
        <TopBar title="Spelling Bee" onBack={() => setView("games")} />
        <Confetti show count={80} />
        <main className="mx-auto max-w-3xl px-4 pb-12">
          <div className="card-kid mt-4 text-center">
            <div className="text-7xl animate-pop">🏆</div>
            <h2 className="mt-2 text-3xl font-extrabold text-candy-purple">
              Buzz-worthy!
            </h2>
            <p className="mt-2 text-xl text-purple-700">
              You spelled <span className="font-extrabold">{correct}</span> words!
            </p>
            <p className="text-lg text-purple-600">
              You earned <span className="font-bold">+{correct * 2}</span> points.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <BigButton color="pink" onClick={start}>
                🔁 Play again
              </BigButton>
              <BigButton color="white" onClick={() => setView("games")}>
                ← Games
              </BigButton>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar title="Spelling Bee" onBack={() => setView("games")} />
      <Confetti show={confetti} count={20} />
      <main className="mx-auto max-w-3xl px-4 pb-12">
        <div className="card-kid mt-4 text-center">
          <div className="flex items-center justify-around">
            <div>
              <div className="text-4xl">⏱️</div>
              <div className="text-3xl font-extrabold text-candy-red">
                {timeLeft}s
              </div>
            </div>
            <div>
              <div className="text-4xl">⭐</div>
              <div className="text-3xl font-extrabold text-candy-green">
                {correct}
              </div>
            </div>
          </div>
          <button
            onClick={() => speak(current)}
            className="mt-4 rounded-full bg-candy-blue px-6 py-3 text-xl text-white shadow-kid"
          >
            🔊 Hear again
          </button>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="input-kid mt-4"
            placeholder="spell it!"
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            inputMode="text"
            enterKeyHint="go"
            spellCheck={false}
            aria-label="Type the word"
          />
          <div className="mt-4 flex justify-center gap-2">
            <BigButton color="green" size="lg" icon="✅" onClick={submit}>
              Go!
            </BigButton>
            <BigButton color="white" onClick={() => {
              setQueue((q) => q.slice(1));
              setValue("");
              setTimeout(() => inputRef.current?.focus(), 50);
            }}>
              Skip
            </BigButton>
          </div>
        </div>
      </main>
    </>
  );
}
