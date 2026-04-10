# Prompt: Build an Interactive 1st Grade Spelling Practice Dashboard

## Role
You are a senior full-stack engineer and children's educational UX designer. Build a kid-friendly, interactive spelling practice dashboard for a 1st grade student (age ~6-7) with a separate parent portal. The UI must be large, colorful, encouraging, and readable for early readers. The parent portal must be clean, data-focused, and protected by a PIN.

## Goals
Build a web application that helps a 1st grader:
1. Practice a weekly spelling list that is ingested from a photo of the list she brings home from school.
2. Type each word, be graded instantly, and be required to redo any word she misses until she spells it correctly.
3. Tap any word to hear it pronounced aloud and sounded out phonetically (letter-by-letter and by phoneme).
4. Practice using multiple proven learning modalities (not just typing).
5. Earn points and rewards for correct spelling and for real-world test grades a parent enters.

And helps a parent:
6. Log into a parent view (PIN protected) to verify practice is happening.
7. See a report of which words the child is struggling with.
8. Manually enter the child's graded spelling test score so rewards can be unlocked.

---

## Functional Requirements

### 1. Spelling List Ingestion (Photo → List)
- Provide an "Add This Week's Words" flow where a parent (or child with help) can upload or take a photo of the printed spelling list.
- Use OCR (e.g., Tesseract.js in the browser, or a server-side call to an OCR API such as Google Cloud Vision / AWS Textract / Anthropic Claude vision) to extract words from the image.
- After extraction, show the parsed words in an editable list so the parent can correct OCR mistakes, remove non-word tokens (numbers, headings like "Week 12", "Name:"), and confirm the final list before saving.
- Save the list with a label (e.g., "Week of April 14") and mark it as the active list.
- Allow multiple historical lists to be stored and re-practiced.

### 2. Kid Dashboard (Main View)
The child's home screen should show:
- A big friendly greeting with her name and a cartoon mascot.
- The current week's word list as large tappable cards.
- Her current point total displayed as a star/coin counter.
- Big buttons for each practice mode:
  - **Listen & Read** (tap a word to hear it)
  - **Spell It!** (typing practice with grading)
  - **Sound It Out** (phonics mode)
  - **Word Games** (matching, scrambled letters, etc.)
- A progress bar for today showing how many words she has practiced.

### 3. Listen & Read Mode
- Display each word as a large card.
- When she taps a word:
  - Use the Web Speech API (`SpeechSynthesis`) to say the word aloud at a slow, clear pace (rate ~0.8, child-friendly voice if available).
  - Then sound it out: say each phoneme/letter with a short pause, then repeat the full word.
  - Animate the letters lighting up one by one as each sound is spoken.
- Provide a "Say It Again" button and a "Slower" button.
- Optionally show a simple sentence using the word (can be generated or stored).

### 4. Spell It! Mode (Graded Typing Practice)
- Present one word at a time.
- The app speaks the word aloud (Web Speech API) and optionally reads a sentence with the word.
- The child types the word into a large, spacious input field with oversized font.
- On submit (Enter key or a big green "Check" button):
  - **Correct:** Happy animation, success sound, confetti, +10 points, move to next word.
  - **Incorrect:** Gentle "Try again!" feedback, play the word again, show the correct letters she got right in green and wrong in red, keep the word in the queue. She MUST re-attempt it. After two misses, reveal the word, have her type it while looking at it (copy mode), then hide it and have her type it from memory again before marking it done.
- Track every attempt (correct, incorrect, time taken) and save to her practice log.
- At the end of the session, show a cheerful summary: words mastered, words still tricky, points earned.

### 5. Sound It Out Mode (Phonics)
- For each word, break it into phonemes (you may use a simple phoneme dictionary, CMU Pronouncing Dictionary data, or hard-coded mappings for the current list).
- Display the word with each phoneme group color-coded (e.g., "c-a-t" as three blocks).
- Tap any block to hear just that sound.
- Tap the whole word to hear it blended.
- Include a "Blend It!" animation that slides the phonemes together while the audio plays.

### 6. Additional Learning Patterns (Word Games)
Include at least three of the following mini-games to reinforce learning:
- **Scrambled Letters:** Letters appear jumbled as draggable tiles; she drags them in order to spell the word. Audio hint available.
- **Missing Letter:** A word appears with one or two letters missing; she types or taps to fill them in.
- **Matching:** Match spoken word (audio) to the written word from a set of 4.
- **Trace the Word:** She drags her finger/mouse along letter outlines to trace the word (canvas-based).
- **Rainbow Write:** She types the word three times in three different colors (classic 1st grade practice).
- **Word Hunt:** The target word is hidden among similar-looking distractor words; she taps the correct one.

