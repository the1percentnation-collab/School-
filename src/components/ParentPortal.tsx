import { useEffect, useMemo, useState } from 'react';
import type { AppData, TestGrade, Reward, WordList } from '../types';
import { getActiveList, uid } from '../lib/storage';
import { hashPin } from '../lib/pin';
import { statsForWords, pointsForGrade, latestAttempts } from '../lib/stats';
import WordListUpload from './WordListUpload';

interface Props {
  data: AppData;
  update: (patch: Partial<AppData> | ((d: AppData) => AppData)) => void;
  back: () => void;
}

type Tab = 'overview' | 'report' | 'grades' | 'rewards' | 'lists' | 'settings';

export default function ParentPortal({ data, update, back }: Props) {
  const [unlocked, setUnlocked] = useState<boolean>(data.parentPinHash === null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('overview');

  // first-time setup
  const [newPin, setNewPin] = useState('');
  const [newPin2, setNewPin2] = useState('');

  if (!unlocked && data.parentPinHash) {
    return (
      <div className="p-6 max-w-sm mx-auto">
        <button className="text-lg text-purple-600 font-bold mb-4" onClick={back}>
          ← Back
        </button>
        <div className="kid-card p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Parent Login</h1>
          <p className="text-gray-600 mb-4">Enter your 4-digit PIN.</p>
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            className="w-full text-center text-4xl font-bold py-3 rounded-2xl border-4 border-purple-300 outline-none tracking-widest"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            onKeyDown={async (e) => {
              if (e.key === 'Enter') {
                const h = await hashPin(pin);
                if (h === data.parentPinHash) setUnlocked(true);
                else {
                  setError('Wrong PIN');
                  setPin('');
                }
              }
            }}
          />
          {error && <p className="text-rose-600 mt-2">{error}</p>}
          <button
            className="kid-btn-blue mt-4 w-full"
            onClick={async () => {
              const h = await hashPin(pin);
              if (h === data.parentPinHash) setUnlocked(true);
              else {
                setError('Wrong PIN');
                setPin('');
              }
            }}
          >
            Unlock
          </button>
        </div>
      </div>
    );
  }

  if (!unlocked && !data.parentPinHash) {
    return (
      <div className="p-6 max-w-sm mx-auto">
        <button className="text-lg text-purple-600 font-bold mb-4" onClick={back}>
          ← Back
        </button>
        <div className="kid-card p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Set Parent PIN</h1>
          <p className="text-gray-600 mb-4">
            Create a 4-digit PIN so only you can see reports and enter grades.
          </p>
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            placeholder="New PIN"
            className="w-full text-center text-3xl font-bold py-3 rounded-2xl border-4 border-purple-300 outline-none tracking-widest mb-3"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
          />
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            placeholder="Confirm PIN"
            className="w-full text-center text-3xl font-bold py-3 rounded-2xl border-4 border-purple-300 outline-none tracking-widest"
            value={newPin2}
            onChange={(e) => setNewPin2(e.target.value.replace(/\D/g, ''))}
          />
          {error && <p className="text-rose-600 mt-2">{error}</p>}
          <button
            className="kid-btn-green mt-4 w-full"
            onClick={async () => {
              if (newPin.length < 4) {
                setError('PIN must be at least 4 digits');
                return;
              }
              if (newPin !== newPin2) {
                setError("PINs don't match");
                return;
              }
              const h = await hashPin(newPin);
              update({ parentPinHash: h });
              setUnlocked(true);
            }}
          >
            Save PIN
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button className="text-lg text-purple-600 font-bold" onClick={back}>
          ← Back to Kid View
        </button>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Parent Portal</h1>
        <div className="w-16" />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {([
          ['overview', '📊 Overview'],
          ['report', '📝 Word Report'],
          ['grades', '💯 Test Grades'],
          ['rewards', '🎁 Rewards'],
          ['lists', '📸 Spelling Lists'],
          ['settings', '⚙️ Settings'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            className={`px-4 py-2 rounded-full font-bold text-sm border-2 ${
              tab === key
                ? 'bg-purple-600 text-white border-purple-700'
                : 'bg-white text-purple-700 border-purple-200'
            }`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <OverviewTab data={data} />}
      {tab === 'report' && <ReportTab data={data} />}
      {tab === 'grades' && <GradesTab data={data} update={update} />}
      {tab === 'rewards' && <RewardsTab data={data} update={update} />}
      {tab === 'lists' && <ListsTab data={data} update={update} />}
      {tab === 'settings' && <SettingsTab data={data} update={update} />}
    </div>
  );
}

// ---------- Overview ----------
function OverviewTab({ data }: { data: AppData }) {
  const list = getActiveList(data);
  const today = new Date().toISOString().slice(0, 10);
  const todayAttempts = data.attempts.filter((a) => a.timestamp.startsWith(today));
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const weekAttempts = data.attempts.filter((a) => new Date(a.timestamp) >= weekStart);
  const recent = latestAttempts(data, 10);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="kid-card p-5">
        <div className="text-sm text-gray-500">Child</div>
        <div className="text-2xl font-bold">{data.profile.name}</div>
        <div className="text-4xl font-bold text-yellow-600 mt-2">⭐ {data.profile.points} points</div>
      </div>

      <div className="kid-card p-5">
        <div className="text-sm text-gray-500">Active List</div>
        <div className="text-2xl font-bold">{list?.label ?? '—'}</div>
        <div className="text-gray-500">{list?.words.length ?? 0} words</div>
      </div>

      <div className="kid-card p-5">
        <div className="text-sm text-gray-500">Practice Today</div>
        <div className="text-3xl font-bold text-emerald-600">{todayAttempts.length} attempts</div>
        <div className="text-gray-500">
          {todayAttempts.filter((a) => a.correct).length} correct
        </div>
      </div>

      <div className="kid-card p-5">
        <div className="text-sm text-gray-500">Past 7 Days</div>
        <div className="text-3xl font-bold text-sky-600">{weekAttempts.length} attempts</div>
        <div className="text-gray-500">
          {weekAttempts.filter((a) => a.correct).length} correct •{' '}
          {weekAttempts.length === 0
            ? '0%'
            : Math.round((weekAttempts.filter((a) => a.correct).length / weekAttempts.length) * 100) + '%'}
        </div>
      </div>

      <div className="kid-card p-5 md:col-span-2">
        <div className="text-sm text-gray-500 mb-2">Recent Activity</div>
        {recent.length === 0 ? (
          <p className="text-gray-500">No practice yet.</p>
        ) : (
          <ul className="divide-y">
            {recent.map((a) => (
              <li key={a.id} className="flex justify-between py-2 text-sm">
                <span>
                  <span className={a.correct ? 'text-green-600' : 'text-rose-600'}>
                    {a.correct ? '✓' : '✗'}
                  </span>{' '}
                  <span className="font-bold">{a.wordText}</span>{' '}
                  <span className="text-gray-400">({a.mode})</span>
                </span>
                <span className="text-gray-500">{new Date(a.timestamp).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------- Word Report ----------
function ReportTab({ data }: { data: AppData }) {
  const list = getActiveList(data);
  const words = list?.words ?? [];
  const stats = useMemo(() => statsForWords(data, words), [data, words]);
  const sorted = useMemo(
    () =>
      [...stats].sort((a, b) => {
        const rank = { struggling: 0, new: 1, practicing: 2, mastered: 3 } as const;
        return rank[a.mastery] - rank[b.mastery];
      }),
    [stats]
  );

  const color = (m: string) =>
    m === 'mastered'
      ? 'bg-green-100 text-green-800'
      : m === 'practicing'
      ? 'bg-yellow-100 text-yellow-800'
      : m === 'struggling'
      ? 'bg-rose-100 text-rose-800'
      : 'bg-gray-100 text-gray-600';

  return (
    <div className="kid-card p-4">
      <h2 className="text-xl font-bold mb-2">Words in {list?.label ?? '—'}</h2>
      <p className="text-sm text-gray-500 mb-3">
        Sorted by which words need the most work.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-gray-500">
            <tr className="border-b">
              <th className="py-2">Word</th>
              <th>Attempts</th>
              <th>Correct</th>
              <th>Accuracy</th>
              <th>Status</th>
              <th>Last</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((s) => (
              <tr key={s.word.id} className="border-b last:border-0">
                <td className="py-2 font-bold text-lg">{s.word.text}</td>
                <td>{s.attempts}</td>
                <td>{s.correct}</td>
                <td>{s.attempts === 0 ? '—' : Math.round(s.accuracy * 100) + '%'}</td>
                <td>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${color(s.mastery)}`}>
                    {s.mastery}
                  </span>
                </td>
                <td className="text-gray-500">
                  {s.lastPracticed ? new Date(s.lastPracticed).toLocaleDateString() : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------- Test Grades ----------
function GradesTab({
  data,
  update,
}: {
  data: AppData;
  update: (patch: (d: AppData) => AppData) => void;
}) {
  const [listLabel, setListLabel] = useState(getActiveList(data)?.label ?? '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [score, setScore] = useState('');
  const [notes, setNotes] = useState('');

  const addGrade = () => {
    const n = parseFloat(score);
    if (isNaN(n) || n < 0 || n > 100) return;
    const points = pointsForGrade(n);
    const grade: TestGrade = {
      id: uid(),
      listLabel,
      date,
      scorePct: n,
      pointsAwarded: points,
      notes: notes || undefined,
    };
    update((d) => ({
      ...d,
      grades: [...d.grades, grade],
      profile: { ...d.profile, points: d.profile.points + points },
    }));
    setScore('');
    setNotes('');
  };

  const removeGrade = (id: string, pts: number) => {
    if (!confirm('Remove this grade? Points will be subtracted.')) return;
    update((d) => ({
      ...d,
      grades: d.grades.filter((g) => g.id !== id),
      profile: { ...d.profile, points: Math.max(0, d.profile.points - pts) },
    }));
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="kid-card p-5">
        <h2 className="text-xl font-bold mb-3">Enter Test Grade</h2>
        <label className="block text-sm text-gray-600">List</label>
        <input
          className="w-full border rounded-xl px-3 py-2 mb-3"
          value={listLabel}
          onChange={(e) => setListLabel(e.target.value)}
        />
        <label className="block text-sm text-gray-600">Date</label>
        <input
          type="date"
          className="w-full border rounded-xl px-3 py-2 mb-3"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <label className="block text-sm text-gray-600">Score (%)</label>
        <input
          type="number"
          className="w-full border rounded-xl px-3 py-2 mb-3"
          value={score}
          min={0}
          max={100}
          onChange={(e) => setScore(e.target.value)}
          placeholder="e.g. 90"
        />
        <label className="block text-sm text-gray-600">Notes (optional)</label>
        <input
          className="w-full border rounded-xl px-3 py-2 mb-3"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button className="kid-btn-green w-full" onClick={addGrade}>
          Save Grade (+{score ? pointsForGrade(parseFloat(score) || 0) : 0} points)
        </button>
        <p className="text-xs text-gray-500 mt-2">
          100% = +50 pts · 90–99 = +30 · 80–89 = +15 · below 80 = +5
        </p>
      </div>

      <div className="kid-card p-5">
        <h2 className="text-xl font-bold mb-3">Past Grades</h2>
        {data.grades.length === 0 ? (
          <p className="text-gray-500">None yet.</p>
        ) : (
          <ul className="divide-y">
            {[...data.grades]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((g) => (
                <li key={g.id} className="py-2 flex items-center justify-between">
                  <div>
                    <div className="font-bold">
                      {g.scorePct}% <span className="text-sm font-normal text-gray-500">
                        {g.listLabel}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {g.date} · +{g.pointsAwarded} pts{g.notes ? ` · ${g.notes}` : ''}
                    </div>
                  </div>
                  <button
                    className="text-rose-500 text-sm"
                    onClick={() => removeGrade(g.id, g.pointsAwarded)}
                  >
                    remove
                  </button>
                </li>
              ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------- Rewards ----------
function RewardsTab({
  data,
  update,
}: {
  data: AppData;
  update: (patch: (d: AppData) => AppData) => void;
}) {
  const [label, setLabel] = useState('');
  const [cost, setCost] = useState('');

  const addReward = () => {
    const n = parseInt(cost, 10);
    if (!label.trim() || isNaN(n) || n <= 0) return;
    const r: Reward = { id: uid(), label: label.trim(), costPoints: n };
    update((d) => ({ ...d, rewards: [...d.rewards, r] }));
    setLabel('');
    setCost('');
  };

  const redeem = (id: string) => {
    const r = data.rewards.find((x) => x.id === id);
    if (!r) return;
    if (data.profile.points < r.costPoints) {
      alert('Not enough points yet!');
      return;
    }
    if (!confirm(`Redeem "${r.label}" for ${r.costPoints} points?`)) return;
    update((d) => ({
      ...d,
      rewards: d.rewards.map((x) =>
        x.id === id ? { ...x, redeemedAt: new Date().toISOString() } : x
      ),
      profile: { ...d.profile, points: d.profile.points - r.costPoints },
    }));
  };

  const remove = (id: string) => {
    if (!confirm('Delete this reward?')) return;
    update((d) => ({ ...d, rewards: d.rewards.filter((x) => x.id !== id) }));
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="kid-card p-5">
        <h2 className="text-xl font-bold mb-3">Add Reward</h2>
        <input
          className="w-full border rounded-xl px-3 py-2 mb-3"
          placeholder="Reward name (e.g. Ice Cream)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <input
          type="number"
          className="w-full border rounded-xl px-3 py-2 mb-3"
          placeholder="Cost in points"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
        />
        <button className="kid-btn-purple w-full" onClick={addReward}>
          Add Reward
        </button>
      </div>

      <div className="kid-card p-5">
        <h2 className="text-xl font-bold mb-3">
          Rewards ({data.profile.points} pts available)
        </h2>
        {data.rewards.length === 0 ? (
          <p className="text-gray-500">None yet.</p>
        ) : (
          <ul className="divide-y">
            {data.rewards.map((r) => (
              <li key={r.id} className="py-2 flex items-center justify-between">
                <div>
                  <div className="font-bold">{r.label}</div>
                  <div className="text-xs text-gray-500">
                    {r.costPoints} pts
                    {r.redeemedAt && ` · redeemed ${new Date(r.redeemedAt).toLocaleDateString()}`}
                  </div>
                </div>
                <div className="flex gap-2">
                  {!r.redeemedAt && (
                    <button
                      className="text-xs bg-green-500 text-white px-3 py-1 rounded-full font-bold"
                      onClick={() => redeem(r.id)}
                    >
                      Redeem
                    </button>
                  )}
                  <button
                    className="text-xs text-rose-500"
                    onClick={() => remove(r.id)}
                  >
                    del
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------- Lists Tab ----------
function ListsTab({
  data,
  update,
}: {
  data: AppData;
  update: (patch: (d: AppData) => AppData) => void;
}) {
  const [showUpload, setShowUpload] = useState(false);

  const activate = (id: string) => {
    update((d) => ({
      ...d,
      lists: d.lists.map((l) => ({ ...l, active: l.id === id })),
    }));
  };

  const remove = (id: string) => {
    if (!confirm('Delete this list? Its practice history stays.')) return;
    update((d) => {
      const remaining = d.lists.filter((l) => l.id !== id);
      // make sure at least one is active
      if (remaining.length > 0 && !remaining.some((l) => l.active)) {
        remaining[0].active = true;
      }
      return { ...d, lists: remaining };
    });
  };

  const saveList = (label: string, words: string[]) => {
    const listId = uid();
    const newList: WordList = {
      id: listId,
      label,
      createdAt: new Date().toISOString(),
      active: true,
      words: words.map((w, i) => ({ id: `${listId}-${i}`, text: w, listId })),
    };
    update((d) => ({
      ...d,
      lists: [...d.lists.map((l) => ({ ...l, active: false })), newList],
    }));
    setShowUpload(false);
  };

  if (showUpload) {
    return (
      <WordListUpload onCancel={() => setShowUpload(false)} onSave={saveList} />
    );
  }

  return (
    <div className="kid-card p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-bold">Spelling Lists</h2>
        <button
          className="kid-btn-blue text-base px-4 py-2"
          onClick={() => setShowUpload(true)}
        >
          📸 Add New List
        </button>
      </div>
      {data.lists.length === 0 ? (
        <p className="text-gray-500">No lists yet.</p>
      ) : (
        <ul className="divide-y">
          {data.lists.map((l) => (
            <li key={l.id} className="py-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-lg">
                    {l.label}{' '}
                    {l.active && (
                      <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {l.words.length} words · created{' '}
                    {new Date(l.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex gap-2">
                  {!l.active && (
                    <button
                      className="text-xs bg-sky-500 text-white px-3 py-1 rounded-full font-bold"
                      onClick={() => activate(l.id)}
                    >
                      Set Active
                    </button>
                  )}
                  <button
                    className="text-xs text-rose-500"
                    onClick={() => remove(l.id)}
                  >
                    del
                  </button>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap mt-2">
                {l.words.map((w) => (
                  <span
                    key={w.id}
                    className="text-sm bg-sky-50 border border-sky-200 rounded-full px-2 py-0.5"
                  >
                    {w.text}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------- Settings ----------
function SettingsTab({
  data,
  update,
}: {
  data: AppData;
  update: (patch: Partial<AppData> | ((d: AppData) => AppData)) => void;
}) {
  const [name, setName] = useState(data.profile.name);
  const [rate, setRate] = useState(data.speechRate);
  const [changePin, setChangePin] = useState(false);
  const [pin1, setPin1] = useState('');
  const [pin2, setPin2] = useState('');
  const [msg, setMsg] = useState('');

  // Save name / rate
  useEffect(() => {
    const t = setTimeout(() => {
      update((d) => ({ ...d, profile: { ...d.profile, name }, speechRate: rate }));
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, rate]);

  const savePin = async () => {
    if (pin1.length < 4) {
      setMsg('PIN must be 4+ digits');
      return;
    }
    if (pin1 !== pin2) {
      setMsg('PINs do not match');
      return;
    }
    const h = await hashPin(pin1);
    update({ parentPinHash: h });
    setMsg('PIN updated.');
    setChangePin(false);
    setPin1('');
    setPin2('');
  };

  const resetPoints = () => {
    if (!confirm('Reset points to 0?')) return;
    update((d) => ({ ...d, profile: { ...d.profile, points: 0 } }));
  };

  const clearHistory = () => {
    if (!confirm('Clear all practice history (attempts and sessions)?')) return;
    update((d) => ({ ...d, attempts: [], sessions: [] }));
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="kid-card p-5">
        <h2 className="text-xl font-bold mb-3">Child</h2>
        <label className="block text-sm text-gray-600">Name</label>
        <input
          className="w-full border rounded-xl px-3 py-2 mb-3"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <label className="block text-sm text-gray-600">
          Speech Rate ({rate.toFixed(2)})
        </label>
        <input
          type="range"
          min={0.5}
          max={1.1}
          step={0.05}
          className="w-full"
          value={rate}
          onChange={(e) => setRate(parseFloat(e.target.value))}
        />
      </div>

      <div className="kid-card p-5">
        <h2 className="text-xl font-bold mb-3">Security</h2>
        {!changePin ? (
          <button
            className="kid-btn-blue text-base px-4 py-2"
            onClick={() => setChangePin(true)}
          >
            Change PIN
          </button>
        ) : (
          <>
            <input
              type="password"
              inputMode="numeric"
              className="w-full border rounded-xl px-3 py-2 mb-2 tracking-widest"
              placeholder="New PIN"
              value={pin1}
              onChange={(e) => setPin1(e.target.value.replace(/\D/g, ''))}
            />
            <input
              type="password"
              inputMode="numeric"
              className="w-full border rounded-xl px-3 py-2 mb-2 tracking-widest"
              placeholder="Confirm"
              value={pin2}
              onChange={(e) => setPin2(e.target.value.replace(/\D/g, ''))}
            />
            <button className="kid-btn-green text-base px-4 py-2" onClick={savePin}>
              Save
            </button>
          </>
        )}
        {msg && <p className="text-sm mt-2">{msg}</p>}
      </div>

      <div className="kid-card p-5 md:col-span-2">
        <h2 className="text-xl font-bold mb-3">Danger Zone</h2>
        <div className="flex flex-wrap gap-2">
          <button
            className="bg-rose-100 text-rose-700 border-2 border-rose-300 px-4 py-2 rounded-xl font-bold"
            onClick={resetPoints}
          >
            Reset Points
          </button>
          <button
            className="bg-rose-100 text-rose-700 border-2 border-rose-300 px-4 py-2 rounded-xl font-bold"
            onClick={clearHistory}
          >
            Clear Practice History
          </button>
        </div>
      </div>
    </div>
  );
}
