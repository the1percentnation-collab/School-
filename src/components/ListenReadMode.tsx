import { useEffect, useState } from 'react';
import type { AppData } from '../types';
import { getActiveList } from '../lib/storage';
import { speak, soundOut, stopSpeaking } from '../lib/speech';

interface Props {
  data: AppData;
  back: () => void;
}

export default function ListenReadMode({ data, back }: Props) {
  const list = getActiveList(data);
  const words = list?.words ?? [];
  const [active, setActive] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<number>(-1);

  useEffect(() => () => stopSpeaking(), []);

  const play = (word: string) => {
    setActive(word);
    setHighlight(-1);
    speak(word, data.speechRate);
  };

  const sound = async (word: string) => {
    setActive(word);
    // light up letters roughly in time with audio
    setHighlight(-1);
    await new Promise((r) => setTimeout(r, 900));
    for (let i = 0; i < word.length; i++) {
      setHighlight(i);
      await new Promise((r) => setTimeout(r, 550));
    }
    setHighlight(-1);
    soundOut(word, data.speechRate - 0.1);
  };

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button className="text-lg text-purple-600 font-bold" onClick={back}>
          ← Home
        </button>
        <h1 className="text-3xl font-bold text-sky-700">👂 Listen & Read</h1>
        <div className="w-16" />
      </div>

      <p className="text-center text-gray-600 mb-4">Tap a word to hear it!</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {words.map((w) => {
          const isActive = active === w.text;
          return (
            <div key={w.id} className="kid-card p-4">
              <button
                className="w-full text-5xl font-bold text-sky-800 py-3 rounded-2xl bg-gradient-to-b from-sky-50 to-sky-100 active:scale-95 transition"
                onClick={() => play(w.text)}
              >
                {isActive && highlight >= 0
                  ? w.text.split('').map((ch, i) => (
                      <span
                        key={i}
                        className={
                          i === highlight
                            ? 'inline-block text-rose-500 animate-pop'
                            : 'inline-block'
                        }
                      >
                        {ch}
                      </span>
                    ))
                  : w.text}
              </button>
              <div className="flex gap-2 mt-2">
                <button
                  className="flex-1 kid-btn bg-sky-200 border-sky-300 border-4 py-2 text-sky-800 text-lg"
                  onClick={() => play(w.text)}
                >
                  🔊 Say again
                </button>
                <button
                  className="flex-1 kid-btn bg-pink-200 border-pink-300 border-4 py-2 text-pink-800 text-lg"
                  onClick={() => sound(w.text)}
                >
                  🐢 Slow
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
