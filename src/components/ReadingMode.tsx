import { useMemo, useState } from "react";
import { useStore } from "../store/useStore";
import BigButton from "./common/BigButton";
import TopBar from "./common/TopBar";
import DecodePlayer from "./common/DecodePlayer";
import { speak } from "../utils/speech";
import { emojiForWord, sentenceForWord } from "../utils/emoji";

export default function ReadingMode() {
  const setView = useStore((s) => s.setView);
  const activeList = useStore((s) =>
    s.lists.find((l) => l.id === s.activeListId) ?? s.lists[0]
  );
  const words = useMemo(() => activeList?.words ?? [], [activeList]);
  const [selected, setSelected] = useState<string | null>(null);
  const [showDecoder, setShowDecoder] = useState(false);

  if (!activeList || words.length === 0) {
    return (
      <>
        <TopBar title="Read" onBack={() => setView("home")} />
        <main className="mx-auto max-w-4xl px-4 pb-12">
          <div className="card-kid mt-6 text-center">
            <div className="text-6xl">📚</div>
            <p className="mt-2 text-xl text-purple-700">No words yet!</p>
            <div className="mt-4">
              <BigButton color="purple" onClick={() => setView("home")}>
                Back home
              </BigButton>
            </div>
          </div>
        </main>
      </>
    );
  }

  const handleCardClick = (word: string) => {
    setSelected(word);
    setShowDecoder(false);
    speak(word);
  };

  return (
    <>
      <TopBar title="Read the Words" onBack={() => setView("home")} />
      <main className="mx-auto max-w-5xl px-4 pb-12">
        <p className="mt-2 text-center text-lg text-purple-700">
          Tap a word to hear it!
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {words.map((w) => (
            <button
              key={w}
              onClick={() => handleCardClick(w)}
              aria-label={`Read the word ${w}`}
              className={`card-kid flex flex-col items-center justify-center gap-2 py-6 text-center transition-transform active:translate-y-1 ${
                selected === w ? "ring-4 ring-candy-yellow" : ""
              }`}
            >
              <div className="text-5xl">{emojiForWord(w)}</div>
              <div className="text-3xl font-extrabold text-candy-purple">
                {w}
              </div>
              <div className="text-sm text-purple-500">🔊 tap to hear</div>
            </button>
          ))}
        </div>

        {selected && (
          <div className="card-kid mt-6">
            <div className="flex flex-col items-center text-center">
              <div className="text-7xl">{emojiForWord(selected)}</div>
              <div className="mt-2 text-5xl font-extrabold text-candy-purple">
                {selected}
              </div>
              <p className="mt-3 max-w-xl text-xl text-purple-700">
                {sentenceForWord(selected)}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <BigButton color="blue" icon="🔊" onClick={() => speak(selected)}>
                  Say it
                </BigButton>
                <BigButton
                  color="orange"
                  icon="🔤"
                  onClick={() => setShowDecoder((v) => !v)}
                  aria-pressed={showDecoder}
                >
                  {showDecoder ? "Hide sounds" : "Sound it out"}
                </BigButton>
                <BigButton
                  color="green"
                  icon="📖"
                  onClick={() => speak(sentenceForWord(selected))}
                >
                  Use in sentence
                </BigButton>
              </div>

              {showDecoder && (
                <div className="mt-4 w-full max-w-xl">
                  <DecodePlayer word={selected} autoPlay />
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
