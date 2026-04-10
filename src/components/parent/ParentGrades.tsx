import { useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";

export default function ParentGrades() {
  const setView = useStore((s) => s.setView);
  const lists = useStore((s) => s.lists);
  const activeListId = useStore((s) => s.activeListId);
  const testGrades = useStore((s) => s.testGrades);
  const addTestGrade = useStore((s) => s.addTestGrade);

  const [listId, setListId] = useState(activeListId ?? lists[0]?.id ?? "");
  const [score, setScore] = useState<number>(0);
  const [total, setTotal] = useState<number>(lists.find((l) => l.id === listId)?.words.length ?? 10);
  const [flash, setFlash] = useState<string | null>(null);

  const submit = () => {
    if (!listId || total <= 0 || score < 0 || score > total) return;
    const bonus = addTestGrade(listId, score, total);
    setFlash(`Saved! Bonus: +${bonus} points 🎉`);
    setTimeout(() => setFlash(null), 3000);
    setScore(0);
  };

  return (
    <>
      <TopBar title="Test Grades" onBack={() => setView("parent")} showPoints={false} />
      <main className="mx-auto max-w-2xl px-4 pb-12">
        <div className="card-kid mt-4">
          <h2 className="text-2xl font-extrabold text-candy-purple">
            📝 Weekly Test Grade
          </h2>
          <p className="mt-1 text-purple-700">
            Enter the Friday test score. 90%+ earns bonus points.
          </p>

          <div className="mt-4 space-y-3">
            <label className="block">
              <div className="text-sm font-semibold text-purple-700">List</div>
              <select
                value={listId}
                onChange={(e) => {
                  setListId(e.target.value);
                  setTotal(lists.find((l) => l.id === e.target.value)?.words.length ?? 10);
                }}
                className="mt-1 w-full rounded-2xl border-2 border-purple-200 bg-white px-3 py-2 text-lg"
              >
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <div className="text-sm font-semibold text-purple-700">
                  Correct
                </div>
                <input
                  type="number"
                  min={0}
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  className="mt-1 w-full rounded-2xl border-2 border-purple-200 bg-white px-3 py-2 text-lg"
                />
              </label>
              <label className="block">
                <div className="text-sm font-semibold text-purple-700">Total</div>
                <input
                  type="number"
                  min={1}
                  value={total}
                  onChange={(e) => setTotal(Number(e.target.value))}
                  className="mt-1 w-full rounded-2xl border-2 border-purple-200 bg-white px-3 py-2 text-lg"
                />
              </label>
            </div>

            <div>
              <BigButton color="green" onClick={submit}>
                💾 Save grade
              </BigButton>
            </div>
            {flash && (
              <div className="rounded-2xl bg-green-50 p-3 font-bold text-green-800">
                {flash}
              </div>
            )}
          </div>
        </div>

        <div className="card-kid mt-4">
          <h3 className="text-xl font-bold text-candy-purple">📜 Recent Grades</h3>
          {testGrades.length === 0 ? (
            <p className="mt-1 text-purple-600">No grades entered yet.</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {testGrades.map((g) => {
                const l = lists.find((x) => x.id === g.listId);
                const pct = Math.round((g.score / g.total) * 100);
                return (
                  <li
                    key={g.id}
                    className="flex items-center justify-between rounded-xl bg-purple-50 px-3 py-2"
                  >
                    <span className="font-bold text-purple-900">
                      {l?.label ?? "Unknown list"}
                    </span>
                    <span className="text-purple-700">
                      {g.score}/{g.total} · {pct}%
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
    </>
  );
}
