import { useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";

export default function ParentLists() {
  const setView = useStore((s) => s.setView);
  const lists = useStore((s) => s.lists);
  const activeListId = useStore((s) => s.activeListId);
  const setActiveList = useStore((s) => s.setActiveList);
  const updateList = useStore((s) => s.updateList);
  const deleteList = useStore((s) => s.deleteList);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editWords, setEditWords] = useState("");

  const startEdit = (id: string) => {
    const l = lists.find((x) => x.id === id);
    if (!l) return;
    setEditingId(id);
    setEditLabel(l.label);
    setEditWords(l.words.join("\n"));
  };

  const saveEdit = () => {
    if (!editingId) return;
    const words = editWords
      .split(/\r?\n|,/)
      .map((w) => w.toLowerCase().trim().replace(/[^a-z']/g, ""))
      .filter(Boolean);
    updateList(editingId, { label: editLabel, words });
    setEditingId(null);
  };

  return (
    <>
      <TopBar title="Manage Lists" onBack={() => setView("parent")} showPoints={false} />
      <main className="mx-auto max-w-2xl px-4 pb-12">
        <div className="card-kid mt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-candy-purple">
              📚 Spelling Lists
            </h2>
            <BigButton
              color="green"
              size="sm"
              onClick={() => setView("parent-upload")}
            >
              ➕ New List
            </BigButton>
          </div>

          <div className="mt-4 space-y-3">
            {lists.length === 0 && (
              <p className="text-purple-600">No lists yet.</p>
            )}
            {lists.map((l) => (
              <div
                key={l.id}
                className={`rounded-2xl border-2 p-3 ${
                  activeListId === l.id
                    ? "border-candy-green bg-green-50"
                    : "border-purple-100 bg-white"
                }`}
              >
                {editingId === l.id ? (
                  <div>
                    <input
                      value={editLabel}
                      onChange={(e) => setEditLabel(e.target.value)}
                      className="w-full rounded-xl border-2 border-purple-200 px-3 py-2 text-lg"
                    />
                    <textarea
                      value={editWords}
                      onChange={(e) => setEditWords(e.target.value)}
                      rows={6}
                      className="mt-2 w-full rounded-xl border-2 border-purple-200 px-3 py-2 text-lg"
                      placeholder="one word per line"
                    />
                    <div className="mt-2 flex gap-2">
                      <BigButton color="green" size="sm" onClick={saveEdit}>
                        Save
                      </BigButton>
                      <BigButton
                        color="white"
                        size="sm"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </BigButton>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-lg font-bold text-purple-900">
                          {l.label}
                          {activeListId === l.id && (
                            <span className="ml-2 rounded-full bg-candy-green px-2 py-0.5 text-xs text-white">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-purple-600">
                          {l.words.length} words ·{" "}
                          {new Date(l.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {l.words.map((w) => (
                        <span
                          key={w}
                          className="rounded-full bg-purple-100 px-2 py-0.5 text-sm text-purple-800"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {activeListId !== l.id && (
                        <BigButton
                          color="green"
                          size="sm"
                          onClick={() => setActiveList(l.id)}
                        >
                          Set Active
                        </BigButton>
                      )}
                      <BigButton
                        color="blue"
                        size="sm"
                        onClick={() => startEdit(l.id)}
                      >
                        Edit
                      </BigButton>
                      <BigButton
                        color="red"
                        size="sm"
                        onClick={() => {
                          if (confirm(`Delete "${l.label}"?`)) deleteList(l.id);
                        }}
                      >
                        Delete
                      </BigButton>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
