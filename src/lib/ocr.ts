import { createWorker, OEM } from 'tesseract.js';

export type ProgressCallback = (step: string) => void;

const STATUS_LABELS: Record<string, string> = {
  'loading tesseract core': 'Loading OCR engine...',
  'initializing tesseract': 'Initialising...',
  'loading language traineddata': 'Loading language data...',
  'initializing api': 'Starting up...',
  'recognizing text': 'Extracting text...',
};

export async function recognizeImage(
  image: File,
  onProgress?: ProgressCallback,
): Promise<string> {
  const worker = await createWorker('eng', OEM.LSTM_ONLY, {
    logger: (m: { status: string }) => {
      onProgress?.(STATUS_LABELS[m.status] ?? 'Processing...');
    },
  });

  try {
    const { data: { text } } = await worker.recognize(image);
    return text;
  } finally {
    await worker.terminate();
  }
}

// Scan from the bottom of the receipt — totals always appear near the end.
// Each keyword list entry is tried in priority order; the first match wins.
const TOTAL_KEYWORDS = [
  /grand\s+total/i,
  /total\s+due/i,
  /amount\s+due/i,
  /balance\s+due/i,
  /total\s+amount/i,
  /\btotal\b/i,
];

// Handles: $12.50  12.50  1,234.56  $1,234.56
const AMOUNT_RE = /\$?\s*(\d{1,3}(?:,\d{3})*\.\d{2}|\d+\.\d{2})/;

export function extractTotal(text: string): number | null {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  for (const keyword of TOTAL_KEYWORDS) {
    for (let i = lines.length - 1; i >= 0; i--) {
      if (!keyword.test(lines[i])) continue;
      // Amount can appear on the same line or the line immediately after
      const candidate = [lines[i], lines[i + 1] ?? ''].join(' ');
      const match = candidate.match(AMOUNT_RE);
      if (match) {
        const value = parseFloat(match[1].replace(/,/g, ''));
        if (!isNaN(value) && value > 0) return value;
      }
    }
  }

  return null;
}

export function extractDescription(text: string): string {
  // The first line with meaningful text is usually the store/merchant name
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 2 && /[a-zA-Z]/.test(l));

  return lines[0] ?? 'Receipt';
}
