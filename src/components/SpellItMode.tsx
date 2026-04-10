import { useEffect, useMemo, useRef, useState } from 'react';
import type { AppData, Attempt, Session } from '../types';
import { getActiveList, uid } from '../lib/storage';
import { speak, soundOut, stopSpeaking } from '../lib/speech';
import Confetti from './Confetti';

interface Props {
  data: AppData;
  update: (patch: Partial<AppData> | ((d: AppData) => AppData)) => void;
  back: () => void;
}

type Stage = 'prompt' | 'correct' | 'wrong' | 'copy' | 'memory' | 'done';

interface QueueItem {
  wordId: string;
  text: string;
  misses: number;
}

export default function SpellItMode({ data, update, back }: Props) {
  const list = getActiveList(data);
  const words = list?.words ?? [];

  const initialQueue = useMemo<QueueItem[]>(
    () => words.map((w) => ({ wordId: w.id, text: w.text, misses: 0 })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [list?.id]
  );
  const [queue, setQueue] = useState<QueueItem[]>(initialQueue);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [stage, setStage] = useState<Stage>('prompt');
  const [correctCount, setCorrectCount] = useState(0);
  const [confettiTick, setConfettiTick] = useState(0);
  const startedAtRef = useRef<number>(Date.now());
  const sessionIdRef = useRef<string>(uid());
  const attemptStartRef = useRef<number>(Date.now());
  const inputRef = useRef<HTMLInputElement | null>(null);
  const correctCountRef = useRef<number>(0);

  const current = queue[index];
  const total = initialQueue.length;

  // Speak current word on mount / when index changes
  useEffect(() => {
    if (!current || stage === 'done') return;
    if (stage === 'prompt') {
      const t = setTimeout(() => speak(current.text, data.speechRate), 200);
      attemptStartRef.current = Date.now();
      inputRef.current?.focus();
      return () => clearTimeout(t);
    }
  }, [index, stage, current, data.speechRate]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  if (!current || words.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-2xl">No words to practice.</p>
        <button className="kid-btn-blue mt-4" onClick={back}>
          ← Home
        </button>
      </div>
    );
  }

  const submit = () => {
    if (!current || stage !== 'prompt') return;
    const typed = input.trim().toLowerCase();
    const target = current.text.toLowerCase();
    const durationMs = Date.now() - attemptStartRef.current;
    const correct = typed === target;

    const attempt: Attempt = {
      id: uid(),
      wordId: current.wordId,
      wordText: current.text,
      mode: 'spell',
      correct,
      typed,
      durationMs,
      timestamp: new Date().toISOString(),
    };

    update((d) => ({ ...d, attempts: [...d.attempts, attempt] }));

    if (correct) {
      const first = current.misses === 0;
      const points = first ? 10 : 5;
      update((d) => ({ ...d, profile: { ...d.profile, points: d.profile.points + points } }));
      correctCountRef.current += 1;
      setCorrectCount(correctCountRef.current);
      setConfettiTick((t) => t + 1);
      setStage('correct');
      speak('Great job!', data.speechRate);
      setTimeout(nextWord, 1400);
    } else {
      const updatedQueue = [...queue];
      updatedQueue[index] = { ...current, misses: current.misses + 1 };
      setQueue(updatedQueue);
      setStage('wrong');
      setTimeout(() => soundOut(current.text, data.speechRate), 400);
      // After 2 misses, move to copy-then-memory flow
      if (current.misses + 1 >= 2) {
        setTimeout(() => setStage('copy'), 1500);
      } else {
        setTimeout(() => {
          setStage('prompt');
          setInput('');
          attemptStartRef.current = Date.now();
          inputRef.current?.focus();
        }, 1800);
      }
    }
  };

  const submitCopy = () => {
    const typed = input.trim().toLowerCase();
    if (typed === current.text.toLowerCase()) {
      setInput('');
      setStage('memory');
      speak('Now try from memory!', data.speechRate);
      setTimeout(() => {
        inputRef.current?.focus();
        attemptStartRef.current = Date.now();
      }, 800);
    } else {
      // wiggle the input but let her keep trying
      inputRef.current?.classList.add('animate-wiggle');
      setTimeout(() => inputRef.current?.classList.remove('animate-wiggle'), 500);
    }
  };

  const submitMemory = () => {
    const typed = input.trim().toLowerCase();
    const target = current.text.toLowerCase();
    const correct = typed === target;
    const attempt: Attempt = {
      id: uid(),
      wordId: current.wordId,
      wordText: current.text,
      mode: 'spell',
      correct,
      typed,
      durationMs: Date.now() - attemptStartRef.current,
      timestamp: new Date().toISOString(),
    };
    update((d) => ({ ...d, attempts: [...d.attempts, attempt] }));
    if (correct) {
      update((d) => ({ ...d, profile: { ...d.profile, points: d.profile.points + 5 } }));
      correctCountRef.current += 1;
      setCorrectCount(correctCountRef.current);
      setConfettiTick((t) => t + 1);
      setStage('correct');
      speak('You did it!', data.speechRate);
      setTimeout(nextWord, 1400);
    } else {
      setStage('copy');
      speak(current.text, data.speechRate);
    }
  };

  const nextWord = () => {
    setInput('');
    if (index + 1 >= queue.length) {
      finishSession();
    } else {
      setIndex(index + 1);
      setStage('prompt');
    }
  };

  const finishSession = () => {
    const session: Session = {
      id: sessionIdRef.current,
      startedAt: new Date(startedAtRef.current).toISOString(),
      endedAt: new Date().toISOString(),
      mode: 'spell',
      correctCount: correctCountRef.current,
      totalCount: total,
    };
    update((d) => ({ ...d, sessions: [...d.sessions, session] }));
    setStage('done');
  };

  // ---- render per stage ----

  if (stage === 'done') {
    return (
      <div className="p-6 max-w-xl mx-auto text-center">
        <h1 className="text-5xl font-bold text-emerald-600 mb-4">All Done! 🎉</h1>
        <div className="kid-card p-6 mb-4">
          <p className="text-3xl font-bold text-purple-700">
            {correctCount} / {total}
          </p>
          <p className="text-lg text-gray-600 mt-2">words spelled right!</p>
        </div>
        <button className="kid-btn-blue" onClick={back}>
          ← Back Home
        </button>
      </div>
    );
  }

  const renderFeedback = () => {
    if (stage !== 'wrong') return null;
    return (
      <div className="mt-4 p-3 rounded-2xl bg-rose-100 border-2 border-rose-300 animate-fadeIn">
        <p className="text-xl text-rose-700 font-bold">Oops, try again!</p>
        <div className="flex gap-1 mt-2 justify-center">
          {current.text.split('').map((ch, i) => {
            const got = input[i]?.toLowerCase();
            const ok = got === ch.toLowerCase();
            return (
              <span
                key={i}
                className={`inline-block w-9 h-11 rounded-lg flex items-center justify-center text-2xl font-bold ${
                  ok ? 'bg-green-300 text-green-900' : 'bg-rose-300 text-rose-900'
                }`}
              >
                {got ?? '_'}
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <Confetti trigger={confettiTick} />
      <div className="flex items-center justify-between mb-4">
        <button className="text-lg text-purple-600 font-bold" onClick={back}>
          ← Home
        </button>
        <div className="text-lg text-gray-600">
          Word {index + 1} / {total}
        </div>
        <div className="text-lg font-bold text-yellow-600">⭐ {data.profile.points}</div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-3 bg-white rounded-full mb-6 overflow-hidden shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-green-400 to-emerald-500 transition-all"
          style={{ width: `${((index) / total) * 100}%` }}
        />
      </div>

      <div className="kid-card p-6 text-center">
        <p className="text-gray-600 mb-2">
          {stage === 'copy'
            ? 'Look and copy the word:'
            : stage === 'memory'
            ? 'Now spell it from memory:'
            : 'Listen and spell the word:'}
        </p>

        {(stage === 'copy') && (
          <div className="text-6xl font-bold text-sky-700 my-4 animate-pop">{current.text}</div>
        )}

        <div className="flex gap-2 justify-center mb-4">
          <button
            className="kid-btn bg-sky-200 border-sky-300 border-4 px-4 py-2 text-lg text-sky-800"
            onClick={() => speak(current.text, data.speechRate)}
          >
            🔊 Say it
          </button>
          <button
            className="kid-btn bg-pink-200 border-pink-300 border-4 px-4 py-2 text-lg text-pink-800"
            onClick={() => soundOut(current.text, data.speechRate - 0.1)}
          >
            🐢 Sound it out
          </button>
        </div>

        <input
          ref={inputRef}
          className="w-full text-center text-5xl font-bold py-4 rounded-2xl border-4 border-purple-300 focus:border-purple-500 outline-none bg-yellow-50"
          value={input}
          autoFocus
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (stage === 'prompt') submit();
              else if (stage === 'copy') submitCopy();
              else if (stage === 'memory') submitMemory();
            }
          }}
        />

        <button
          className="kid-btn-green mt-4 w-full"
          onClick={() => {
            if (stage === 'prompt') submit();
            else if (stage === 'copy') submitCopy();
            else if (stage === 'memory') submitMemory();
          }}
        >
          ✅ Check
        </button>

        {renderFeedback()}

        {stage === 'correct' && (
          <div className="mt-4 p-3 rounded-2xl bg-green-100 border-2 border-green-300 animate-fadeIn">
            <p className="text-3xl text-green-700 font-bold">Great job! 🎉</p>
          </div>
        )}
      </div>
    </div>
  );
}
