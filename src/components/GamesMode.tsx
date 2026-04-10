import { useEffect, useState } from 'react';
import type { AppData, Attempt } from '../types';
import { getActiveList, uid } from '../lib/storage';
import { speak, stopSpeaking } from '../lib/speech';
import Confetti from './Confetti';

interface Props {
  data: AppData;
  update: (patch: Partial<AppData> | ((d: AppData) => AppData)) => void;
  back: () => void;
}

type Game = 'menu' | 'scramble' | 'missing' | 'match';

export default function GamesMode({ data, update, back }: Props) {
  const [game, setGame] = useState<Game>('menu');
  const list = getActiveList(data);
  const words = list?.words ?? [];

  useEffect(() => () => stopSpeaking(), []);

  if (game === 'menu') {
    return (
      <div className="p-4 md:p-8 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button className="text-lg text-purple-600 font-bold" onClick={back}>
            ← Home
          </button>
          <h1 className="text-3xl font-bold text-purple-700">🎮 Word Games</h1>
          <div className="w-16" />
        </div>
        <div className="grid gap-4">
          <button className="kid-btn-purple p-6 text-left" onClick={() => setGame('scramble')}>
            <div className="text-4xl mb-2">🔀</div>
            <div className="text-2xl">Scrambled Letters</div>
            <div className="text-base font-normal opacity-80">
              Tap letters in the right order
            </div>
          </button>
          <button className="kid-btn-pink p-6 text-left" onClick={() => setGame('missing')}>
            <div className="text-4xl mb-2">❓</div>
            <div className="text-2xl">Missing Letter</div>
            <div className="text-base font-normal opacity-80">Fill in the blanks</div>
          </button>
          <button className="kid-btn-blue p-6 text-left" onClick={() => setGame('match')}>
            <div className="text-4xl mb-2">🎧</div>
            <div className="text-2xl">Listen & Match</div>
            <div className="text-base font-normal opacity-80">
              Hear the word, pick the right one
            </div>
          </button>
        </div>
      </div>
    );
  }

  const awardPoints = (n: number) =>
    update((d) => ({ ...d, profile: { ...d.profile, points: d.profile.points + n } }));

  const logAttempt = (wordId: string, wordText: string, correct: boolean) => {
    const a: Attempt = {
      id: uid(),
      wordId,
      wordText,
      mode: 'games',
      correct,
      durationMs: 0,
      timestamp: new Date().toISOString(),
    };
    update((d) => ({ ...d, attempts: [...d.attempts, a] }));
  };

  const commonProps = {
    words,
    rate: data.speechRate,
    onWin: (id: string, text: string) => {
      awardPoints(2);
      logAttempt(id, text, true);
    },
    onLose: (id: string, text: string) => {
      logAttempt(id, text, false);
    },
    back: () => setGame('menu'),
  };

  if (game === 'scramble') return <ScrambledGame {...commonProps} />;
  if (game === 'missing') return <MissingLetterGame {...commonProps} />;
  if (game === 'match') return <MatchGame {...commonProps} />;
  return null;
}

// ---------- Scrambled Letters ----------

interface GameProps {
  words: { id: string; text: string }[];
  rate: number;
  onWin: (id: string, text: string) => void;
  onLose: (id: string, text: string) => void;
  back: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function ScrambledGame({ words, rate, onWin, back }: GameProps) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [tiles, setTiles] = useState<string[]>([]);
  const [confetti, setConfetti] = useState(0);

  const current = words[i];

