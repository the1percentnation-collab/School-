// Very simple phoneme chunking for 1st grade words.
// Groups common digraphs and vowel teams; everything else is a single letter.

const DIGRAPHS = ['ch', 'sh', 'th', 'wh', 'ph', 'ck', 'ng', 'qu'];
const VOWEL_TEAMS = ['ai', 'ay', 'ea', 'ee', 'ie', 'oa', 'oe', 'oo', 'ou', 'ow', 'ue', 'ui'];

export function segmentWord(word: string): string[] {
  const w = word.toLowerCase();
  const out: string[] = [];
  let i = 0;
  while (i < w.length) {
    const two = w.slice(i, i + 2);
    if (DIGRAPHS.includes(two) || VOWEL_TEAMS.includes(two)) {
      out.push(two);
      i += 2;
    } else {
      out.push(w[i]);
      i += 1;
    }
  }
  return out;
}

export function chunkColors(count: number): string[] {
  const palette = [
    'bg-rose-300',
    'bg-amber-300',
    'bg-emerald-300',
    'bg-sky-300',
    'bg-violet-300',
    'bg-fuchsia-300',
  ];
  return Array.from({ length: count }, (_, i) => palette[i % palette.length]);
}
