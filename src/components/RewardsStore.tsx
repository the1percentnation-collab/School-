import { useMemo, useState } from "react";
import { useStore } from "../store/useStore";
import BigButton from "./common/BigButton";
import TopBar from "./common/TopBar";
import Confetti from "./common/Confetti";
import { playSuccess, playWoohoo, speak } from "../utils/speech";

export default function RewardsStore() {
  const setView = useStore((s) => s.setView);
  const points = useStore((s) => s.points);
  const lifetimePoints = useStore((s) => s.lifetimePoints);
  const streak = useStore((s) => s.streakDays);
  const rewards = useStore((s) => s.rewards);
  const redeemed = useStore((s) => s.redeemed);
  const badges = useStore((s) => s.badges);
  const redeemReward = useStore((s) => s.redeemReward);
  const testGrades = useStore((s) => s.testGrades);
  const addTestGrade = useStore((s) => s.addTestGrade);
  const lists = useStore((s) => s.lists);
  const activeListId = useStore((s) => s.activeListId);

  const activeList = useMemo(
    () => lists.find((l) => l.id === activeListId) ?? lists[0],
    [lists, activeListId]
  );

  const [confetti, setConfetti] = useState(false);
  const [confettiCount, setConfettiCount] = useState(60);
  const [flash, setFlash] = useState<string | null>(null);
  const [flashColor, setFlashColor] = useState<"yellow" | "green" | "gold">("yellow");
  const [selectedScore, setSelectedScore] = useState<number | null>(null);

  // progress bar toward the next affordable reward
  const nextReward = rewards
    .filter((r) => r.cost > points)
    .sort((a, b) => a.cost - b.cost)[0];
  const progressPct = nextReward
    ? Math.min(100, Math.round((points / nextReward.cost) * 100))
    : 100;

  const tryRedeem = (id: string, name: string) => {
    const ok = redeemReward(id);
    if (ok) {
      setConfettiCount(80);
      setConfetti(true);
      setFlashColor("green");
      playWoohoo();
      speak(`You got ${name}!`);
      setFlash(`You redeemed: ${name}! 🎉`);
      setTimeout(() => setConfetti(false), 2500);
      setTimeout(() => setFlash(null), 3000);
    } else {
      setFlashColor("yellow");
      setFlash("Not enough points yet — keep practicing!");
      setTimeout(() => setFlash(null), 2500);
    }
  };

  // Test score logic
  const total = activeList?.words.length ?? 6;
  const maxButtons = Math.min(total, 20); // safety cap
  const numbers = Array.from({ length: maxButtons + 1 }, (_, i) => i);

  const saveTestScore = () => {
    if (selectedScore === null || !activeList) return;
    const score = selectedScore;
    const bonus = addTestGrade(activeList.id, score, total);
    const pct = score / total;
    const isPerfect = pct >= 1;
    const isGreat = pct >= 0.9 && !isPerfect;

    if (isPerfect) {
      setConfettiCount(150);
      setConfetti(true);
      setFlashColor("gold");
      playWoohoo();
      speak(`Wow! A perfect score! You got every word right! You earned ${bonus} bonus stars!`);
      setFlash(`🏆 PERFECT SCORE! 100%! +${bonus} bonus stars! 🌟`);
      setTimeout(() => setConfetti(false), 4000);
      setTimeout(() => setFlash(null), 5500);
    } else if (isGreat) {
      setConfettiCount(80);
      setConfetti(true);
      setFlashColor("green");
      playWoohoo();
      speak(`Great job! You got ${score} out of ${total}. You earned ${bonus} bonus stars!`);
      setFlash(`🥇 Great test! ${score}/${total} · +${bonus} bonus stars!`);
      setTimeout(() => setConfetti(false), 3000);
      setTimeout(() => setFlash(null), 4500);
    } else {
      setConfettiCount(40);
      setConfetti(true);
      setFlashColor("yellow");
      playSuccess();
      speak(`You got ${score} out of ${total}. Nice work! You earned ${bonus} stars.`);
      setFlash(`👍 Nice! ${score}/${total} · +${bonus} stars`);
      setTimeout(() => setConfetti(false), 2000);
      setTimeout(() => setFlash(null), 4000);
    }
    setSelectedScore(null);
  };

  const latestGrade = testGrades[0];

  return (
    <>
      <TopBar title="My Points" onBack={() => setView("home")} />
      <Confetti show={confetti} count={confettiCount} />
      <main className="mx-auto max-w-4xl px-4 pb-12">
        <section className="card-kid mt-4 text-center rise-in">
          <div className="text-6xl animate-bounce-slow">⭐</div>
          <div className="text-gradient text-6xl font-extrabold">
            {points}
          </div>
          <div className="text-purple-700">points to spend</div>
          <div className="mt-3 text-sm text-purple-500">
            Lifetime: {lifetimePoints} ★ · Streak: {streak} days 🔥
          </div>
          {nextReward && (
            <div className="mt-4">
              <div className="text-sm text-purple-700">
                Next reward: <b>{nextReward.name}</b> ({nextReward.cost} pts)
              </div>
              <div className="mx-auto mt-1 max-w-md rounded-full bg-white/70 p-1 shadow-inner">
                <div
                  className="h-4 rounded-full bg-gradient-to-r from-candy-pink to-candy-purple transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </section>

        {flash && (
          <div
            className={`mt-4 rounded-3xl p-4 text-center text-xl font-extrabold shadow-soft-xl animate-pop ${
              flashColor === "gold"
                ? "bg-gradient-to-br from-yellow-300 via-amber-300 to-orange-400 text-purple-900"
                : flashColor === "green"
                  ? "bg-candy-green text-white"
                  : "bg-candy-yellow text-purple-900"
            }`}
          >
            {flash}
          </div>
        )}

        {/* ----------------------------------------------------------
            📝 Weekly Test Score — NEW kid-facing entry
        ---------------------------------------------------------- */}
        {activeList && activeList.words.length > 0 && (
          <section className="card-kid mt-6 rise-in">
            <h2 className="text-2xl font-extrabold text-candy-purple">
              📝 Weekly Test Score
            </h2>
            <p className="mt-1 text-purple-700">
              Did you take your spelling test? Tap how many you got right to get bonus stars!
            </p>
            <p className="mt-2 text-center text-lg text-purple-800">
              Out of <b>{total}</b> words
            </p>

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {numbers.map((n) => {
                const isSelected = selectedScore === n;
                const isPerfect = n === total;
                return (
                  <button
                    key={n}
                    onClick={() => setSelectedScore(n)}
                    aria-label={`${n} out of ${total}`}
                    aria-pressed={isSelected}
                    className={`btn-kid !min-h-[64px] !w-16 !px-0 !py-0 !text-3xl transition-transform ${
                      isSelected
                        ? isPerfect
                          ? "bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-500 ring-4 ring-yellow-200 scale-110"
                          : "bg-candy-green ring-4 ring-green-200 scale-110"
                        : isPerfect
                          ? "bg-candy-yellow !text-purple-900"
                          : "bg-candy-blue"
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>

            {selectedScore !== null && (
              <div className="mt-4 text-center">
                {selectedScore === total ? (
                  <div className="text-xl font-extrabold text-candy-purple">
                    🌟 100%! Amazing! 🌟
                  </div>
                ) : (
                  <div className="text-lg text-purple-700">
                    You got <b>{selectedScore}</b> out of <b>{total}</b>
                    <span className="ml-1 text-purple-500">
                      ({Math.round((selectedScore / total) * 100)}%)
                    </span>
                  </div>
                )}
                <div className="mt-2 flex justify-center gap-2">
                  <BigButton color="green" size="lg" onClick={saveTestScore}>
                    💾 Save my score!
                  </BigButton>
                  <BigButton
                    color="white"
                    onClick={() => setSelectedScore(null)}
                  >
                    Cancel
                  </BigButton>
                </div>
              </div>
            )}

            {latestGrade && latestGrade.listId === activeList.id && (
              <div className="mt-4 rounded-2xl bg-purple-50 px-3 py-2 text-center text-sm text-purple-700">
                Last score on this list:{" "}
                <b>
                  {latestGrade.score}/{latestGrade.total}
                </b>{" "}
                ({Math.round((latestGrade.score / latestGrade.total) * 100)}%) ·{" "}
                {new Date(latestGrade.enteredAt).toLocaleDateString()}
              </div>
            )}
          </section>
        )}

        <section className="mt-6">
          <h2 className="text-2xl font-extrabold text-candy-purple">
            🎁 Rewards Store
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {rewards.map((r) => {
              const canAfford = points >= r.cost;
              return (
                <div
                  key={r.id}
                  className={`card-kid flex items-center gap-3 ${
                    canAfford ? "" : "opacity-70"
                  }`}
                >
                  <div className="text-5xl">{r.emoji ?? "🎁"}</div>
                  <div className="flex-1">
                    <div className="text-lg font-bold text-purple-900">
                      {r.name}
                    </div>
                    <div className="text-sm text-purple-600">
                      {r.cost} ⭐ points
                    </div>
                  </div>
                  <button
                    disabled={!canAfford}
                    onClick={() => tryRedeem(r.id, r.name)}
                    className={`btn-kid ${
                      canAfford
                        ? "bg-candy-green"
                        : "bg-gray-300 text-gray-600"
                    }`}
                  >
                    {canAfford ? "Get it!" : "Keep going"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-extrabold text-candy-purple">
            🏅 My Badges
          </h2>
          {badges.length === 0 ? (
            <p className="mt-2 text-purple-600">
              No badges yet — practice to earn some!
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className="card-kid flex flex-col items-center text-center"
                >
                  <div className="text-5xl">{b.emoji}</div>
                  <div className="mt-1 text-lg font-bold text-candy-purple">
                    {b.name}
                  </div>
                  <div className="text-xs text-purple-600">
                    {b.description}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {redeemed.length > 0 && (
          <section className="mt-8">
            <h2 className="text-2xl font-extrabold text-candy-purple">
              📜 Redeemed
            </h2>
            <div className="mt-2 space-y-2">
              {redeemed.slice(0, 6).map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl bg-white/70 px-4 py-2 text-purple-800 shadow-kid"
                >
                  ✓ <b>{r.name}</b> — {r.cost} pts (
                  {new Date(r.redeemedAt).toLocaleDateString()})
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8 text-center">
          <BigButton color="white" onClick={() => setView("home")}>
            🏠 Home
          </BigButton>
        </div>
      </main>
    </>
  );
}
