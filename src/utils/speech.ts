// Web Speech API wrapper with child-friendly voice selection.

let cachedVoices: SpeechSynthesisVoice[] | null = null;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing && existing.length) {
      cachedVoices = existing;
      resolve(existing);
      return;
    }
    const handle = () => {
      const v = window.speechSynthesis.getVoices();
      cachedVoices = v;
      window.speechSynthesis.removeEventListener("voiceschanged", handle);
      resolve(v);
    };
    window.speechSynthesis.addEventListener("voiceschanged", handle);
    // Fallback timeout in case voiceschanged never fires
    setTimeout(() => {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length) {
        cachedVoices = v;
        resolve(v);
      }
    }, 800);
  });
}

function pickKidVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;
  const preferredNames = [
    "Samantha",
    "Karen",
    "Victoria",
    "Google US English",
    "Microsoft Zira",
    "Microsoft Jenny",
    "Microsoft Aria",
  ];
  for (const name of preferredNames) {
    const m = voices.find((v) => v.name.includes(name));
    if (m) return m;
  }
  // Prefer en-US female-ish voices
  return (
    voices.find((v) => v.lang?.startsWith("en-US")) ||
    voices.find((v) => v.lang?.startsWith("en")) ||
    voices[0]
  );
}

export async function speak(
  text: string,
  opts: { rate?: number; pitch?: number; volume?: number } = {}
): Promise<void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const voices = cachedVoices ?? (await loadVoices());
  return new Promise((resolve) => {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const v = pickKidVoice(voices);
      if (v) utter.voice = v;
      utter.rate = opts.rate ?? 0.95;
      utter.pitch = opts.pitch ?? 1.15;
      utter.volume = opts.volume ?? 1;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    } catch {
      resolve();
    }
  });
}

/** Break word into rough phoneme chunks (approximate for first-grade words). */
export function phonemize(word: string): string[] {
  const w = word.toLowerCase();
  const chunks: string[] = [];
  // Common digraphs that should stay together
  const digraphs = ["sh", "ch", "th", "wh", "ph", "ng", "ck", "qu"];
  const vowelTeams = ["ai", "ay", "ee", "ea", "oa", "oo", "ou", "ow", "oi", "oy", "ie", "igh"];
  let i = 0;
  while (i < w.length) {
    const three = w.slice(i, i + 3);
    const two = w.slice(i, i + 2);
    if (three === "igh") {
      chunks.push("igh");
      i += 3;
      continue;
    }
    if (digraphs.includes(two) || vowelTeams.includes(two)) {
      chunks.push(two);
      i += 2;
      continue;
    }
    chunks.push(w[i]);
    i += 1;
  }
  return chunks;
}

export async function soundOut(word: string): Promise<void> {
  const chunks = phonemize(word);
  for (const c of chunks) {
    await speak(c, { rate: 0.7, pitch: 1.2 });
    await new Promise((r) => setTimeout(r, 120));
  }
  await new Promise((r) => setTimeout(r, 200));
  await speak(word, { rate: 0.9, pitch: 1.15 });
}

// Simple tone-based success / fail feedback using WebAudio (no external files).
let audioCtx: AudioContext | null = null;
function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    try {
      const W = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const Ctx = W.AudioContext || W.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    } catch {
      /* ignore */
    }
  }
  return audioCtx;
}

function playTone(freq: number, duration = 0.2, when = 0, type: OscillatorType = "sine", gain = 0.2) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  osc.connect(g).connect(ctx.destination);
  const start = ctx.currentTime + when;
  osc.start(start);
  g.gain.setValueAtTime(gain, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.stop(start + duration + 0.02);
}

export function playSuccess() {
  // Major arpeggio C E G C
  playTone(523.25, 0.16, 0, "triangle", 0.25);
  playTone(659.25, 0.16, 0.14, "triangle", 0.25);
  playTone(783.99, 0.16, 0.28, "triangle", 0.25);
  playTone(1046.5, 0.3, 0.42, "triangle", 0.3);
}

export function playWoohoo() {
  playTone(523.25, 0.15, 0, "sine", 0.28);
  playTone(659.25, 0.15, 0.15, "sine", 0.28);
  playTone(783.99, 0.15, 0.3, "sine", 0.28);
  playTone(987.77, 0.15, 0.45, "sine", 0.28);
  playTone(1318.51, 0.4, 0.6, "triangle", 0.3);
}

export function playOops() {
  playTone(330, 0.2, 0, "sine", 0.2);
  playTone(262, 0.3, 0.18, "sine", 0.2);
}

export function playClick() {
  playTone(660, 0.06, 0, "square", 0.08);
}
