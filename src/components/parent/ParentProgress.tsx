import { useMemo } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";

function dayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function shortDay(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short" });
}

export default function ParentProgress() {
  const setView = useStore((s) => s.setView);
  const lists = useStore((s) => s.lists);
  const activeListId = useStore((s) => s.activeListId);
  const wordStats = useStore((s) => s.wordStats);
  const sessions = useStore((s) => s.sessions);

  const activeList = lists.find((l) => l.id === activeListId);

  const { mastered, struggling, top5, total } = useMemo(() => {
    const words = activeList?.words ?? [];
    const entries = words.map((w) => {
      const s = wordStats[w];
      const attempts = s?.attempts ?? 0;
      const correct = s?.correctTotal ?? 0;
      const firstTry = s?.correctFirstTry ?? 0;
      const accuracy = attempts > 0 ? correct / attempts : 0;
      return { word: w, attempts, correct, firstTry, accuracy, timeSpent: s?.timeSpentMs ?? 0 };
    });
    const mastered = entries.filter(
      (e) => e.firstTry >= 2 || (e.attempts >= 3 && e.accuracy >= 0.9)
    );
    const struggling = entries.filter(
      (e) => e.attempts >= 2 && e.accuracy < 0.6
    );
    const top5 = [...entries]
      .filter((e) => e.attempts > 0)
      .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
      .slice(0, 5);
    return { mastered, struggling, top5, total: entries };
  }, [activeList, wordStats]);

  // weekly chart: sessions over last 7 days
  const weeklyData = useMemo(() => {
    const bucket: Record<string, { mins: number; correct: number; attempts: number }> = {};
    const now = new Date();
    const keys: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const k = dayKey(d.getTime());
      keys.push(k);
      bucket[k] = { mins: 0, correct: 0, attempts: 0 };
    }
    for (const s of sessions) {
      const k = dayKey(s.startedAt);
      if (!(k in bucket)) continue;
      if (s.endedAt) {
        bucket[k].mins += Math.max(1, Math.round((s.endedAt - s.startedAt) / 60000));
      }
      bucket[k].attempts += s.wordsAttempted;
      bucket[k].correct += s.wordsCorrect;
    }
    const maxMins = Math.max(5, ...Object.values(bucket).map((b) => b.mins));
    return { keys, bucket, maxMins };
  }, [sessions]);

  const exportCSV = () => {
    const rows: string[][] = [
      ["word", "attempts", "correct", "first_try", "accuracy_pct", "time_ms"],
    ];
    for (const e of total) {
      rows.push([
        e.word,
        String(e.attempts),
        String(e.correct),
        String(e.firstTry),
        String(Math.round(e.accuracy * 100)),
        String(e.timeSpent),
      ]);
    }
    const csv = rows.map((r) => r.map((x) => `"${x.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `spelling-progress-${activeList?.label ?? "list"}.csv`.replace(/\s+/g, "_");
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportHTML = () => {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Spelling Progress</title>
<style>body{font-family:system-ui;padding:24px;color:#2b1d48}h1{color:#a064ff}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f3e8ff}</style></head><body>
<h1>Spelling Progress — ${activeList?.label ?? ""}</h1>
<p>Generated ${new Date().toLocaleString()}</p>
<h2>Words</h2>
<table><thead><tr><th>Word</th><th>Attempts</th><th>Correct</th><th>First Try</th><th>Accuracy</th></tr></thead><tbody>
${total.map((e) => `<tr><td>${e.word}</td><td>${e.attempts}</td><td>${e.correct}</td><td>${e.firstTry}</td><td>${Math.round(e.accuracy * 100)}%</td></tr>`).join("")}
</tbody></table>
<p style="margin-top:24px;font-size:12px;color:#888">Print this page to save as PDF.</p>
</body></html>`;
    const w = window.open("", "_blank");
    if (w) {
      w.document.write(html);
      w.document.close();
    }
  };

  return (
    <>
      <TopBar title="Progress Report" onBack={() => setView("parent")} showPoints={false} />
      <main className="mx-auto max-w-4xl px-4 pb-12">
        <div className="card-kid mt-4">
          <h2 className="text-2xl font-extrabold text-candy-purple">
            📈 {activeList?.label ?? "No active list"}
          </h2>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-green-50 p-3 text-center">
              <div className="text-3xl">✅</div>
              <div className="text-2xl font-extrabold text-green-700">
                {mastered.length}
              </div>
              <div className="text-sm text-green-800">Mastered</div>
            </div>
            <div className="rounded-2xl bg-orange-50 p-3 text-center">
              <div className="text-3xl">⚠️</div>
              <div className="text-2xl font-extrabold text-orange-700">
                {struggling.length}
              </div>
              <div className="text-sm text-orange-800">Struggling</div>
            </div>
            <div className="rounded-2xl bg-purple-50 p-3 text-center">
              <div className="text-3xl">📚</div>
              <div className="text-2xl font-extrabold text-purple-700">
                {total.length}
              </div>
              <div className="text-sm text-purple-800">Total</div>
            </div>
          </div>
        </div>

        <div className="card-kid mt-4">
          <h3 className="text-xl font-bold text-candy-purple">
            🎯 Top 5 to work on
          </h3>
          {top5.length === 0 ? (
            <p className="mt-1 text-purple-600">
              Not enough practice yet. Come back after a session.
            </p>
          ) : (
            <ul className="mt-2 space-y-1">
              {top5.map((e) => (
                <li
                  key={e.word}
                  className="flex items-center justify-between rounded-xl bg-red-50 px-3 py-2"
                >
                  <span className="text-lg font-bold text-red-700">{e.word}</span>
                  <span className="text-sm text-red-800">
                    {Math.round(e.accuracy * 100)}% accuracy · {e.attempts} attempts
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card-kid mt-4">
          <h3 className="text-xl font-bold text-candy-purple">
            📊 Practice last 7 days
          </h3>
          <div className="mt-3 flex items-end gap-2">
            {weeklyData.keys.map((k) => {
              const b = weeklyData.bucket[k];
              const h = Math.max(4, (b.mins / weeklyData.maxMins) * 120);
              return (
                <div key={k} className="flex flex-1 flex-col items-center">
                  <div
                    className="w-full rounded-t-xl bg-candy-purple"
                    style={{ height: `${h}px` }}
                    title={`${b.mins} min`}
                  />
                  <div className="mt-1 text-xs text-purple-700">{shortDay(k)}</div>
                  <div className="text-[10px] text-purple-500">{b.mins}m</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-kid mt-4">
          <h3 className="text-xl font-bold text-candy-purple">📋 Per-word stats</h3>
          <div className="mt-2 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="text-purple-700">
                  <th className="py-2 pr-3">Word</th>
                  <th className="py-2 pr-3">Attempts</th>
                  <th className="py-2 pr-3">Correct</th>
                  <th className="py-2 pr-3">1st Try</th>
                  <th className="py-2 pr-3">Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {total.map((e) => (
                  <tr key={e.word} className="border-t border-purple-100">
                    <td className="py-1 pr-3 font-bold text-purple-900">{e.word}</td>
                    <td className="py-1 pr-3">{e.attempts}</td>
                    <td className="py-1 pr-3">{e.correct}</td>
                    <td className="py-1 pr-3">{e.firstTry}</td>
                    <td className="py-1 pr-3">
                      {e.attempts > 0 ? `${Math.round(e.accuracy * 100)}%` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <BigButton color="blue" onClick={exportCSV}>
            📥 Export CSV
          </BigButton>
          <BigButton color="purple" onClick={exportHTML}>
            📄 Export PDF / Print
          </BigButton>
        </div>
      </main>
    </>
  );
}
