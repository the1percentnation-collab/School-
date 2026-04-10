# Super Speller — 1st Grade Spelling Dashboard

An interactive, kid-friendly web app that helps a 1st grader practice weekly
spelling words, with a parent portal for monitoring progress, managing rewards,
and ingesting word lists from a photo.

## Features

### For the child
- Big, colorful home screen with 4 practice modes
- **Spell It!** — hear each word, type it, get graded instantly. Words she
  misses stay in the queue until she spells them right. After two misses she
  enters a copy-then-memory drill: see the word, copy it, then spell it again
  from memory
- **Listen & Read** — tap any word card to hear it pronounced, and "Slow" to
  hear it sounded out letter by letter with letter-by-letter highlighting
- **Sound It Out** — phonics mode that breaks each word into color-coded
  phoneme chunks (digraphs like `sh`, `th`, `ch` and vowel teams like `ea`,
  `ow`). Tap a chunk to hear its sound, or "Blend It Together" to hear the
  whole word
- **Word Games** — Scrambled Letters, Missing Letter, and Listen & Match
- Points system with confetti celebrations

### For the parent (PIN protected)
- **Overview** dashboard: points, active list, today's and this-week's practice
- **Word Report** table: per-word accuracy, attempt counts, mastery status
  (`struggling` / `practicing` / `mastered` / `new`), sorted by which words
  need the most work
- **Test Grades** entry: type in a real spelling-test score; points are
  automatically awarded (100% → +50, 90–99 → +30, 80–89 → +15, below 80 → +5)
- **Rewards** manager: define custom rewards ("Ice Cream Trip", etc.) with a
  point cost, redeem when earned
- **Spelling Lists** manager: **take or upload a photo of this week's word
  list** — the app runs client-side OCR (Tesseract.js), parses out the words,
  and lets you review/edit before saving. Or enter words manually
- **Settings**: child's name, PIN change, speech rate, reset points, clear
  history

## Points & Rewards
- +10 for spelling a word right on the first try
- +5 for spelling it right after a retry or on the copy-then-memory drill
- +2 per word game round won
- Bonus points awarded for manually-entered test grades

## Privacy
- 100% client-side: all data lives in `localStorage` in your browser, nothing
  leaves the device
- Parent PIN is stored as a SHA-256 hash (never plaintext)
- No accounts, no tracking, no ads

## Tech
- Vite + React + TypeScript
- TailwindCSS for styling
- Tesseract.js for in-browser OCR
- Web Speech API (`speechSynthesis`) for text-to-speech

## Getting Started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173). The app ships
with a starter word list so you can try every mode immediately.

### First run
1. Click **Parent** in the top right
2. Set a 4-digit PIN
3. Go to **Spelling Lists → Add New List**
4. Either take a photo of your child's printed list, or type the words in
5. Set her name in **Settings**
6. Hand the tablet to her and let her practice!

## Build for production
```bash
npm run build
npm run preview
```

## Notes on speech
The app uses the browser's built-in speech synthesis. Voice quality depends on
your OS — macOS/iOS voices (Samantha, Karen) tend to sound best for kids.
You can adjust the speech rate in Parent → Settings.

## Notes on OCR
The photo-to-word-list pipeline uses Tesseract.js running fully in the browser.
For best results:
- Lay the list flat, well lit, with minimal shadow
- Crop out the teacher's name, date, and any extra text before uploading
- After extraction, you can edit or remove any misread words

If OCR struggles, click **Type Manually** and paste or type the words.
