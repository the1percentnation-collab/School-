import { useEffect, useState } from 'react';

interface Dot {
  id: number;
  left: number;
  delay: number;
  color: string;
}

const COLORS = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6'];

export default function Confetti({ trigger }: { trigger: number }) {
  const [dots, setDots] = useState<Dot[]>([]);
  useEffect(() => {
    if (!trigger) return;
    const n = 40;
    const newDots: Dot[] = Array.from({ length: n }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 100,
      delay: Math.random() * 0.4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
    setDots(newDots);
    const t = setTimeout(() => setDots([]), 2500);
    return () => clearTimeout(t);
  }, [trigger]);

  if (dots.length === 0) return null;
  return (
    <>
      {dots.map((d) => (
        <div
          key={d.id}
          className="confetti-dot animate-fall"
          style={{
            left: `${d.left}%`,
            backgroundColor: d.color,
            animationDelay: `${d.delay}s`,
          }}
        />
      ))}
    </>
  );
}
