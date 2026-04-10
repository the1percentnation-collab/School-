import { useEffect, useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";

function defaultLabel(): string {
  const d = new Date();
  return `Week of ${d.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  })}`;
}

export default function ParentReview() {
  const setView = useStore((s) => s.setView);
  const pendingOcrWords = useStore((s) => s.pendingOcrWords);
  const setPendingOcrWords = useStore((s) => s.setPendingOcrWords);
  const addList = useStore((s) => s.addList);

  const [label, setLabel] = useState(defaultLabel());
  const [words, setWords] = useState<string[]>([]);

  useEffect(() => {
    setWords(pendingOcrWords.length ? pendingOcrWords : []);
  }, [pendingOcrWords]);

  const updateWord = (i: number, v: string) => {
    setWords((arr) => arr.map((w, idx) => (idx === i ? v : w)));
  };
  const removeWord = (i: number) => setWords((arr) => arr.filter((_, idx) => idx !== i));
  const addBlank = () => setWords((arr) => [...arr, ""]);

  const save = () => {
    const clean = words
      .map((w) => w.toLowerCase().trim().replace(/[^a-z']/g, ""))
      .filter(Boolean);
    if (!clean.length) return;
    addList(label, clean);
    setPendingOcrWords([]);
    setView("parent");
  };

  return (
    <>
      <TopBar title="Review Words" onBack={() => setView("parent-upload")} showPoints={false} />
      <main className="mx-auto max-w-2xl px-4 pb-12">
        <div className="card-kid mt-4">
          <h2 className="text-2xl font-extrabold text-candy-purple">
            ✏️ Review & edit
          </h2>
          <p className="mt-1 text-purple-700">
            Fix any typos before saving. You can add or remove words.
          </p>

          <label className="mt-4 block">
            <div className="text-sm font-semibold text-purple-700">List label</div>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="mt-1 w-full rounded-2xl border-2 border-purple-200 bg-white px-4 py-3 text-lg text-purple-900"
            />
          </label>

          <div className="mt-4 space-y-2">
            {words.length === 0 && (
              <p className="rounded-2xl bg-yellow-50 p-3 text-yellow-800">
                No words yet — add some below.
              </p>
            )}
            {words.map((w, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-6 text-right text-sm text-purple-500">
                  {i + 1}.
                </span>
                <input
                  value={w}
                  onChange={(e) => updateWord(i, e.target.value)}
                  className="flex-1 rounded-2xl border-2 border-purple-200 bg-white px-4 py-2 text-lg text-purple-900"
                  autoCapitalize="none"
                  autoComplete="off"
                  spellCheck={false}
                />
                <button
                  aria-label={`Remove word ${w}`}
                  onClick={() => removeWord(i)}
                  className="rounded-full bg-red-100 px-3 py-1 text-red-600"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <BigButton color="white" onClick={addBlank}>
              ➕ Add word
            </BigButton>
            <BigButton color="green" onClick={save} disabled={!words.filter(Boolean).length}>
              💾 Save list
            </BigButton>
          </div>
        </div>
      </main>
    </>
  );
}
