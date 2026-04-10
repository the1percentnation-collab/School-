import { useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";

export default function ParentRewards() {
  const setView = useStore((s) => s.setView);
  const rewards = useStore((s) => s.rewards);
  const addReward = useStore((s) => s.addReward);
  const updateReward = useStore((s) => s.updateReward);
  const deleteReward = useStore((s) => s.deleteReward);

  const [name, setName] = useState("");
  const [cost, setCost] = useState<number>(50);
  const [emoji, setEmoji] = useState("🎁");

  const add = () => {
    if (!name.trim() || cost <= 0) return;
    addReward({ name: name.trim(), cost, emoji });
    setName("");
    setCost(50);
    setEmoji("🎁");
  };

  return (
    <>
      <TopBar title="Rewards" onBack={() => setView("parent")} showPoints={false} />
      <main className="mx-auto max-w-2xl px-4 pb-12">
        <div className="card-kid mt-4">
          <h2 className="text-2xl font-extrabold text-candy-purple">
            🎁 Configure Rewards
          </h2>
          <p className="mt-1 text-purple-700">
            Set what your child can earn with points.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto]">
            <input
              placeholder="Reward name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-2xl border-2 border-purple-200 px-3 py-2 text-lg"
            />
            <input
              type="number"
              min={1}
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
              className="w-28 rounded-2xl border-2 border-purple-200 px-3 py-2 text-lg"
              aria-label="cost"
            />
            <input
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              className="w-16 rounded-2xl border-2 border-purple-200 px-3 py-2 text-center text-2xl"
              aria-label="emoji"
              maxLength={4}
            />
          </div>
          <div className="mt-3">
            <BigButton color="green" onClick={add} disabled={!name.trim()}>
              ➕ Add reward
            </BigButton>
          </div>

          <div className="mt-6 space-y-2">
            {rewards.map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-3 rounded-2xl border-2 border-purple-100 bg-white p-3"
              >
                <span className="text-3xl">{r.emoji}</span>
                <input
                  value={r.name}
                  onChange={(e) => updateReward(r.id, { name: e.target.value })}
                  className="flex-1 rounded-xl border-2 border-purple-100 px-2 py-1"
                />
                <input
                  type="number"
                  value={r.cost}
                  onChange={(e) => updateReward(r.id, { cost: Number(e.target.value) })}
                  className="w-24 rounded-xl border-2 border-purple-100 px-2 py-1"
                />
                <button
                  onClick={() => {
                    if (confirm(`Delete "${r.name}"?`)) deleteReward(r.id);
                  }}
                  className="rounded-full bg-red-100 px-3 py-1 text-red-600"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
