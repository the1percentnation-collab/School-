import { useEffect, useRef, useState } from "react";
import { phonemize, sayChunk, speak } from "../../utils/speech";

interface Props {
  word: string;
  /** Auto-play the decoding sequence when the word changes */
  autoPlay?: boolean;
  /** Called when the full decoding sequence finishes */
  onDone?: () => void;
}

type Phase = "idle" | "sounds" | "cumulative" | "full" | "done";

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
 * Plays a word in three teaching phases, using PHONETIC PRONUNCIATION
 * (the sound of a letter, not its name) at normal speed:
 *
 *   1. SOUNDS — each phoneme spoken as its sound, not its name:
 *        "cat" → "cuh" "aah" "tuh"
 *        "fish" → "fff" "ih" "shh"
 *        "night" → "nnn" "eye" "tuh"
 *      The active tile lights up in its rainbow color with an ⬆
 *      pointer underneath.
 *
 *   2. CUMULATIVE BLEND — progressively adds one phoneme at a time:
 *        "cuh" → "ca" → "cat"
 *        "fff" → "fi" → "fish"
 *      The first partial uses the phonetic sound (so "c" isn't read
 *      as "see"); longer partials are spelled as the actual prefix
 *      so the TTS engine smoothly blends them. All tiles up to that
 *      step light up at once, modeling how blends glue together.
 *
 *   3. FULL — the whole word at natural speed, all tiles glowing.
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
    // PHASE 1 — SOUNDS: each phoneme phonetically, not its name.
    //   "c" → "cuh", "a" → "aah", "t" → "tuh"
    //   "sh" → "shh", "ee" → "eee", "igh" → "eye"
    // Normal speaking speed — we're not artificially slowing this.
    // ---------------------------------------------------------
    setPhase("sounds");
    for (let i = 0; i < chunks.length; i++) {
      if (abortRef.current) return cleanup();
      setActive(new Set([i]));
      await speak(sayChunk(chunks[i]), { rate: 0.9, pitch: 1.12 });
      if (abortRef.current) return cleanup();
      await wait(280);
    }
    if (abortRef.current) return cleanup();

    await wait(350);

    // ---------------------------------------------------------
    // PHASE 2 — CUMULATIVE BLEND
    // Step 1:  "cuh"         (phonetic — TTS would say "see" otherwise)
    // Step 2+: "ca", "cat"   (spelled prefix — TTS blends them naturally)
    // ---------------------------------------------------------
    setPhase("cumulative");
    let built = "";
    for (let i = 0; i < chunks.length; i++) {
      if (abortRef.current) return cleanup();
      built += chunks[i];
      setActive(new Set(Array.from({ length: i + 1 }, (_, n) => n)));
      // For the very first chunk we use the phonetic sound so TTS doesn't
      // read a single letter by its name ("see" for "c", "aye" for "a").
      // Once there are 2+ characters, TTS can blend them normally.
      const text = i === 0 ? sayChunk(chunks[0]) : built;
      await speak(text, { rate: 0.92, pitch: 1.1 });
      if (abortRef.current) return cleanup();
      await wait(200);
    }
    if (abortRef.current) return cleanup();

    await wait(300);

    // ---------------------------------------------------------
    // PHASE 3 — FULL WORD at natural speed
    // ---------------------------------------------------------
    setPhase("full");
    setActive(new Set(chunks.map((_, n) => n)));
    await speak(word, { rate: 0.95, pitch: 1.1 });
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
    idle: "Tap play to sound it out!",
    sounds: "🔤 Sound each letter!",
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

      {/* Chunk tiles — each one is tappable to preview its sound alone */}
      <div className="mt-3 flex flex-wrap items-end justify-center gap-2 sm:gap-3">
        {chunks.map((chunk, i) => {
          const isActive = active.has(i);
          const isSoloActive = phase === "sounds" && active.size === 1 && isActive;
          const grad = CHUNK_GRADIENTS[i % CHUNK_GRADIENTS.length];
          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                // Stop any running sequence and just play this one sound.
                abortRef.current = true;
                if (typeof window !== "undefined" && "speechSynthesis" in window) {
                  window.speechSynthesis.cancel();
                }
                setActive(new Set([i]));
                setPlaying(false);
                setPhase("idle");
                speak(sayChunk(chunk), { rate: 0.9, pitch: 1.12 });
              }}
              aria-label={`Hear the sound ${chunk}`}
              aria-current={isActive ? "true" : undefined}
              className={`relative rounded-2xl border-2 px-4 py-3 text-4xl font-extrabold transition-all duration-300 sm:px-5 sm:py-4 sm:text-5xl ${
                isActive
                  ? `scale-110 border-white bg-gradient-to-br ${grad} text-white shadow-kid-lg`
                  : "border-purple-200 bg-white/80 text-purple-400 hover:border-candy-purple hover:text-purple-700"
              }`}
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
            </button>
          );
        })}
      </div>

      <div className="mt-1 text-center text-[11px] font-semibold text-purple-400">
        Tap any tile to hear just that sound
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