  useEffect(() => {
    if (!current) return;
    let scrambled = shuffle(current.text.split(''));
    if (scrambled.join('') === current.text && current.text.length > 1) {
      scrambled = shuffle(scrambled);
    }
    setTiles(scrambled);
    setPicked([]);
    speak(current.text, rate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, current?.text]);

  if (!current) return <NoWords back={back} />;

  const pickedString = picked.map((idx) => tiles[idx]).join('');
  const done = pickedString.length === current.text.length;
  const correct = done && pickedString === current.text;

  const onPick = (idx: number) => {
    if (picked.includes(idx)) return;
    const next = [...picked, idx];
    setPicked(next);
    const nextStr = next.map((x) => tiles[x]).join('');
    if (nextStr.length === current.text.length) {
      if (nextStr === current.text) {
        setConfetti((c) => c + 1);
        onWin(current.id, current.text);
        speak('Perfect!', rate);
        setTimeout(() => setI((i + 1) % words.length), 1200);
      } else {
        setTimeout(() => setPicked([]), 900);
      }
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <Confetti trigger={confetti} />
      <div className="flex items-center justify-between mb-4">
        <button className="text-lg text-purple-600 font-bold" onClick={back}>
          ← Games
        </button>
        <h1 className="text-2xl font-bold text-purple-700">🔀 Scrambled</h1>
        <div className="text-lg text-gray-600">
          {i + 1} / {words.length}
        </div>
      </div>

      <div className="kid-card p-6 text-center">
        <button
          className="mb-4 bg-sky-200 border-4 border-sky-300 px-4 py-2 rounded-2xl text-sky-800 text-lg font-bold"
          onClick={() => speak(current.text, rate)}
        >
          🔊 Hear the word
        </button>

        {/* Answer slots */}
        <div className="flex justify-center gap-2 mb-4 min-h-[72px]">
          {current.text.split('').map((_, idx) => {
            const ch = picked[idx] != null ? tiles[picked[idx]] : '';
            return (
              <div
                key={idx}
                className={`w-14 h-16 rounded-2xl border-4 flex items-center justify-center text-4xl font-bold ${
                  correct ? 'bg-green-300 border-green-400 text-green-900' : 'bg-white border-purple-300 text-purple-700'
                }`}
              >
                {ch}
              </div>
            );
          })}
        </div>

        {/* Letter tiles */}
        <div className="flex justify-center gap-2 flex-wrap">
          {tiles.map((t, idx) => {
            const used = picked.includes(idx);
            return (
              <button
                key={idx}
                disabled={used}
                className={`w-14 h-16 rounded-2xl text-4xl font-bold border-4 transition ${
                  used
                    ? 'bg-gray-100 border-gray-200 text-gray-300'
                    : 'bg-yellow-200 border-yellow-300 text-yellow-900 active:scale-95'
                }`}
                onClick={() => onPick(idx)}
              >
                {t}
              </button>
            );
          })}
        </div>

        <button
          className="kid-btn bg-gray-200 border-gray-300 border-4 px-4 py-2 text-lg text-gray-700 mt-4"
          onClick={() => setPicked([])}
        >
          ↺ Clear
        </button>
      </div>
    </div>
  );
}

// ---------- Missing Letter ----------

function MissingLetterGame({ words, rate, onWin, onLose, back }: GameProps) {
  const [i, setI] = useState(0);
  const [hiddenIdx, setHiddenIdx] = useState(0);
  const [guess, setGuess] = useState('');
  const [status, setStatus] = useState<'playing' | 'right' | 'wrong'>('playing');
  const [confetti, setConfetti] = useState(0);

  const current = words[i];

  useEffect(() => {
    if (!current) return;
    setHiddenIdx(Math.floor(Math.random() * current.text.length));
    setGuess('');
    setStatus('playing');
    speak(current.text, rate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, current?.text]);

  if (!current) return <NoWords back={back} />;

  const displayed = current.text
    .split('')
    .map((c, idx) => (idx === hiddenIdx ? (guess || '_') : c));

  const check = () => {
    if (!guess) return;
    if (guess.toLowerCase() === current.text[hiddenIdx].toLowerCase()) {
      setStatus('right');
      setConfetti((c) => c + 1);
      onWin(current.id, current.text);
      speak(current.text, rate);
      setTimeout(() => setI((i + 1) % words.length), 1200);
    } else {
      setStatus('wrong');
      onLose(current.id, current.text);
      setTimeout(() => {
        setGuess('');
        setStatus('playing');
      }, 900);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <Confetti trigger={confetti} />
      <div className="flex items-center justify-between mb-4">
        <button className="text-lg text-purple-600 font-bold" onClick={back}>
          ← Games
        </button>
        <h1 className="text-2xl font-bold text-pink-700">❓ Missing Letter</h1>
        <div className="text-lg text-gray-600">
          {i + 1} / {words.length}
        </div>
      </div>

      <div className="kid-card p-6 text-center">
        <button
          className="mb-4 bg-sky-200 border-4 border-sky-300 px-4 py-2 rounded-2xl text-sky-800 text-lg font-bold"
          onClick={() => speak(current.text, rate)}
        >
          🔊 Hear the word
        </button>

        <div className="flex justify-center gap-1 mb-6">
          {displayed.map((ch, idx) => (
            <div
              key={idx}
              className={`w-12 h-14 rounded-xl flex items-center justify-center text-4xl font-bold ${
                idx === hiddenIdx
                  ? status === 'right'
                    ? 'bg-green-300 text-green-900'
                    : status === 'wrong'
                    ? 'bg-rose-300 text-rose-900 animate-wiggle'
                    : 'bg-yellow-200 text-yellow-900 border-4 border-dashed border-yellow-500'
                  : 'bg-sky-100 text-sky-800'
              }`}
            >
              {ch}
            </div>
          ))}
        </div>

        <input
          className="text-center text-5xl font-bold w-24 py-3 rounded-2xl border-4 border-purple-300 outline-none bg-yellow-50"
          maxLength={1}
          value={guess}
          autoFocus
          onChange={(e) => setGuess(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && check()}
        />

        <button className="kid-btn-green w-full mt-4" onClick={check}>
          ✅ Check
        </button>
      </div>
    </div>
  );
}

// ---------- Listen & Match ----------

function MatchGame({ words, rate, onWin, onLose, back }: GameProps) {
  const [i, setI] = useState(0);
  const [choices, setChoices] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(0);

  const current = words[i];

  useEffect(() => {
    if (!current) return;
    const pool = words.filter((w) => w.id !== current.id).map((w) => w.text);
    const distractors = shuffle(pool).slice(0, Math.min(3, pool.length));
    setChoices(shuffle([current.text, ...distractors]));
    setPicked(null);
    const t = setTimeout(() => speak(current.text, rate), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, current?.text]);

  if (!current) return <NoWords back={back} />;

  const pick = (w: string) => {
    setPicked(w);
    if (w === current.text) {
      setConfetti((c) => c + 1);
      onWin(current.id, current.text);
      speak('Yes!', rate);
      setTimeout(() => setI((i + 1) % words.length), 1200);
    } else {
      onLose(current.id, current.text);
      setTimeout(() => setPicked(null), 900);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <Confetti trigger={confetti} />
      <div className="flex items-center justify-between mb-4">
        <button className="text-lg text-purple-600 font-bold" onClick={back}>
          ← Games
        </button>
        <h1 className="text-2xl font-bold text-sky-700">🎧 Listen & Match</h1>
        <div className="text-lg text-gray-600">
          {i + 1} / {words.length}
        </div>
      </div>

      <div className="kid-card p-6 text-center">
        <button
          className="mb-4 kid-btn-blue px-6 py-4"
          onClick={() => speak(current.text, rate)}
        >
          🔊 Hear the word
        </button>

        <div className="grid grid-cols-2 gap-3 mt-4">
          {choices.map((c) => {
            const isPicked = picked === c;
            const isRight = isPicked && c === current.text;
            const isWrong = isPicked && c !== current.text;
            return (
              <button
                key={c}
                className={`py-4 text-3xl font-bold rounded-2xl border-4 shadow active:scale-95 transition ${
                  isRight
                    ? 'bg-green-300 border-green-400 text-green-900'
                    : isWrong
                    ? 'bg-rose-300 border-rose-400 text-rose-900 animate-wiggle'
                    : 'bg-white border-purple-200 text-purple-800'
                }`}
                onClick={() => pick(c)}
                disabled={picked !== null}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function NoWords({ back }: { back: () => void }) {
  return (
    <div className="p-8 text-center">
      <p className="text-2xl">No words yet.</p>
      <button className="kid-btn-blue mt-4" onClick={back}>
        ← Back
      </button>
    </div>
  );
}
