// Web Speech API wrapper with smart voice selection + WebAudio SFX.
//
// Strategy for "friendly and natural":
// 1. Score every available English voice and pick the highest-scoring one.
//    Heavy bonus for iOS "Siri" voices, "(Enhanced)" / "(Premium)" / Neural /
//    Wavenet / Studio variants, and known kid-friendly female voice names
//    (Samantha, Ava, Allison, Karen, Serena, Zoe, Jenny, Aria, etc.).
// 2. Default rate = 0.92 (slightly unhurried, easier to follow).
// 3. Default pitch = 1.1 (warm female tone, not cartoony).
// 4. Defaults are configurable via setVoiceDefaults so the parent's settings
//    slider actually takes effect.

let cachedVoices: SpeechSynthesisVoice[] | null = null;
let voiceListenerAttached = false;

// Runtime-configurable defaults. Updated by the app from parent settings.
let defaultRate = 0.92;
let defaultPitch = 1.1;
let preferredVoiceName: string | null = null;

export interface VoiceDefaults {
  rate?: number;
  pitch?: number;
  /** Pass null to clear the override; pass a specific voice.name to pin it. */
  voiceName?: string | null;
}

export function setVoiceDefaults(opts: VoiceDefaults) {
  if (opts.rate !== undefined) defaultRate = Math.max(0.5, Math.min(2, opts.rate));
  if (opts.pitch !== undefined) defaultPitch = Math.max(0.5, Math.min(2, opts.pitch));
  if (opts.voiceName !== undefined) preferredVoiceName = opts.voiceName;
}

function attachVoiceListener() {
  if (voiceListenerAttached) return;
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.addEventListener("voiceschanged", () => {
      cachedVoices = window.speechSynthesis.getVoices();
    });
    voiceListenerAttached = true;
  } catch {
    /* ignore */
  }
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve([]);
      return;
    }
    attachVoiceListener();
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
    // Fallback: some browsers never fire voiceschanged
    setTimeout(() => {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length) {
        cachedVoices = v;
        resolve(v);
      } else {
        resolve([]);
      }
    }, 1200);
  });
}

/** Score a voice for "friendly and natural" for a 1st-grader. Higher = better. */
function scoreVoice(v: SpeechSynthesisVoice): number {
  const name = (v.name || "").toLowerCase();
  const lang = (v.lang || "").toLowerCase().replace("_", "-");

  // Only consider English voices at all.
  if (!lang.startsWith("en")) return -9999;

  let score = 0;

  // Language preference: en-US > en-GB > en-AU/CA/IE/… > other en
  if (lang.startsWith("en-us")) score += 40;
  else if (lang.startsWith("en-gb")) score += 15;
  else if (/^en-(au|ca|ie|nz|za|in)/.test(lang)) score += 10;
  else score += 5;

  // Quality markers — these are the biggest wins when they're present
  if (/\bsiri\b/.test(name)) score += 120; // iOS/macOS modern Siri voices
  if (/\(enhanced\)|\benhanced\b/.test(name)) score += 85;
  if (/\(premium\)|\bpremium\b/.test(name)) score += 85;
  if (/\bneural\b|\bneural2\b/.test(name)) score += 75;
  if (/wavenet|journey|studio|polyglot/.test(name)) score += 70;
  if (/\bnatural\b/.test(name)) score += 55;

  // Known friendly female voice names (kids engage well with these)
  const friendly: Array<[RegExp, number]> = [
    [/\bsamantha\b/, 55],
    [/\bava\b/, 60],
    [/\ballison\b/, 55],
    [/\bkaren\b/, 50],
    [/\bserena\b/, 50],
    [/\bzoe\b/, 55],
    [/\btessa\b/, 45],
    [/\bmoira\b/, 45],
    [/\bsusan\b/, 45],
    [/\bvictoria\b/, 45],
    [/\bjenny\b/, 55],
    [/\baria\b/, 55],
    [/\bzira\b/, 40],
    [/\bnanny\b/, 30],
    [/\bkate\b/, 40],
    [/\bfiona\b/, 40],
  ];
  for (const [re, pts] of friendly) {
    if (re.test(name)) {
      score += pts;
      break;
    }
  }

  // Google voices
  if (/\bgoogle\b.*\ben.*us\b.*\bfemale\b/.test(name)) score += 55;
  if (/\bgoogle\b.*\bus\b.*english/.test(name)) score += 45;
  if (/\bgoogle\b.*uk.*english.*female/.test(name)) score += 35;

  // Microsoft voices (Edge / Windows)
  if (/microsoft.*(jenny|aria|zira|sara|michelle)/.test(name)) score += 50;

  // Slight boost for locally-installed voices (no network latency, no clipping)
  if (v.localService) score += 10;

  // Penalties for masculine defaults, novelty voices, or known robotic ones
  if (/^alex$|^fred$|^daniel$|^tom$|^oliver$|^arthur$|^thomas$/.test(name.trim())) score -= 25;
  if (/microsoft.*(david|mark|guy|brandon|christopher)/.test(name)) score -= 15;
  if (/novelty|whisper|bahh|trinoids|zarvox|deranged|bells|bubbles|cellos|hysterical|princess|ralph|boing|bad news|good news/.test(name)) {
    score -= 500; // macOS joke / novelty voices
  }

  return score;
}

function pickKidVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;

  // Explicit user preference wins if the voice still exists
  if (preferredVoiceName) {
    const match = voices.find((v) => v.name === preferredVoiceName);
    if (match) return match;
  }

  // Otherwise pick the highest-scoring English voice
  let best: { voice: SpeechSynthesisVoice; score: number } | null = null;
  for (const v of voices) {
    const s = scoreVoice(v);
    if (s <= -9000) continue;
    if (!best || s > best.score) best = { voice: v, score: s };
  }
  return best?.voice;
}

/** Returns English voices sorted best-first. Useful for a parent picker. */
export function listFriendlyVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  attachVoiceListener();
  const v = cachedVoices ?? window.speechSynthesis.getVoices();
  cachedVoices = v;
  return v
    .filter((x) => (x.lang || "").toLowerCase().startsWith("en"))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));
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
      utter.rate = opts.rate ?? defaultRate;
      utter.pitch = opts.pitch ?? defaultPitch;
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

/**
 * Phoneme → phonetic pronunciation hints that coax the TTS engine into
 * producing the *sound* of a letter (the way a phonics teacher pronounces
 * it in isolation) rather than the letter's NAME.
 *
 *   c  → "cuh"   (not "see")
 *   a  → "aah"   (short a, as in "cat")
 *   t  → "tuh"   (not "tee")
 *   sh → "shuh"  (the /ʃ/ sound)
 *   ch → "chuh"  (the /tʃ/ sound)
 *   th → "thuh"  (the /θ/ sound)
 *   ee → "eee"   (long e)
 *
 * Every consonant and digraph uses the "[sound]uh" pattern because it's
 * the only spelling the Web Speech API reliably pronounces as a phoneme
 * + schwa across every voice (Siri, Google, Microsoft, etc.). Doubled
 * letters (sss, mmm, fff) sometimes get mis-read as letter names on
 * certain voices — "[sound]uh" never does.
 */
const PHONEME_SOUND: Record<string, string> = {
  // Consonants — consistent "[letter]uh" pattern
  b: "buh",
  c: "cuh",
  d: "duh",
  f: "fuh",
  g: "guh",
  h: "huh",
  j: "juh",
  k: "kuh",
  l: "luh",
  m: "muh",
  n: "nuh",
  p: "puh",
  q: "kwuh",
  r: "ruh",
  s: "suh",
  t: "tuh",
  v: "vuh",
  w: "wuh",
  x: "ksuh",
  y: "yuh",
  z: "zuh",

  // Short vowels (elongated spellings nudge TTS toward the short-vowel pronunciation)
  a: "aah",
  e: "ehh",
  i: "ihh",
  o: "ahh",
  u: "uhh",

  // Digraphs — same "[sound]uh" pattern so they play back reliably
  sh: "shuh",
  ch: "chuh",
  th: "thuh",
  wh: "wuh",
  ph: "fuh",
  ng: "nnguh",
  ck: "kuh",
  qu: "kwuh",

  // Vowel teams (long vowel sounds)
  ai: "ay",
  ay: "ay",
  ee: "eee",
  ea: "eee",
  oa: "oh",
  oo: "ooh",
  ou: "ow",
  ow: "ow",
  oi: "oy",
  oy: "oy",
  ie: "eye",
  igh: "eye",
};

/**
 * Returns the phonetic sounding-out string for a phoneme chunk.
 * Falls back to the chunk itself if no mapping exists.
 */
export function sayChunk(chunk: string): string {
  return PHONEME_SOUND[chunk.toLowerCase()] ?? chunk;
}

export async function soundOut(word: string): Promise<void> {
  const chunks = phonemize(word);
  for (const c of chunks) {
    await speak(sayChunk(c), { rate: defaultRate - 0.05, pitch: defaultPitch + 0.05 });
    await new Promise((r) => setTimeout(r, 180));
  }
  await new Promise((r) => setTimeout(r, 220));
  await speak(word, { rate: defaultRate, pitch: defaultPitch });
}

// -----------------------------------------------------------------
// WebAudio tones for success / fail feedback (no external files)
// -----------------------------------------------------------------
let audioCtx: AudioContext | null = null;
function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    try {
      const W = window as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const Ctx = W.AudioContext || W.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    } catch {
      /* ignore */
    }
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration = 0.2,
  when = 0,
  type: OscillatorType = "sine",
  gain = 0.2
) {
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
