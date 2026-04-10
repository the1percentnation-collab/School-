import Tesseract from 'tesseract.js';

const STOP_WORDS = new Set([
  'name', 'date', 'week', 'list', 'spelling', 'words', 'of', 'the',
  'grade', 'class', 'teacher', 'student', 'page', 'number', 'no',
]);

export async function extractWordsFromImage(
  file: File | Blob,
  onProgress?: (pct: number) => void
): Promise<string[]> {
  const { data } = await Tesseract.recognize(file, 'eng', {
    logger: (m) => {
      if (onProgress && m.status === 'recognizing text') {
        onProgress(Math.round(m.progress * 100));
      }
    },
  });
  const text = data.text || '';
  const tokens = text
    .split(/[\s,;:.\d]+/)
    .map((t) => t.replace(/[^a-zA-Z']/g, '').trim().toLowerCase())
    .filter((t) => t.length >= 2 && /^[a-z']+$/.test(t))
    .filter((t) => !STOP_WORDS.has(t));
  // De-duplicate while preserving order
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tokens) {
    if (!seen.has(t)) {
      seen.add(t);
      out.push(t);
    }
  }
  return out;
}
