import { useEffect, useMemo, useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";
import { listFriendlyVoices, speak } from "../../utils/speech";

export default function ParentDashboard() {
  const setView = useStore((s) => s.setView);
  const setParentAuthed = useStore((s) => s.setParentAuthed);
  const lists = useStore((s) => s.lists);
  const activeListId = useStore((s) => s.activeListId);
  const sessions = useStore((s) => s.sessions);
  const points = useStore((s) => s.points);
  const lifetime = useStore((s) => s.lifetimePoints);
  const streak = useStore((s) => s.streakDays);
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const resetAll = useStore((s) => s.resetAll);

  const activeList = lists.find((l) => l.id === activeListId);
  const recentSessions = useMemo(() => sessions.slice(0, 6), [sessions]);

  const [pin, setPin] = useState(settings.parentPin);
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Load available voices. They may populate async on some browsers.
  useEffect(() => {
    setVoices(listFriendlyVoices());
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const handler = () => setVoices(listFriendlyVoices());
    window.speechSynthesis.addEventListener("voiceschanged", handler);
    // Retry after a short delay in case voices load after mount
    const t = window.setTimeout(() => setVoices(listFriendlyVoices()), 600);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", handler);
      window.clearTimeout(t);
    };
  }, []);

  const testVoice = () => {
    speak("Hi! Welcome to Bree the Spelling Bee! I'm your reading helper. Ready to practice?");
  };

  const savePin = () => {
    if (!/^\d{4,6}$/.test(pin)) {
      setPinMsg("PIN must be 4–6 digits.");
      return;
    }
    updateSettings({ parentPin: pin });
    setPinMsg("PIN updated!");
    setTimeout(() => setPinMsg(null), 2000);
  };

  const logout = () => {
    setParentAuthed(false);
    setView("home");
  };

  return (
    <>
      <TopBar
        title="Parent Dashboard"
        onBack={() => {
          setParentAuthed(false);
          setView("home");
        }}
        showPoints={false}
      />
      <main className="mx-auto max-w-4xl px-4 pb-12">
        <div className="card-kid mt-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat icon="📚" label="Active List" value={activeList?.words.length ?? 0} />
            <Stat icon="⭐" label="Points" value={points} />
            <Stat icon="🏆" label="Lifetime" value={lifetime} />
            <Stat icon="🔥" label="Streak" value={streak} />
          </div>
          {activeList && (
            <p className="mt-3 text-center text-purple-700">
              Currently practicing: <b>{activeList.label}</b>
            </p>
          )}
        </div>

        {/* Prominent "Add this week's list from a photo" hero */}
        <button
          onClick={() => setView("parent-upload")}
          className="card-kid mt-4 flex w-full items-center gap-4 text-left transition hover:scale-[1.01]"
        >
          <div className="text-5xl">📷</div>
          <div className="flex-1">
            <div className="text-xl font-extrabold text-candy-purple">
              Add this week's spelling list
            </div>
            <div className="text-sm text-purple-700">
              Snap a photo of the worksheet — we'll read the words for you,
              you review, save, and it's live in the Practice tab instantly.
            </div>
          </div>
          <div className="btn-kid bg-candy-pink !py-3 !px-4 !text-base">
            Upload →
          </div>
        </button>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <BigButton color="pink" icon="📷" onClick={() => setView("parent-upload")}>
            Add List
          </BigButton>
          <BigButton color="purple" icon="📚" onClick={() => setView("parent-lists")}>
            Lists
          </BigButton>
          <BigButton color="blue" icon="📈" onClick={() => setView("parent-progress")}>
            Progress
          </BigButton>
          <BigButton color="green" icon="📝" onClick={() => setView("parent-grades")}>
            Test Grades
          </BigButton>
          <BigButton color="orange" icon="🎁" onClick={() => setView("parent-rewards")}>
            Rewards
          </BigButton>
          <BigButton color="yellow" icon="🏠" onClick={logout}>
            Back to Kid
          </BigButton>
        </div>

        <div className="card-kid mt-4">
          <h3 className="text-xl font-bold text-candy-purple">
            📅 Recent sessions
          </h3>
          {recentSessions.length === 0 ? (
            <p className="mt-1 text-purple-600">No sessions yet.</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {recentSessions.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between rounded-xl bg-purple-50 px-3 py-2"
                >
                  <span className="capitalize text-purple-900">{s.mode.replace(/-/g, " ")}</span>
                  <span className="text-sm text-purple-700">
                    {new Date(s.startedAt).toLocaleString()} · {s.wordsCorrect}/{s.wordsAttempted} · +{s.pointsEarned}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card-kid mt-4">
          <h3 className="text-xl font-bold text-candy-purple">⚙️ Settings</h3>
          <div className="mt-2 space-y-3">
            <label className="flex items-center justify-between">
              <span className="text-purple-800">Dyslexia-friendly font</span>
              <input
                type="checkbox"
                checked={settings.dyslexicFont}
                onChange={(e) => updateSettings({ dyslexicFont: e.target.checked })}
                className="h-6 w-6"
              />
            </label>
            <label className="flex items-center justify-between">
              <span className="text-purple-800">Sound effects</span>
              <input
                type="checkbox"
                checked={settings.soundEffects}
                onChange={(e) => updateSettings({ soundEffects: e.target.checked })}
                className="h-6 w-6"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              <span className="text-purple-800">
                Voice speed ({settings.voiceRate.toFixed(2)}×)
              </span>
              <input
                type="range"
                min={0.6}
                max={1.3}
                step={0.05}
                value={settings.voiceRate}
                onChange={(e) => updateSettings({ voiceRate: Number(e.target.value) })}
                className="flex-1"
              />
            </label>

            <div className="border-t border-purple-100 pt-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-purple-800">Reading voice</span>
                <BigButton color="blue" size="sm" onClick={testVoice}>
                  🔊 Test voice
                </BigButton>
              </div>
              <select
                value={settings.voiceName ?? ""}
                onChange={(e) =>
                  updateSettings({ voiceName: e.target.value || null })
                }
                className="mt-2 w-full rounded-2xl border-2 border-purple-200 bg-white px-3 py-2 text-base"
              >
                <option value="">
                  Auto — pick the best voice on this device
                </option>
                {voices.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                    {v.localService ? "" : " (online)"} — {v.lang}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-purple-500">
                💡 Tip: On iPhone / iPad, go to Settings → Accessibility →
                Spoken Content → Voices → English and download the{" "}
                <b>Enhanced</b> or <b>Premium</b> version of a voice (e.g.
                Samantha, Ava, Siri). That voice will then appear here and
                sound dramatically more natural.
              </p>
            </div>

            <div className="border-t border-purple-100 pt-3">
              <div className="text-purple-800">Parent PIN</div>
              <div className="mt-1 flex gap-2">
                <input
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  className="flex-1 rounded-2xl border-2 border-purple-200 bg-white px-3 py-2 text-lg"
                />
                <BigButton color="green" size="sm" onClick={savePin}>
                  Save PIN
                </BigButton>
              </div>
              {pinMsg && <div className="mt-1 text-sm text-purple-700">{pinMsg}</div>}
            </div>

            <div className="border-t border-purple-100 pt-3">
              <BigButton
                color="red"
                size="sm"
                onClick={() => {
                  if (
                    confirm(
                      "Reset ALL data? This clears points, stats, lists, and badges."
                    )
                  ) {
                    resetAll();
                  }
                }}
              >
                🗑️ Reset all data
              </BigButton>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-2xl bg-purple-50 p-3 text-center">
      <div className="text-3xl">{icon}</div>
      <div className="text-2xl font-extrabold text-candy-purple">{value}</div>
      <div className="text-xs text-purple-700">{label}</div>
    </div>
  );
}
