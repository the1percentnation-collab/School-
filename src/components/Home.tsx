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
    speak("Hi! Ready to practice spelling?");
  };

  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-5xl px-4 pb-12">
        <section className="card-kid mt-4 text-center">
          <div className="mx-auto mb-2 inline-block animate-bounce-slow text-6xl">
            🌟
          </div>
          <h1 className="text-4xl font-extrabold text-candy-purple sm:text-5xl">
            Hi! Ready to practice?
          </h1>
          <button
            onClick={sayHello}
            className="mt-2 text-lg text-purple-500 underline underline-offset-4"
          >
            🔊 Say hi
          </button>
          {activeList && (
            <p className="mt-3 text-lg text-purple-700">
              Today's list:{" "}
              <span className="font-bold">{activeList.label}</span>{" "}
              <span className="text-purple-500">
                ({activeList.words.length} words)
              </span>
            </p>
          )}
        </section>

        <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-2">
          <BigButton
            color="pink"
            size="lg"
            icon="✏️"
            onClick={() => setView("practice")}
            className="h-36 flex-col"
          >
            Practice
          </BigButton>
          <BigButton
            color="blue"
            size="lg"
            icon="📖"
            onClick={() => setView("reading")}
            className="h-36 flex-col"
          >
            Read
          </BigButton>
          <BigButton
            color="green"
            size="lg"
            icon="🎮"
            onClick={() => setView("games")}
            className="h-36 flex-col"
          >
            Games
          </BigButton>
          <BigButton
            color="yellow"
            size="lg"
            icon="⭐"
            onClick={() => setView("rewards")}
            className="h-36 flex-col"
          >
            My Points
          </BigButton>
        </section>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="card-kid text-center">
            <div className="text-4xl">⭐</div>
            <div className="mt-1 text-3xl font-extrabold text-candy-purple">
              {points}
            </div>
            <div className="text-purple-600">points</div>
          </div>
          <div className="card-kid text-center">
            <div className="text-4xl">🔥</div>
            <div className="mt-1 text-3xl font-extrabold text-candy-orange">
              {streak}
            </div>
            <div className="text-purple-600">day streak</div>
          </div>
          <div className="card-kid text-center">
            <div className="text-4xl">📚</div>
            <div className="mt-1 text-3xl font-extrabold text-candy-blue">
              {activeList?.words.length ?? 0}
            </div>
            <div className="text-purple-600">words this week</div>
          </div>
        </div>

        <div className="mt-6 text-center">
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
