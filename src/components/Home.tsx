import { useEffect } from "react";
import { useStore } from "../store/useStore";
import BigButton from "./common/BigButton";
import TopBar from "./common/TopBar";
import { speak } from "../utils/speech";

export default function Home() {
  const setView = useStore((s) => s.setView);
  const lists = useStore((s) => s.lists);
  const activeListId = useStore((s) => s.activeListId);
  const activeList = lists.find((l) => l.id === activeListId) ?? lists[0];
  const points = useStore((s) => s.points);
  const streak = useStore((s) => s.streakDays);

  useEffect(() => {
    // Warm up speech synthesis
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const sayHello = () => {
    speak("Hi! Welcome to Bree the Spelling Bee! Ready to practice?");
  };

  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-5xl px-3 pb-10 sm:px-4 sm:pb-12">
        <section className="card-kid rise-in mt-3 text-center sm:mt-4">
          <div className="mx-auto mb-1 inline-block animate-bounce-slow text-5xl drop-shadow-sm sm:text-6xl">
            🌟
          </div>
          <h1 className="text-gradient text-3xl font-extrabold leading-tight tracking-tight xs:text-4xl sm:text-5xl">
            Hi! Welcome to Bree the Spelling Bee
          </h1>
          <button
            onClick={sayHello}
            className="mt-2 inline-flex items-center gap-1 rounded-full bg-purple-100/70 px-4 py-1 text-sm font-semibold text-purple-700 shadow-sm transition hover:bg-purple-100 sm:text-base"
          >
            🔊 Say hi
          </button>
          {activeList && (
            <p className="mt-3 text-base text-purple-700/80 sm:text-lg">
              Today's list:{" "}
              <span className="font-bold text-purple-900">{activeList.label}</span>{" "}
              <span className="text-purple-500">
                · {activeList.words.length} words
              </span>
            </p>
          )}
        </section>

        <section className="rise-in mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4">
          <BigButton
            color="pink"
            size="lg"
            icon="✏️"
            onClick={() => setView("practice")}
            className="aspect-square max-h-40 !flex-col !gap-1"
          >
            Practice
          </BigButton>
          <BigButton
            color="blue"
            size="lg"
            icon="📖"
            onClick={() => setView("reading")}
            className="aspect-square max-h-40 !flex-col !gap-1"
          >
            Read
          </BigButton>
          <BigButton
            color="green"
            size="lg"
            icon="🎮"
            onClick={() => setView("games")}
            className="aspect-square max-h-40 !flex-col !gap-1"
          >
            Games
          </BigButton>
          <BigButton
            color="yellow"
            size="lg"
            icon="⭐"
            onClick={() => setView("rewards")}
            className="aspect-square max-h-40 !flex-col !gap-1"
          >
            My Points
          </BigButton>
        </section>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-3">
          <div className="card-kid !p-3 text-center sm:!p-6">
            <div className="text-3xl sm:text-4xl">⭐</div>
            <div className="mt-1 text-2xl font-extrabold text-candy-purple sm:text-3xl">
              {points}
            </div>
            <div className="text-xs text-purple-600 sm:text-base">points</div>
          </div>
          <div className="card-kid !p-3 text-center sm:!p-6">
            <div className="text-3xl sm:text-4xl">🔥</div>
            <div className="mt-1 text-2xl font-extrabold text-candy-orange sm:text-3xl">
              {streak}
            </div>
            <div className="text-xs text-purple-600 sm:text-base">streak</div>
          </div>
          <div className="card-kid !p-3 text-center sm:!p-6">
            <div className="text-3xl sm:text-4xl">📚</div>
            <div className="mt-1 text-2xl font-extrabold text-candy-blue sm:text-3xl">
              {activeList?.words.length ?? 0}
            </div>
            <div className="text-xs text-purple-600 sm:text-base">words</div>
          </div>
        </div>

        <div className="mt-4 text-center sm:mt-6">
          <button
            onClick={() => setView("parent-login")}
            className="rounded-full bg-white/70 px-5 py-2 text-sm font-semibold text-purple-500 shadow-kid"
          >
            👪 Parent Mode
          </button>
        </div>
      </main>
    </>
  );
}
