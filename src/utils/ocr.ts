import Tesseract from "tesseract.js";

export interface OcrResult {
  rawText: string;
  words: string[];
}

/**
 * Run Tesseract.js OCR on an image File/Blob, then extract candidate
 * spelling words. Filters out numbers, punctuation, and obvious noise.
 */
export async function runOcr(
  file: File | Blob,
  onProgress?: (pct: number) => void
): Promise<OcrResult> {
  const { data } = await Tesseract.recognize(file, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text" && onProgress) {
        onProgress(Math.round(m.progress * 100));
      }
    },
  });
  const rawText = data.text || "";
  const words = extractWords(rawText);
  return { rawText, words };
}

export function extractWords(text: string): string[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const tokens: string[] = [];
  for (const line of lines) {
    // Split by whitespace, commas, semicolons, numbering
    const parts = line.split(/[\s,;:\t]+/).map((p) => p.trim());
    for (const p of parts) {
      // Strip numbering like "1.", "1)", leading hyphens, bullets
      const cleaned = p.replace(/^[\d]+[.)\-]?/, "").replace(/^[-•*]+/, "").trim();
      // Keep only letters / apostrophes
      const onlyLetters = cleaned.replace(/[^A-Za-z']/g, "");
      if (onlyLetters.length < 2) continue;
      if (onlyLetters.length > 20) continue;
      tokens.push(onlyLetters.toLowerCase());
    }
  }
  // De-dupe while preserving order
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
