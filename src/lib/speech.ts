// Web Speech API wrapper

let cachedVoice: SpeechSynthesisVoice | null = null;

function pickVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  const prefs = [
    /samantha/i,
    /karen/i,
    /google us english/i,
    /female/i,
    /en[-_]us/i,
    /english/i,
  ];
  for (const p of prefs) {
    const v = voices.find((vv) => p.test(vv.name) || p.test(vv.lang));
    if (v) {
      cachedVoice = v;
      return v;
    }
  }
  cachedVoice = voices[0];
  return cachedVoice;
}

// Warm up voices (Chrome loads them async)
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = null;
    pickVoice();
  };
}

export function speak(text: string, rate = 0.85): void {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = rate;
  u.pitch = 1.1;
  const v = pickVoice();
  if (v) u.voice = v;
  window.speechSynthesis.speak(u);
}

function speakAsync(text: string, rate: number): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    u.pitch = 1.1;
    const v = pickVoice();
    if (v) u.voice = v;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

const LETTER_SAY: Record<string, string> = {
  a: 'ay', b: 'bee', c: 'see', d: 'dee', e: 'ee', f: 'eff', g: 'jee',
  h: 'aitch', i: 'eye', j: 'jay', k: 'kay', l: 'ell', m: 'em', n: 'en',
  o: 'oh', p: 'pee', q: 'cue', r: 'arr', s: 'ess', t: 'tee', u: 'you',
  v: 'vee', w: 'double you', x: 'ex', y: 'why', z: 'zee',
};

export async function speakLettersOf(text: string, rate = 0.7): Promise<void> {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  for (const ch of text.toLowerCase()) {
    if (!/[a-z]/.test(ch)) continue;
    await speakAsync(LETTER_SAY[ch] ?? ch, rate);
    await new Promise((r) => setTimeout(r, 180));
  }
}

export async function soundOut(text: string, rate = 0.8): Promise<void> {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  await speakAsync(text, rate);
  await new Promise((r) => setTimeout(r, 600));
  await speakLettersOf(text, rate - 0.05);
  await new Promise((r) => setTimeout(r, 400));
  await speakAsync(text, rate);
}

export function stopSpeaking(): void {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
