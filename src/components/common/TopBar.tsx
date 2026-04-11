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
    <header className="sticky top-0 z-40 px-2 pt-2 pb-2 sm:px-4 sm:pt-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-2 shadow-soft-xl backdrop-blur-xl sm:gap-3 sm:px-4 sm:py-3">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              aria-label="Back to home"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-candy-yellow text-2xl text-purple-900 shadow-kid active:translate-y-0.5 sm:h-12 sm:w-12"
            >
              ←
            </button>
          )}
          {title && (
            <h1 className="truncate text-lg font-bold text-purple-800 sm:text-2xl">
              {title}
            </h1>
          )}
        </div>
        {showPoints && (
          <div className="flex items-center gap-1 sm:gap-2">
            {streak > 0 && (
              <div
                className="flex items-center gap-1 rounded-full bg-candy-orange px-2 py-1 text-xs font-bold text-white sm:px-3 sm:text-sm"
                title="Practice streak"
              >
                <span>🔥</span>
                <span>{streak}</span>
              </div>
            )}
            <div className="flex items-center gap-1 rounded-full bg-candy-yellow px-3 py-1 text-purple-900 shadow-kid sm:gap-2 sm:px-4 sm:py-2">
              <span className="text-xl sm:text-2xl">⭐</span>
              <span className="text-base font-bold sm:text-xl">{points}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
