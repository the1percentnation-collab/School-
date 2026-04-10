# Spelling Stars ⭐

A warm, colorful, kid-friendly **spelling practice dashboard** designed for
first graders. A parent can snap a photo of the weekly spelling list, and the
child gets a playful set of activities to practice: typing practice, reading
cards, six mini-games, points, badges, and a rewards store.

Built as a single, complete, offline-capable web app with React + TypeScript +
Tailwind + Zustand, OCR via Tesseract.js, and speech via the browser's Web
Speech API (no external services required).

---

## ✨ Features

### For the child
- **Home screen** with big, playful buttons: Practice, Read, Games, My Points.
- **Practice Mode** — one word at a time, “Hear the Word” and “Sound It Out”
  buttons, live letter-by-letter feedback, celebration animations and success
  sound on correct, gentle retry on wrong. After 2 wrong tries the correct
  spelling is shown briefly, then cleared so the child tries again from memory.
- **Reading Mode** — large tappable word cards with emoji illustrations;
  taps speak the word, offer “Sound it out,” and use it in a sentence.
- **Mini-games menu** (six rotating games):
  - **Missing Letter** — find the letter that's gone.
  - **Word Scramble** — tap letters in order to unscramble.
  - **Match the Word** — hear a word, pick the right card.
  - **Rainbow Write** — every letter shows in a different color.
  - **Trace the Word** — type over a dotted version.
  - **Spelling Bee** — 60-second timed round.
- **Points, badges & rewards store** — earn points for each correct spelling,
  streak bonuses, badges for milestones, and a parent-configurable rewards
  store where points can be redeemed.

### For the parent (PIN-protected)
- **Add a list from a photo** — OCR via Tesseract.js; editable review screen
  to fix any mis-read words before saving.
- **Manage lists** — add, edit, delete, and set the active list.
- **Progress report**:
  - Words mastered vs. struggling.
  - Per-word stats (attempts, accuracy, first-try, time spent).
  - Top 5 words to work on.
  - Weekly chart of practice time per day.
- **Test grade entry** — enter the Friday test score (e.g. 18/20); 90%+ earns
  bonus points automatically.
- **Rewards configuration** — define items and point costs.
- **Export** — download a CSV of per-word stats, or a printable HTML report
  (use the browser’s “Save as PDF” dialog).
- **Settings** — change the parent PIN, toggle a dyslexia-friendly font,
  adjust the text-to-speech rate, or reset all data.

### Accessibility
- Large tap targets (all primary buttons ≥ 56 px tall).
- High-contrast text, bright color palette.
- Optional OpenDyslexic font.
- No timed penalties in Practice Mode.
- Fully keyboard-operable inputs; screen-reader friendly labels and
  `aria-live` feedback.

---

## 🚀 Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173 in a browser (tablet is the primary target,
desktop works too).

To build a production bundle:

```bash
npm run build
npm run preview
```

### Tech stack
- **React 18** + **TypeScript**
- **Vite** dev/build
- **Tailwind CSS** with a custom kid-friendly palette & animations
- **Zustand** (+ `persist`) state store → `localStorage`
- **Tesseract.js** in-browser OCR
- **Web Speech API** (`speechSynthesis`) for word pronunciation
- **WebAudio** tones for success / oops sound effects

---

## 🧒 First run

The app ships with a **sample 10-word first-grade list** so it's usable
immediately — no setup required:

```
cat, dog, sun, run, fun, big, red, jump, tree, fish
```

Just open the app and tap **Practice** to get started.

---

## 👪 Adding a new spelling list

1. From the Home screen, tap **Parent Mode** (bottom of the page).
2. Enter the parent PIN (default: `1234`).
3. Tap **Add List**, then:
   - Choose **Take / upload a photo** to snap a photo of the worksheet, **or**
   - Tap **Type the words manually** if you don't have a photo.
4. On the review screen, fix any OCR typos, add/remove words, give the list a
   friendly label (default is “Week of …”), then tap **Save list**.
5. The saved list is automatically set as the active one, so the child sees it
   the next time they open Practice.

Old lists are retained — manage them from **Parent Mode → Lists**.

---

## 🔒 Setting / changing the parent PIN

- Default PIN: **`1234`**.
- From **Parent Mode → Settings → Parent PIN**, type a new 4–6 digit PIN and
  tap **Save PIN**.
- PINs are stored in `localStorage` only and never leave the device.

---

## 🎁 Rewards

Default starter rewards (editable in Parent Mode → Rewards):

| Reward | Cost |
| --- | --- |
| 15 min extra play time | 50 |
| Pick the bedtime story | 75 |
| Ice cream treat | 100 |
| 30 min extra screen time | 150 |
| Trip to the park | 250 |
| Small toy | 400 |

Point values:
- Correct on first try: **+10**
- Correct on second try: **+5**
- Correct after hint: **+2**
- Every 5-day streak: **+20 bonus**
- Spelling Bee: **+2 per word**
- Test grade ≥100% / ≥90% / ≥80% / else: **+100 / +60 / +30 / +10**

---

## 🗂 Project structure

```
src/
├── App.tsx                 # top-level view router
├── main.tsx                # React entry
├── index.css               # Tailwind + kid-friendly component styles
├── types.ts                # TS types
├── store/
│   └── useStore.ts         # Zustand store (localStorage persisted)
├── utils/
│   ├── speech.ts           # Web Speech + WebAudio helpers
│   ├── ocr.ts              # Tesseract.js wrapper + word extraction
│   ├── grading.ts          # attempt grading + scramble
│   └── emoji.ts            # word→emoji + sample sentences
└── components/
    ├── Home.tsx
    ├── PracticeMode.tsx
    ├── ReadingMode.tsx
    ├── GamesMenu.tsx
    ├── RewardsStore.tsx
    ├── common/
    │   ├── BigButton.tsx
    │   ├── TopBar.tsx
    │   └── Confetti.tsx
    ├── games/
    │   ├── MissingLetter.tsx
    │   ├── WordScramble.tsx
    │   ├── MatchTheWord.tsx
    │   ├── RainbowWrite.tsx
    │   ├── TraceTheWord.tsx
    │   └── SpellingBee.tsx
    └── parent/
        ├── ParentLogin.tsx
        ├── ParentDashboard.tsx
        ├── ParentUpload.tsx
        ├── ParentReview.tsx
        ├── ParentLists.tsx
        ├── ParentProgress.tsx
        ├── ParentRewards.tsx
        └── ParentGrades.tsx
```

---

## 🔐 Data & privacy

- All data (lists, word stats, points, badges, settings, PIN) is stored in
  **localStorage on the device**. Nothing is sent anywhere.
- OCR runs **entirely in the browser** via Tesseract.js.
- Speech runs entirely in the browser via the Web Speech API.
- To reset, use **Parent Mode → Settings → Reset all data**.

Enjoy — and happy spelling! 🌟
