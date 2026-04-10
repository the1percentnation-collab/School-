import { useEffect, useState } from 'react';
import type { AppData } from '../types';
import { getActiveList } from '../lib/storage';
import { segmentWord, chunkColors } from '../lib/phonics';
import { speak, soundOut, stopSpeaking } from '../lib/speech';

interface Props {
  data: AppData;
  back: () => void;
}

export default function SoundItOutMode({ data, back }: Props) {
  const list = getActiveList(data);
  const words = list?.words ?? [];
  const [i, setI] = useState(0);

  useEffect(() => () => stopSpeaking(), []);

  if (words.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-2xl">No words yet.</p>
        <button className="kid-btn-blue mt-4" onClick={back}>
          ← Home
        </button>
      </div>
    );
  }

  const current = words[i];
  const parts = segmentWord(current.text);
  const colors = chunkColors(parts.length);

  const playPart = (p: string) => speak(p, data.speechRate - 0.1);
  const playAll = () => soundOut(current.text, data.speechRate);

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button className="text-lg text-purple-600 font-bold" onClick={back}>
          ← Home
        </button>
        <h1 className="text-3xl font-bold text-pink-700">🔤 Sound It Out</h1>
        <div className="text-lg text-gray-600">
          {i + 1} / {words.length}
        </div>
      </div>

      <div className="kid-card p-6 text-center">
        <p className="text-gray-600 mb-4">Tap each piece to hear its sound!</p>
        <div className="flex justify-center gap-2 flex-wrap mb-4">
          {parts.map((p, idx) => (
            <button
              key={idx}
              className={`${colors[idx]} px-5 py-4 rounded-2xl text-4xl font-bold border-4 border-white shadow active:scale-95`}
              onClick={() => playPart(p)}
            >
              {p}
            </button>
          ))}
        </div>

        <button className="kid-btn-pink w-full mt-4" onClick={playAll}>
          🔊 Blend It Together!
        </button>

        <div className="flex gap-3 mt-6">
          <button
            className="kid-btn-blue flex-1"
            onClick={() => setI((i + words.length - 1) % words.length)}
          >
            ← Back
          </button>
          <button
            className="kid-btn-green flex-1"
            onClick={() => setI((i + 1) % words.length)}
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}
