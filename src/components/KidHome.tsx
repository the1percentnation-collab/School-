import type { AppData } from '../types';
import { getActiveList } from '../lib/storage';

type View = 'home' | 'spell' | 'listen' | 'sound' | 'games' | 'parent';

interface Props {
  data: AppData;
  onPick: (v: View) => void;
}

export default function KidHome({ data, onPick }: Props) {
  const list = getActiveList(data);
  const words = list?.words ?? [];

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-purple-700">
            Hi, {data.profile.name}! <span className="inline-block animate-wiggle">🌟</span>
          </h1>
          <p className="text-lg text-purple-500 mt-1">Let's practice spelling today!</p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="kid-card flex items-center gap-2 px-4 py-3 bg-yellow-100 border-yellow-300">
            <span className="text-3xl">⭐</span>
            <span className="text-3xl font-bold text-yellow-700">{data.profile.points}</span>
          </div>
          <button
            className="text-xs bg-white/70 hover:bg-white px-3 py-1 rounded-full text-gray-600 border border-gray-200"
            onClick={() => onPick('parent')}
          >
            👩 Parent
          </button>
        </div>
      </div>

      {/* This week's list */}
      <div className="kid-card mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-2xl font-bold text-sky-700">📘 This Week's Words</h2>
          <span className="text-sm text-gray-500">{list?.label ?? 'No list yet'}</span>
        </div>
        {words.length === 0 ? (
          <p className="text-gray-500 text-center py-6">
            No words yet. Ask a grown-up to add them from the Parent page!
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {words.map((w) => (
              <div
                key={w.id}
                className="px-5 py-3 bg-gradient-to-b from-sky-100 to-sky-200 rounded-2xl border-2 border-sky-300 text-2xl font-bold text-sky-800 shadow"
              >
                {w.text}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mode picker */}
      <h2 className="text-2xl font-bold text-purple-700 mb-3">Pick a way to practice:</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          className="kid-btn-green text-left p-6"
          onClick={() => onPick('spell')}
          disabled={words.length === 0}
        >
          <div className="text-4xl mb-2">✏️</div>
          <div className="text-2xl">Spell It!</div>
          <div className="text-base font-normal opacity-80">Listen and type the word</div>
        </button>
        <button
          className="kid-btn-blue text-left p-6"
          onClick={() => onPick('listen')}
          disabled={words.length === 0}
        >
          <div className="text-4xl mb-2">👂</div>
          <div className="text-2xl">Listen & Read</div>
          <div className="text-base font-normal opacity-80">Tap a word to hear it</div>
        </button>
        <button
          className="kid-btn-pink text-left p-6"
          onClick={() => onPick('sound')}
          disabled={words.length === 0}
        >
          <div className="text-4xl mb-2">🔤</div>
          <div className="text-2xl">Sound It Out</div>
          <div className="text-base font-normal opacity-80">Phonics practice</div>
        </button>
        <button
          className="kid-btn-purple text-left p-6"
          onClick={() => onPick('games')}
          disabled={words.length === 0}
        >
          <div className="text-4xl mb-2">🎮</div>
          <div className="text-2xl">Word Games</div>
          <div className="text-base font-normal opacity-80">Scrambled, missing letters & more</div>
        </button>
      </div>
    </div>
  );
}