### 7. Points & Rewards System
- +10 points for a word spelled correctly on the first try.
- +5 points for a word spelled correctly after a retry.
- +2 points for completing a game round.
- Bonus points for manually entered real-world test grades:
  - 100% → +50 points
  - 90-99% → +30 points
  - 80-89% → +15 points
  - Below 80% → +5 points (participation)
- Display points prominently. Show milestone badges (e.g., 100 points = Gold Star, 250 = Super Speller, 500 = Spelling Champion).
- Allow the parent to define custom rewards in the parent portal (e.g., "Ice cream at 200 points") and mark them redeemed.

### 8. Parent Portal (PIN Protected)
- A "Parent" button on the main screen opens a PIN entry (4-digit). PIN is set on first run and stored hashed.
- Parent portal includes:
  - **Overview:** Current week's list, total practice sessions this week, minutes practiced, current point balance.
  - **Word Mastery Report:** Table showing each word with columns: attempts, correct %, avg time, last practiced, status (Mastered / Practicing / Struggling). Sort by "needs work" by default.
  - **Session History:** List of recent practice sessions with date, mode, duration, accuracy.
  - **Manual Test Grade Entry:** Form to enter a spelling test date, list name, and score (e.g., 18/20 or 90%). Awards bonus points automatically.
  - **Rewards Manager:** Create, edit, and mark rewards as redeemed.
  - **List Management:** Upload new lists via photo, edit past lists, switch the active list.
  - **Settings:** Change PIN, change child name/avatar, reset points (with confirmation), adjust speech rate and voice.

### 9. Struggle Detection
A word is flagged as "Struggling" if accuracy is below 60% across 3+ attempts, "Practicing" if 60-85%, "Mastered" at 85%+ with at least 4 attempts. Struggling words should be automatically weighted more often in random practice queues.

---

## Design & UX Requirements
- **Kid side:** Rounded, oversized buttons (min 64px tap targets). Bright but not overwhelming palette. Large comic-style sans-serif font (e.g., "Andika", "Comic Neue", or "Fredoka"). Smooth animations. Every interaction has audio feedback. No text walls — icons + short labels. Celebrate every success.
- **Parent side:** Clean, data-first, muted colors, tables and charts, standard sans-serif.
- Fully responsive; must work on a tablet (primary use case) and on a laptop.
- Accessibility: keyboard navigable, ARIA labels, high contrast mode available.

## Tech Stack (recommended, adjust if needed)
- **Frontend:** React + Vite + TypeScript, TailwindCSS, Framer Motion for animations.
- **Audio:** Web Speech API (`window.speechSynthesis`) for TTS — no backend audio needed.
- **OCR:** Tesseract.js for a fully client-side option, or swap in a server-side vision API call if accuracy is poor.
- **State / Storage:** Start with `localStorage` or IndexedDB (via Dexie) so it runs with zero backend. Structure the data layer so it can be swapped to Supabase/Firebase later without rewriting UI.
- **Charts:** Recharts for the parent mastery report.
- **Routing:** React Router with `/`, `/practice/:mode`, `/parent` (PIN gated).
- **PIN:** Stored as a SHA-256 hash in localStorage. Never plaintext.

## Data Model (sketch)
```ts
type Word = { id: string; text: string; listId: string; phonemes?: string[] };
type WordList = { id: string; label: string; createdAt: string; active: boolean; words: Word[] };
type Attempt = { id: string; wordId: string; mode: string; correct: boolean; typed?: string; durationMs: number; timestamp: string };
type Session = { id: string; startedAt: string; endedAt: string; mode: string; wordIds: string[] };
type TestGrade = { id: string; listId: string; date: string; scorePct: number; pointsAwarded: number };
type Reward = { id: string; label: string; costPoints: number; redeemedAt?: string };
type ChildProfile = { name: string; avatar: string; points: number };
type ParentSettings = { pinHash: string; speechRate: number; voiceURI?: string };
```

## Deliverables
1. A working web app runnable with `npm install && npm run dev`.
2. README explaining how to add a spelling list, how to set the parent PIN, and how each mode works.
3. Seed data: a sample 1st grade list (e.g., `cat, dog, run, jump, play, the, and, was, said, with`) so the app is usable immediately without OCR.
4. All the features above working end to end, on a tablet-sized viewport.

## Nice-to-haves (only if time allows)
- Streak tracking ("You practiced 5 days in a row!").
- Printable weekly progress report (PDF).
- Offline-first PWA install.
- Voice input mode: she says the word and speech recognition checks it (secondary, typing is primary).
- Multi-child profiles.

## Constraints
- No ads, no external accounts required for the child.
- All child-visible text must be age-appropriate for a 1st grader.
- Never show the correct spelling before she has had at least one honest attempt on a fresh word.
- Parent PIN must gate every parent-only action.

Build it step by step. Start with the data layer + word list ingestion, then the Spell It! mode (core feature), then Listen & Read, then Sound It Out, then games, then the parent portal, then polish and animations.
