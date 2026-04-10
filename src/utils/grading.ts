export interface LetterFeedback {
  char: string;
  status: "correct" | "wrong" | "missing" | "extra";
}

/**
 * Produce per-letter feedback by aligning the attempt against the answer.
 * Simple position-based match (sufficient for 1st grade words).
 */
export function gradeAttempt(answer: string, attempt: string): {
  correct: boolean;
  letters: LetterFeedback[];
} {
  const a = answer.toLowerCase();
  const t = attempt.trim().toLowerCase();
  const correct = a === t;
  const maxLen = Math.max(a.length, t.length);
  const letters: LetterFeedback[] = [];
  for (let i = 0; i < maxLen; i++) {
    const ac = a[i];
    const tc = t[i];
    if (ac && tc) {
      letters.push({ char: tc, status: ac === tc ? "correct" : "wrong" });
    } else if (!ac && tc) {
      letters.push({ char: tc, status: "extra" });
    } else if (ac && !tc) {
      letters.push({ char: ac, status: "missing" });
    }
  }
  return { correct, letters };
}

export function scrambleWord(word: string): string {
  const letters = word.split("");
  let scrambled = letters.slice();
  // Ensure scrambled differs from original for words length >= 2
  let tries = 0;
  do {
    for (let i = scrambled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]];
    }
    tries++;
  } while (scrambled.join("") === word && tries < 8);
  return scrambled.join("");
}
