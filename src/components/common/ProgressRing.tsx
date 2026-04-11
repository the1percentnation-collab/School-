interface Props {
  /** 0–100 */
  value: number;
  size?: number;
  stroke?: number;
  /** CSS color or gradient id for the progress arc */
  color?: string;
  /** Optional React node rendered centered inside the ring */
  children?: React.ReactNode;
}

/**
 * A modern circular progress ring.
 * Uses an SVG linear-gradient as the stroke for a premium look,
 * with a soft track behind it. Animates smoothly on value change.
 */
export default function ProgressRing({
  value,
  size = 96,
  stroke = 10,
  children,
}: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (clamped / 100) * circumference;
  const gradId = `pr-grad-${size}-${stroke}`;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Progress: ${Math.round(clamped)} percent`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff6fb3" />
            <stop offset="50%" stopColor="#9259ff" />
            <stop offset="100%" stopColor="#4dbcff" />
          </linearGradient>
        </defs>
        {/* track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(160, 100, 255, 0.15)"
          strokeWidth={stroke}
        />
        {/* progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{
            transition:
              "stroke-dashoffset 0.8s cubic-bezier(0.2, 0.9, 0.3, 1.2)",
          }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}
