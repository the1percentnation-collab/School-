import { useState } from 'react';
import { extractWordsFromImage } from '../lib/ocr';

interface Props {
  onSave: (label: string, words: string[]) => void;
  onCancel: () => void;
}

export default function WordListUpload({ onSave, onCancel }: Props) {
  const [label, setLabel] = useState(
    'Week of ' + new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  );
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const [manualEntry, setManualEntry] = useState(false);
  const [manualText, setManualText] = useState('');

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(URL.createObjectURL(file));
    setBusy(true);
    setProgress(0);
    try {
      const extracted = await extractWordsFromImage(file, (p) => setProgress(p));
      setWords(extracted);
    } catch (err) {
      alert('Could not read the image. Try a clearer photo or type words manually.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  const editWord = (idx: number, val: string) => {
    const next = [...words];
    next[idx] = val.toLowerCase().replace(/[^a-z']/g, '');
    setWords(next);
  };

  const removeWord = (idx: number) => setWords(words.filter((_, i) => i !== idx));
  const addWord = () => setWords([...words, '']);

  const applyManual = () => {
    const parsed = manualText
      .split(/[\s,;]+/)
      .map((w) => w.trim().toLowerCase())
      .filter((w) => w.length > 0 && /^[a-z']+$/.test(w));
    setWords(parsed);
  };

  const save = () => {
    const cleaned = words.map((w) => w.trim()).filter((w) => w.length > 0);
    if (cleaned.length === 0) {
      alert('Add at least one word.');
      return;
    }
    onSave(label.trim() || 'New List', cleaned);
  };

  return (
    <div className="kid-card p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-bold">📸 Add New Spelling List</h2>
        <button className="text-gray-500" onClick={onCancel}>
          ✕
        </button>
      </div>

      <label className="block text-sm text-gray-600">List Label</label>
      <input
        className="w-full border rounded-xl px-3 py-2 mb-3"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
      />

      <div className="flex gap-2 mb-3 flex-wrap">
        <label className="kid-btn-blue text-base px-4 py-2 cursor-pointer">
          📷 Take / Upload Photo
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
        </label>
        <button
          className="kid-btn bg-gray-200 border-gray-300 border-4 px-4 py-2 text-gray-700 text-base"
          onClick={() => setManualEntry(!manualEntry)}
        >
          ✏️ Type Manually
        </button>
      </div>

      {busy && (
        <div className="mb-3">
          <p className="text-sm text-gray-600">Reading your photo... {progress}%</p>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {image && !busy && (
        <img src={image} className="max-h-40 rounded-xl mb-3 mx-auto" alt="uploaded" />
      )}

      {manualEntry && (
        <div className="mb-3">
          <textarea
            className="w-full border rounded-xl px-3 py-2 h-24"
            placeholder="Type or paste words separated by spaces or commas"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
          />
          <button
            className="kid-btn-blue text-base px-4 py-2 mt-2"
            onClick={applyManual}
          >
            Use these words
          </button>
        </div>
      )}

      {words.length > 0 && (
        <>
          <p className="text-sm text-gray-600 mb-2">
            Review and edit. Remove anything that isn't a spelling word.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
            {words.map((w, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <input
                  className="flex-1 border rounded-lg px-2 py-1 text-lg font-bold"
                  value={w}
                  onChange={(e) => editWord(idx, e.target.value)}
                />
                <button
                  className="text-rose-500 text-xl font-bold px-2"
                  onClick={() => removeWord(idx)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button
            className="text-sm text-sky-600 mb-3"
            onClick={addWord}
          >
            + add another
          </button>
        </>
      )}

      <div className="flex gap-2">
        <button className="kid-btn-green flex-1" onClick={save}>
          Save List
        </button>
        <button
          className="kid-btn bg-gray-200 border-gray-300 border-4 px-4 py-3 text-gray-700 text-xl"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
