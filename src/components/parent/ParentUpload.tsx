import { useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";
import { runOcr } from "../../utils/ocr";

export default function ParentUpload() {
  const setView = useStore((s) => s.setView);
  const setPendingOcrWords = useStore((s) => s.setPendingOcrWords);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setBusy(true);
    setProgress(0);
    setPreviewUrl(URL.createObjectURL(file));
    try {
      const { words } = await runOcr(file, setProgress);
      if (!words.length) {
        setError(
          "No words found. Try a clearer photo, or type the list manually below."
        );
        setPendingOcrWords([]);
      } else {
        setPendingOcrWords(words);
        setView("parent-review");
      }
    } catch (e) {
      console.error(e);
      setError("Something went wrong reading that image. You can still type the list manually.");
    } finally {
      setBusy(false);
    }
  };

  const skipToManual = () => {
    setPendingOcrWords([]);
    setView("parent-review");
  };

  return (
    <>
      <TopBar title="Add Spelling List" onBack={() => setView("parent")} showPoints={false} />
      <main className="mx-auto max-w-2xl px-4 pb-12">
        <div className="card-kid mt-4">
          <h2 className="text-2xl font-extrabold text-candy-purple">
            📷 Take a photo of the list
          </h2>
          <p className="mt-1 text-purple-700">
            Snap the spelling worksheet. We'll read the words for you.
          </p>

          <label className="mt-4 block cursor-pointer rounded-3xl border-4 border-dashed border-candy-purple/40 bg-purple-50 p-6 text-center hover:bg-purple-100">
            <div className="text-5xl">📸</div>
            <div className="mt-2 font-bold text-purple-800">
              Tap to choose a photo or take one
            </div>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </label>

          {previewUrl && (
            <div className="mt-4">
              <img
                src={previewUrl}
                alt="preview"
                className="max-h-64 w-full rounded-2xl object-contain shadow-kid"
              />
            </div>
          )}

          {busy && (
            <div className="mt-4">
              <div className="text-purple-700">Reading words… {progress}%</div>
              <div className="mt-1 rounded-full bg-white/70 p-1 shadow-inner">
                <div
                  className="h-3 rounded-full bg-candy-green transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="mt-3 rounded-2xl bg-red-50 p-3 text-red-700">
              {error}
            </div>
          )}

          <div className="mt-6 border-t border-purple-100 pt-4 text-center">
            <p className="text-sm text-purple-600">
              No photo? No problem.
            </p>
            <div className="mt-2">
              <BigButton color="purple" onClick={skipToManual}>
                ✏️ Type the words manually
              </BigButton>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
