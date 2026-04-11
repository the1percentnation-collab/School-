import { useEffect, useRef, useState } from "react";
import { phonemize, speak } from "../../utils/speech";

interface Props {
  word: string;
  /** Auto-play the decoding sequence when the word changes */
  autoPlay?: boolean;
  /** Called when the full decoding sequence finishes */
  onDone?: () => void;
}

type Phase = "idle" | "slow" | "cumulative" | "full" | "done";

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
 * Plays a word in three teaching phases:
 *
 *   1. SLOW — each phoneme spoken v e r y slowly, held for emphasis,
 *             with a long pause after. The active tile lights up
 *             in its rainbow color with an ⬆ pointer underneath.
 *   2. CUMULATIVE BLEND — progressively adds one phoneme at a time:
 *             "f" → "fr" → "fro" → "frog", with ALL tiles up to
 *             that point lit. This models how individual sounds
 *             glue together into a word — the core skill for
 *             reading consonant blends (bl, cr, st, fr, tr…).
 *   3. FULL — the whole word at a slightly slower-than-natural
 *             speed, all tiles glowing together.
 */
export default function DecodePlayer({ word, autoPlay = false, onDone }: Props) {
  const chunks = phonemize(word);
  const [active, setActive] = useState<Set<number>>(new Set());
  const [phase, setPhase] = useState<Phase>("idle");
  const [playing, setPlaying] = useState(false);
  const abortRef = useRef(false);

  const wait = (ms: number) =>
    new Promise<void>((resolve) => window.setTimeout(resolve, ms));

  const play = async () => {
    if (playing) return;
    setPlaying(true);
    abortRef.current = false;

    // ---------------------------------------------------------
    // PHASE 1 — SLOW: each sound alone, elongated, emphasized.
    // ---------------------------------------------------------
    setPhase("slow");
    for (let i = 0; i < chunks.length; i++) {
      if (abortRef.current) return cleanup();
      setActive(new Set([i]));
      // Rate 0.5 = very slow, gives kids time to hear the sound shape.
      // Pitch 1.15 = warm + slightly bright so it "pops" as emphasis.
      await speak(chunks[i], { rate: 0.5, pitch: 1.15 });
      if (abortRef.current) return cleanup();
      // Longer pause so she can internalize the sound before the next.
      await wait(500);
    }
    if (abortRef.current) return cleanup();

    await wait(450);

    // ---------------------------------------------------------
    // PHASE 2 — CUMULATIVE BLEND: f → fr → fro → frog
    // Each step speaks the growing prefix of the word and highlights
    // every tile that has been "added" so far. This is the phonics
    // trick for teaching blends: show that f + r = "fr", that
    // fr + o = "fro", and so on.
    // ---------------------------------------------------------
    setPhase("cumulative");
    let built = "";
    for (let i = 0; i < chunks.length; i++) {
      if (abortRef.current) return cleanup();
      built += chunks[i];
      setActive(new Set(Array.from({ length: i + 1 }, (_, n) => n)));
      // Each partial is spoken smoothly, but still slower than natural
      // so the blend is audible (rate 0.8).
      await speak(built, { rate: 0.8, pitch: 1.1 });
      if (abortRef.current) return cleanup();
      await wait(260);
    }
    if (abortRef.current) return cleanup();

    await wait(350);

    // ---------------------------------------------------------
    // PHASE 3 — FULL WORD at a slower-than-natural speed for clarity.
    // ---------------------------------------------------------
    setPhase("full");
    setActive(new Set(chunks.map((_, n) => n)));
    await speak(word, { rate: 0.9, pitch: 1.1 });
    if (abortRef.current) return cleanup();

    await wait(250);
    setPhase("done");
    setPlaying(false);
    onDone?.();
  };

  const cleanup = () => {
    setActive(new Set());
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
      const t = window.setTimeout(() => {
        abortRef.current = false;
        play();
      }, 180);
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
    slow: "🐢 Say each sound s l o w l y…",
    cumulative: "🌊 Now blend them together!",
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
          const isActive = active.has(i);
          const isSoloActive = phase === "slow" && active.size === 1 && isActive;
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
              {isSoloActive && (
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
