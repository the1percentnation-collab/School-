import { useState } from "react";
import { useStore } from "../store/useStore";
import BigButton from "./common/BigButton";
import TopBar from "./common/TopBar";
import Confetti from "./common/Confetti";
import { playWoohoo, speak } from "../utils/speech";

export default function RewardsStore() {
  const setView = useStore((s) => s.setView);
  const points = useStore((s) => s.points);
  const lifetimePoints = useStore((s) => s.lifetimePoints);
  const streak = useStore((s) => s.streakDays);
  const rewards = useStore((s) => s.rewards);
  const redeemed = useStore((s) => s.redeemed);
  const badges = useStore((s) => s.badges);
  const redeemReward = useStore((s) => s.redeemReward);
  const [confetti, setConfetti] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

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
      setConfetti(true);
      playWoohoo();
      speak(`You got ${name}!`);
      setFlash(`You redeemed: ${name}! 🎉`);
      setTimeout(() => setConfetti(false), 2500);
      setTimeout(() => setFlash(null), 3000);
    } else {
      setFlash("Not enough points yet — keep practicing!");
      setTimeout(() => setFlash(null), 2500);
    }
  };

  return (
    <>
      <TopBar title="My Points" onBack={() => setView("home")} />
      <Confetti show={confetti} />
      <main className="mx-auto max-w-4xl px-4 pb-12">
        <section className="card-kid mt-4 text-center">
          <div className="text-6xl animate-bounce-slow">⭐</div>
          <div className="text-6xl font-extrabold text-candy-purple">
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
          <div className="mt-4 rounded-3xl bg-candy-yellow p-4 text-center text-xl font-bold text-purple-900 shadow-kid animate-pop">
            {flash}
          </div>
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
