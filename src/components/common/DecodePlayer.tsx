import { useEffect, useRef, useState } from "react";
import { phonemize, speak } from "../../utils/speech";

interface Props {
  word: string;
  /** Auto-play the decoding sequence when the word changes */
  autoPlay?: boolean;
  /** Called when the full decoding sequence finishes */
  onDone?: () => void;
}

type Phase = "idle" | "slow" | "blend" | "full" | "done";

// Rainbow of chunk colors so each phoneme is visually distinct.
const CHUNK_GRADIENTS = [
  "from-red-400 to-red-500",
  "from-orange-400 to-orange-500",
  "from-yellow-400 to-amber-500",
  "from-green-400 to-emerald-500",
  "from-sky-400 to-blue-500",
  "from-indigo-400 to-purple-500",
  "from-pink-400 to-rose-500",
];

/**
 * Kid-friendly phonics decoder.
 * Plays a word in three phases so the child learns how sounds blend:
 *   1. SLOW — each phoneme spoken slowly, one at a time, visually highlighted
 *   2. BLEND — each phoneme spoken a little faster, back-to-back
 *   3. FULL  — the whole word said at natural speed
 */
export default function DecodePlayer({ word, autoPlay = false, onDone }: Props) {
  const chunks = phonemize(word);
  const [active, setActive] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [playing, setPlaying] = useState(false);
  const abortRef = useRef(false);

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      const id = window.setTimeout(() => resolve(), ms);
      // store so we can clear on unmount via abortRef
      return () => window.clearTimeout(id);
    });

  const play = async () => {
    if (playing) return;
    setPlaying(true);
    abortRef.current = false;

    // Phase 1: slow, sound-by-sound
    setPhase("slow");
    for (let i = 0; i < chunks.length; i++) {
      if (abortRef.current) break;
      setActive(i);
      await speak(chunks[i], { rate: 0.6, pitch: 1.15 });
      if (abortRef.current) break;
      await wait(220);
    }
    if (abortRef.current) return cleanup();

    await wait(400);

    // Phase 2: blended, faster, back-to-back
    setPhase("blend");
    for (let i = 0; i < chunks.length; i++) {
      if (abortRef.current) break;
      setActive(i);
      await speak(chunks[i], { rate: 1.1, pitch: 1.2 });
      if (abortRef.current) break;
      await wait(80);
    }
    if (abortRef.current) return cleanup();

    await wait(300);

    // Phase 3: full word at natural speed, all chunks glowing
    setPhase("full");
    setActive(-1);
    await speak(word, { rate: 0.95, pitch: 1.15 });
    if (abortRef.current) return cleanup();

    await wait(200);
    setPhase("done");
    setPlaying(false);
    onDone?.();
  };

  const cleanup = () => {
    setActive(null);
    setPlaying(false);
    setPhase("idle");
  };

  const stop = () => {
    abortRef.current = true;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    cleanup();
  };

  // Auto-play on word change
  useEffect(() => {
    abortRef.current = true;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    cleanup();
    if (autoPlay) {
      // Small delay so React commits the reset first
      const t = window.setTimeout(() => {
        abortRef.current = false;
        play();
      }, 150);
      return () => {
        window.clearTimeout(t);
        abortRef.current = true;
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      };
    }
    return () => {
      abortRef.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word]);

  const phaseLabel: Record<Phase, string> = {
    idle: "Tap play to hear each sound!",
    slow: "🐢 Say each sound slowly…",
    blend: "🌊 Now blend them together…",
    full: "✨ Say the whole word!",
    done: "🎉 Great decoding!",
  };

  return (
    <div
      className="rounded-3xl border-2 border-dashed border-candy-purple/40 bg-gradient-to-br from-purple-50/80 to-pink-50/60 p-4 shadow-inner"
      role="region"
      aria-label="Word decoder"
    >
      <div className="flex items-center justify-between">
        <div className="text-xs font-bold uppercase tracking-wider text-purple-500">
          🔤 Sound it out
        </div>
        <div className="text-[10px] font-semibold uppercase tracking-wider text-purple-400">
          {chunks.length} {chunks.length === 1 ? "sound" : "sounds"}
        </div>
      </div>

      {/* Chunk tiles */}
      <div className="mt-3 flex flex-wrap items-end justify-center gap-2 sm:gap-3">
        {chunks.map((chunk, i) => {
          const isActive = active === i || active === -1;
          const grad = CHUNK_GRADIENTS[i % CHUNK_GRADIENTS.length];
          return (
            <div
              key={i}
              className={`relative rounded-2xl border-2 px-4 py-3 text-4xl font-extrabold transition-all duration-300 sm:px-5 sm:py-4 sm:text-5xl ${
                isActive
                  ? `scale-110 border-white bg-gradient-to-br ${grad} text-white shadow-kid-lg`
                  : "border-purple-200 bg-white/80 text-purple-400"
              }`}
              aria-current={isActive ? "true" : undefined}
            >
              {chunk}
              {isActive && active !== -1 && (
                <span
                  aria-hidden
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xl"
                >
                  ⬆️
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 min-h-[24px] text-center text-sm font-semibold text-purple-700">
        {phaseLabel[phase]}
      </div>

      <div className="mt-2 flex justify-center gap-2">
        {!playing ? (
          <button
            type="button"
            onClick={play}
            className="btn-kid bg-candy-orange !px-5 !py-3 !text-base"
            aria-label={phase === "done" ? "Play again" : "Play decoding"}
          >
            {phase === "done" ? "🔁 Again" : "▶️ Play"}
          </button>
        ) : (
          <button
            type="button"
            onClick={stop}
            className="btn-kid bg-white !px-5 !py-3 !text-base !text-purple-700"
          >
            ⏹ Stop
          </button>
        )}
      </div>
    </div>
  );
}
