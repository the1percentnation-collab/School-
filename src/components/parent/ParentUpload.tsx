import { useRef, useState } from "react";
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

  // Two separate file inputs so we can control each one's behavior:
  //   - cameraInputRef: uses capture="environment" so tapping it opens the
  //     device camera directly (the rear-facing camera on phones/tablets).
  //   - libraryInputRef: no `capture` attribute, so it opens the normal file
  //     picker / photo library.
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const libraryInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setBusy(true);
    setProgress(0);
    setPreviewUrl(URL.createObjectURL(file));
    try {
      const { words } = await runOcr(file, setProgress);
      if (!words.length) {
        setError(
          "No words found. Try a clearer, straight-on photo with good light, or type the list manually below."
        );
        setPendingOcrWords([]);
      } else {
        setPendingOcrWords(words);
        setView("parent-review");
      }
    } catch (e) {
      console.error(e);
      setError(
        "Something went wrong reading that image. You can still type the list manually."
      );
    } finally {
      setBusy(false);
    }
  };

  const skipToManual = () => {
    setPendingOcrWords([]);
    setView("parent-review");
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    // Reset the input so selecting the SAME file again still fires onChange
    e.target.value = "";
  };

  return (
    <>
      <TopBar title="Add Spelling List" onBack={() => setView("parent")} showPoints={false} />
      <main className="mx-auto max-w-2xl px-4 pb-12">
        <div className="card-kid mt-4">
          <h2 className="text-2xl font-extrabold text-candy-purple">
            📷 Add this week's spelling list
          </h2>
          <p className="mt-1 text-purple-700">
            Take a photo of the worksheet or upload one from your photo library —
            we'll read the words with OCR and let you review them before saving.
          </p>

          {/* Hidden file inputs wired to refs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            disabled={busy}
            onChange={onInputChange}
          />
          <input
            ref={libraryInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            disabled={busy}
            onChange={onInputChange}
          />

          {/* Two explicit big action buttons */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => cameraInputRef.current?.click()}
              className="card-kid flex flex-col items-center justify-center gap-2 border-4 border-dashed border-candy-pink/50 bg-gradient-to-br from-pink-50 to-rose-100 p-6 text-center transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
              aria-label="Take a photo with the camera"
            >
              <div className="text-5xl">📷</div>
              <div className="text-lg font-extrabold text-candy-pink">
                Take a Photo
              </div>
              <div className="text-xs text-purple-600">
                Opens the camera
              </div>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => libraryInputRef.current?.click()}
              className="card-kid flex flex-col items-center justify-center gap-2 border-4 border-dashed border-candy-blue/50 bg-gradient-to-br from-sky-50 to-blue-100 p-6 text-center transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
              aria-label="Choose a photo from the photo library"
            >
              <div className="text-5xl">🖼️</div>
              <div className="text-lg font-extrabold text-candy-blue">
                Choose from Photos
              </div>
              <div className="text-xs text-purple-600">
                Pick an existing picture
              </div>
            </button>
          </div>

          <details className="mt-4 rounded-2xl bg-purple-50/70 p-3 text-sm text-purple-700">
            <summary className="cursor-pointer font-semibold">
              💡 Tips for the best OCR results
            </summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-purple-700">
              <li>Good lighting — avoid shadows and glare on the paper.</li>
              <li>Hold the camera straight-on above the list, not at an angle.</li>
              <li>Fill the frame with just the words — crop out desks and clutter.</li>
              <li>Printed text works better than handwriting.</li>
              <li>If some words come out wrong, you can edit them on the next screen before saving.</li>
            </ul>
          </details>

          {previewUrl && (
            <div className="mt-4">
              <div className="mb-1 text-sm font-semibold text-purple-600">
                Preview
              </div>
              <img
                src={previewUrl}
                alt="preview of the uploaded spelling list"
                className="max-h-72 w-full rounded-2xl object-contain shadow-kid"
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
            <p className="text-sm text-purple-600">No photo? No problem.</p>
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
