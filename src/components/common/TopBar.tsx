import { useStore } from "../../store/useStore";

interface Props {
  title?: string;
  onBack?: () => void;
  showPoints?: boolean;
}

export default function TopBar({ title, onBack, showPoints = true }: Props) {
  const points = useStore((s) => s.points);
  const streak = useStore((s) => s.streakDays);
  return (
    <header className="sticky top-0 z-40 px-4 pt-4 pb-2">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full bg-white/80 px-4 py-3 shadow-kid backdrop-blur">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              aria-label="Back to home"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-candy-yellow text-2xl text-purple-900 shadow-kid active:translate-y-0.5"
            >
              ←
            </button>
          )}
          {title && (
            <h1 className="text-xl font-bold text-purple-800 sm:text-2xl">
              {title}
            </h1>
          )}
        </div>
        {showPoints && (
          <div className="flex items-center gap-2">
            {streak > 0 && (
              <div
                className="hidden items-center gap-1 rounded-full bg-candy-orange px-3 py-1 text-sm font-bold text-white sm:flex"
                title="Practice streak"
              >
                <span>🔥</span>
                <span>{streak}</span>
              </div>
            )}
            <div className="flex items-center gap-2 rounded-full bg-candy-yellow px-4 py-2 text-purple-900 shadow-kid">
              <span className="text-2xl">⭐</span>
              <span className="text-xl font-bold">{points}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
