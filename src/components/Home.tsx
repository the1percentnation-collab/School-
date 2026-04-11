import { useEffect, useMemo } from "react";
import { useStore } from "../store/useStore";
import BigButton from "./common/BigButton";
import TopBar from "./common/TopBar";
import ProgressRing from "./common/ProgressRing";
import { speak } from "../utils/speech";

const DAILY_GOAL = 10;

export default function Home() {
  const setView = useStore((s) => s.setView);
  const lists = useStore((s) => s.lists);
  const activeListId = useStore((s) => s.activeListId);
  const activeList = lists.find((l) => l.id === activeListId) ?? lists[0];
  const points = useStore((s) => s.points);
  const lifetime = useStore((s) => s.lifetimePoints);
  const streak = useStore((s) => s.streakDays);
  const wordStats = useStore((s) => s.wordStats);
  const badges = useStore((s) => s.badges);

  useEffect(() => {
    // Warm up speech synthesis
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const sayHello = () => {
    speak("Hi! Welcome to Bree the Spelling Bee! Ready to practice?");
  };

  // Today's progress
  const { wordsToday, progressPct } = useMemo(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const startMs = todayStart.getTime();
    const count = Object.values(wordStats).filter(
      (w) => w.lastPracticedAt && w.lastPracticedAt >= startMs
    ).length;
    return {
      wordsToday: count,
      progressPct: Math.min(100, Math.round((count / DAILY_GOAL) * 100)),
    };
  }, [wordStats]);

  const todayMessage =
    wordsToday === 0
      ? "Let's start today!"
      : wordsToday >= DAILY_GOAL
        ? "You hit your goal! 🎉"
        : `${DAILY_GOAL - wordsToday} more to hit your goal!`;

  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-5xl px-3 pb-10 sm:px-4 sm:pb-12">
        {/* -------------------------------------------------
            HERO — glass card with decorative orbs
        ------------------------------------------------- */}
        <section className="card-kid rise-in relative mt-3 overflow-hidden text-center sm:mt-4">
          <div className="orb orb-pink"   style={{ top: -30, left: -30, width: 110, height: 110 }} />
          <div className="orb orb-blue"   style={{ bottom: -30, right: -30, width: 120, height: 120 }} />
          <div className="orb orb-yellow" style={{ top: 20, right: "35%", width: 70, height: 70 }} />

          <div className="relative">
            <div className="mx-auto mb-1 inline-block animate-bounce-slow text-5xl drop-shadow-sm sm:text-6xl">
              🐝
            </div>
            <h1 className="text-gradient text-3xl font-extrabold leading-tight tracking-tight xs:text-4xl sm:text-5xl">
              Hi! Welcome to Bree the Spelling Bee
            </h1>
            <button
              onClick={sayHello}
              className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/80 px-4 py-1.5 text-sm font-semibold text-purple-700 shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white sm:text-base"
            >
              🔊 Say hi
            </button>
            {activeList && (
              <p className="mt-3 text-base text-purple-700/80 sm:text-lg">
                Today's list:{" "}
                <span className="font-bold text-purple-900">
                  {activeList.label}
                </span>{" "}
                <span className="text-purple-500">
                  · {activeList.words.length} words
                </span>
              </p>
            )}
          </div>
        </section>

        {/* -------------------------------------------------
            MAIN ACTIONS — 2x2 gradient tiles with shine sweep
        ------------------------------------------------- */}
        <section className="rise-in mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4">
          <BigButton
            color="pink"
            size="lg"
            icon="✏️"
            onClick={() => setView("practice")}
            className="tile-action aspect-square max-h-40 !flex-col !gap-1"
          >
            Practice
          </BigButton>
          <BigButton
            color="blue"
            size="lg"
            icon="📖"
            onClick={() => setView("reading")}
            className="tile-action aspect-square max-h-40 !flex-col !gap-1"
          >
            Read
          </BigButton>
          <BigButton
            color="green"
            size="lg"
            icon="🎮"
            onClick={() => setView("games")}
            className="tile-action aspect-square max-h-40 !flex-col !gap-1"
          >
            Games
          </BigButton>
          <BigButton
            color="yellow"
            size="lg"
            icon="⭐"
            onClick={() => setView("rewards")}
            className="tile-action aspect-square max-h-40 !flex-col !gap-1"
          >
            My Points
          </BigButton>
        </section>

        {/* -------------------------------------------------
            TODAY'S PROGRESS — ring widget
        ------------------------------------------------- */}
        <section className="rise-in mt-4 sm:mt-6">
          <div className="stat-tile !cursor-default !p-4 sm:!p-5">
            <ProgressRing
              value={progressPct}
              size={96}
              stroke={10}
            >
              <div className="text-2xl font-extrabold text-candy-purple leading-none">
                {wordsToday}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-purple-400">
                of {DAILY_GOAL}
              </div>
            </ProgressRing>
            <div className="flex-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-purple-500">
                Today's Progress
              </div>
              <div className="mt-0.5 text-xl font-extrabold text-purple-900 sm:text-2xl">
                {todayMessage}
              </div>
              <div className="mt-1 text-sm text-purple-600">
                {wordsToday === 0
                  ? "Tap Practice to begin."
                  : `${wordsToday} ${wordsToday === 1 ? "word" : "words"} practiced today`}
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------
            STAT TILES — interactive, tappable, hover-lift
        ------------------------------------------------- */}
        <section className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setView("rewards")}
            className="stat-tile"
            aria-label={`${points} points — tap to view rewards`}
          >
            <div className="icon-chip icon-chip-yellow">⭐</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-purple-500">
                Stars
              </div>
              <div className="text-2xl font-extrabold leading-none text-candy-purple sm:text-3xl">
                {points}
              </div>
              <div className="mt-0.5 text-[11px] text-purple-500">
                {lifetime} lifetime
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setView("rewards")}
            className="stat-tile"
            aria-label={`${streak} day streak`}
          >
            <div className="icon-chip icon-chip-orange">🔥</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-purple-500">
                Streak
              </div>
              <div className="text-2xl font-extrabold leading-none text-candy-orange sm:text-3xl">
                {streak}
              </div>
              <div className="mt-0.5 text-[11px] text-purple-500">
                {streak === 0
                  ? "Start today!"
                  : streak === 1
                    ? "day — keep it up!"
                    : "days in a row"}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setView("practice")}
            className="stat-tile"
            aria-label={`${activeList?.words.length ?? 0} words in this week's list — tap to practice`}
          >
            <div className="icon-chip icon-chip-blue">📚</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-purple-500">
                This Week
              </div>
              <div className="text-2xl font-extrabold leading-none text-candy-blue sm:text-3xl">
                {activeList?.words.length ?? 0}
              </div>
              <div className="mt-0.5 text-[11px] text-purple-500">
                {badges.length > 0
                  ? `${badges.length} ${badges.length === 1 ? "badge" : "badges"} earned`
                  : "words to practice"}
              </div>
            </div>
          </button>
        </section>

        <div className="mt-5 text-center sm:mt-6">
          <button
            onClick={() => setView("parent-login")}
            className="rounded-full border border-white/60 bg-white/70 px-5 py-2 text-sm font-semibold text-purple-500 shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white"
          >
            👪 Parent Mode
          </button>
        </div>
      </main>
    </>
  );
}
