import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../store/useStore";
import BigButton from "./common/BigButton";
import TopBar from "./common/TopBar";
import Confetti from "./common/Confetti";
import DecodePlayer from "./common/DecodePlayer";
import { playOops, playSuccess, playWoohoo, speak } from "../utils/speech";
import { gradeAttempt, type LetterFeedback } from "../utils/grading";

export default function PracticeMode() {
  const setView = useStore((s) => s.setView);
  const activeList = useStore((s) =>
    s.lists.find((l) => l.id === s.activeListId) ?? s.lists[0]
  );
  const recordAttempt = useStore((s) => s.recordAttempt);
  const startSession = useStore((s) => s.startSession);
  const endSession = useStore((s) => s.endSession);
  const awardBadge = useStore((s) => s.awardBadge);

  const words = useMemo(() => activeList?.words ?? [], [activeList]);
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<LetterFeedback[] | null>(null);
  const [state, setState] = useState<
    "typing" | "correct" | "wrong" | "show-answer" | "done"
  >("typing");
  const [showConfetti, setShowConfetti] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pointsEarnedTotal, setPointsEarnedTotal] = useState(0);
  const [wordsCorrect, setWordsCorrect] = useState(0);
  const [showingAnswerFor, setShowingAnswerFor] = useState<string | null>(null);
  const [showDecoder, setShowDecoder] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const sessionIdRef = useRef<string | null>(null);
  const startRef = useRef<number>(Date.now());

  const word = words[index] ?? "";

  // Start session once
  useEffect(() => {
    sessionIdRef.current = startSession("practice");
    return () => {
      if (sessionIdRef.current) {
        endSession(sessionIdRef.current, {
          pointsEarned: pointsEarnedTotal,
          wordsAttempted: index,
          wordsCorrect: wordsCorrect,
        });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-speak new word
  useEffect(() => {
    if (state === "typing" && word) {
      startRef.current = Date.now();
      setAttempts(0);
      setValue("");
      setFeedback(null);
      setMessage(null);
      setShowDecoder(false); // reset decoder when word changes
      const t = setTimeout(() => {
        speak(word);
        setTimeout(() => inputRef.current?.focus(), 300);
      }, 250);
      return () => clearTimeout(t);
    }
  }, [word, state]);

  if (!activeList || words.length === 0) {
    return (
      <>
        <TopBar title="Practice" onBack={() => setView("home")} />
        <main className="mx-auto max-w-3xl px-4 pb-12">
          <div className="card-kid mt-6 text-center">
            <div className="text-6xl">📋</div>
            <h2 className="mt-2 text-2xl font-bold text-purple-800">
              No words yet!
            </h2>
            <p className="mt-2 text-purple-600">
              Ask a grown-up to add this week's spelling list — they can snap
              a photo of your worksheet in Parent Mode.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <BigButton color="purple" onClick={() => setView("home")}>
                🏠 Back home
              </BigButton>
              <BigButton color="pink" onClick={() => setView("parent-login")}>
                👪 Parent Mode
              </BigButton>
            </div>
          </div>
        </main>
      </>
    );
  }

  const submit = () => {
    if (!value.trim()) return;
    const attemptNum = attempts + 1;
    const { correct, letters } = gradeAttempt(word, value);
    setFeedback(letters);
    setAttempts(attemptNum);

    if (correct) {
      const timeSpent = Date.now() - startRef.current;
      const pts = recordAttempt({
        word,
        attempts: attemptNum,
        correct: true,
        timeSpentMs: timeSpent,
      });
      setPointsEarnedTotal((p) => p + pts);
      setWordsCorrect((c) => c + 1);
      setState("correct");
      setShowConfetti(true);
      setMessage(`Great job! +${pts} points`);
      playSuccess();
      speak("Great job!");
      setTimeout(() => setShowConfetti(false), 2000);
      setTimeout(() => nextWord(), 1800);
    } else {
      playOops();
      if (attemptNum >= 2) {
        // show the answer briefly
        setState("show-answer");
        setShowingAnswerFor(word);
        setMessage("Here's the word. Look carefully…");
        speak(`The word is ${word}. Let's spell it. ${word.split("").join(", ")}.`);
        setTimeout(() => {
          setShowingAnswerFor(null);
          setValue("");
          setFeedback(null);
          setState("typing");
          setMessage("Now you try from memory!");
          setTimeout(() => inputRef.current?.focus(), 200);
        }, 3500);
      } else {
        setState("wrong");
        setMessage("Oops — let's try again!");
        speak("Let's try that again!");
        setTimeout(() => {
          setState("typing");
          setValue("");
          inputRef.current?.focus();
        }, 1200);
      }
    }
  };

  const nextWord = () => {
    if (index + 1 >= words.length) {
      // Done!
      const allPerfect = wordsCorrect + 1 === words.length; // just got last one
      if (allPerfect) {
        awardBadge({
          id: "perfect-list",
          name: "Perfect List!",
          emoji: "🏆",
          description: "Completed every word in a list!",
        });
      }
      awardBadge({
        id: "list-complete",
        name: "List Finisher",
        emoji: "🎖️",
        description: "Finished a spelling list",
      });
      playWoohoo();
      setState("done");
    } else {
      setIndex((i) => i + 1);
      setState("typing");
    }
  };

  if (state === "done") {
    return (
      <>
        <TopBar title="Practice" onBack={() => setView("home")} />
        <Confetti show={true} count={100} />
        <main className="mx-auto max-w-3xl px-4 pb-12">
          <div className="card-kid mt-6 text-center">
            <div className="animate-pop text-7xl">🏆</div>
            <h2 className="mt-3 text-4xl font-extrabold text-candy-purple">
              You did it!
            </h2>
            <p className="mt-2 text-xl text-purple-700">
              You finished the whole list!
            </p>
            <p className="mt-4 text-lg text-purple-600">
              Points earned: <span className="font-bold">+{pointsEarnedTotal}</span>
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <BigButton color="purple" onClick={() => setView("home")}>
                🏠 Home
              </BigButton>
              <BigButton
                color="pink"
                onClick={() => {
                  setIndex(0);
                  setWordsCorrect(0);
                  setPointsEarnedTotal(0);
                  setState("typing");
                }}
              >
                🔁 Again
              </BigButton>
            </div>
          </div>
        </main>
      </>
    );
  }

  const progress = Math.round((index / words.length) * 100);

  return (
    <>
      <TopBar title="Practice" onBack={() => setView("home")} />
      <Confetti show={showConfetti} />
      <main className="mx-auto max-w-3xl px-3 pb-10 sm:px-4 sm:pb-12">
        <div className="mt-3 rounded-full bg-white/60 p-1 shadow-kid sm:mt-4">
          <div
            className="h-3 rounded-full bg-candy-green transition-all"
            style={{ width: `${progress}%` }}
            aria-label={`Progress: ${progress}%`}
          />
        </div>
        <p className="mt-1 text-center text-sm text-purple-600">
          Word {index + 1} of {words.length}
        </p>

        <div className="card-kid mt-3 sm:mt-4">
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            <BigButton
              color="blue"
              icon="🔊"
              onClick={() => speak(word)}
              disabled={state !== "typing"}
            >
              Hear it
            </BigButton>
            <BigButton
              color="orange"
              icon="🔤"
              onClick={() => setShowDecoder((v) => !v)}
              disabled={state !== "typing"}
              aria-pressed={showDecoder}
            >
              {showDecoder ? "Hide sounds" : "Sound it out"}
            </BigButton>
          </div>

          {showDecoder && state === "typing" && (
            <div className="mt-4">
              <DecodePlayer word={word} autoPlay />
            </div>
          )}

          {showingAnswerFor ? (
            <div className="mt-4 text-center sm:mt-6">
              <div className="text-lg text-purple-700 sm:text-xl">The word is:</div>
              <div className="mt-2 animate-pop text-5xl font-extrabold tracking-widest text-candy-purple xs:text-6xl sm:text-7xl">
                {showingAnswerFor}
              </div>
            </div>
          ) : (
            <>
              <div className="mt-4 text-center text-base text-purple-600 sm:mt-6 sm:text-lg">
                Type the word:
              </div>
              <div className="mt-2">
                <input
                  ref={inputRef}
                  className={`input-kid ${state === "wrong" ? "animate-shake border-candy-red" : ""}`}
                  placeholder="?"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="off"
                  inputMode="text"
                  enterKeyHint="go"
                  spellCheck={false}
                  aria-label="Type the spelling word"
                  disabled={state !== "typing"}
                />
              </div>
              {feedback && state !== "correct" && (
                <div className="mt-3 flex justify-center gap-1">
                  {feedback.map((l, i) => (
                    <span
                      key={i}
                      className={`inline-block rounded-xl border-2 px-3 py-1 text-2xl font-bold ${
                        l.status === "correct"
                          ? "border-candy-green bg-green-50 text-candy-green"
                          : l.status === "missing"
                            ? "border-candy-orange bg-orange-50 text-candy-orange"
                            : "border-candy-red bg-red-50 text-candy-red line-through"
                      }`}
                    >
                      {l.char}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-4 flex justify-center">
                <BigButton
                  color="green"
                  size="lg"
                  icon="✅"
                  onClick={submit}
                  disabled={state !== "typing" || !value.trim()}
                >
                  Check
                </BigButton>
              </div>
            </>
          )}
        </div>

        {message && (
          <div
            className={`mt-4 rounded-3xl p-4 text-center text-2xl font-bold shadow-kid ${
              state === "correct"
                ? "bg-candy-green text-white animate-pop"
                : state === "wrong"
                  ? "bg-candy-orange text-white"
                  : "bg-candy-yellow text-purple-900"
            }`}
            role="status"
            aria-live="polite"
          >
            {message}
          </div>
        )}
      </main>
    </>
  );
}
