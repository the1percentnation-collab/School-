import { useState } from "react";
import { useStore } from "../../store/useStore";
import BigButton from "../common/BigButton";
import TopBar from "../common/TopBar";

export default function ParentLogin() {
  const setView = useStore((s) => s.setView);
  const settings = useStore((s) => s.settings);
  const setParentAuthed = useStore((s) => s.setParentAuthed);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const submit = () => {
    if (pin === settings.parentPin) {
      setParentAuthed(true);
      setView("parent");
    } else {
      setErr("Wrong PIN. Try again.");
      setPin("");
    }
  };

  return (
    <>
      <TopBar title="Parent Mode" onBack={() => setView("home")} showPoints={false} />
      <main className="mx-auto max-w-md px-4 pb-12">
        <div className="card-kid mt-6 text-center">
          <div className="text-5xl">🔒</div>
          <h2 className="mt-2 text-2xl font-extrabold text-candy-purple">
            Parent Mode
          </h2>
          <p className="mt-1 text-purple-600">
            Enter the parent PIN to continue.
          </p>
          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="input-kid mt-4"
            placeholder="••••"
            aria-label="Parent PIN"
          />
          {err && <div className="mt-2 text-candy-red font-semibold">{err}</div>}
          <div className="mt-4 flex justify-center gap-3">
            <BigButton color="purple" size="lg" onClick={submit}>
              Unlock
            </BigButton>
          </div>
          <p className="mt-4 text-xs text-purple-500">
            Default PIN: <code>1234</code> — change it from the parent dashboard.
          </p>
        </div>
      </main>
    </>
  );
}
