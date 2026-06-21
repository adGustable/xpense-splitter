import { useRef, useState } from 'react';
import { recognizeImage, extractTotal, extractDescription } from '../lib/ocr';
import { useHints } from '../context/HintsContext';

interface Props {
  onFill: (description: string, amount: number) => void;
}

type ScanState =
  | { status: 'idle' }
  | { status: 'processing'; step: string }
  | { status: 'success'; description: string; amount: number }
  | { status: 'error' };

export function ReceiptScanner({ onFill }: Props) {
  const [scan, setScan] = useState<ScanState>({ status: 'idle' });
  const inputRef = useRef<HTMLInputElement>(null);
  const hintsEnabled = useHints();

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = ''; // allow re-selecting the same file

    setScan({ status: 'processing', step: 'Starting up...' });

    try {
      const text = await recognizeImage(file, (step) =>
        setScan({ status: 'processing', step })
      );

      const amount = extractTotal(text);
      if (amount === null) {
        setScan({ status: 'error' });
        return;
      }

      setScan({ status: 'success', description: extractDescription(text), amount });
    } catch {
      setScan({ status: 'error' });
    }
  }

  if (scan.status === 'idle') {
    return (
      <>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFile}
        />
        <div className="relative group">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full rounded-lg border border-dashed border-gray-300 dark:border-gray-600 py-2 text-sm text-gray-500 dark:text-gray-400 hover:border-indigo-400 hover:text-indigo-500 dark:hover:border-indigo-500 dark:hover:text-indigo-400 transition-colors"
          >
            📷 Scan Receipt
          </button>
          {hintsEnabled && (
            <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 z-20 mb-2 w-64 rounded-lg bg-gray-800 px-3 py-2 text-xs leading-relaxed text-gray-100 opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
              Upload a receipt photo to automatically fill the description and amount.
              <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800" />
            </div>
          )}
        </div>
      </>
    );
  }

  if (scan.status === 'processing') {
    return (
      <div className="rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 px-4 py-3 space-y-1">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
          📷 Processing receipt...
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500">{scan.step}</p>
      </div>
    );
  }

  if (scan.status === 'error') {
    return (
      <div className="rounded-lg border border-red-100 dark:border-red-800/50 bg-red-50 dark:bg-red-900/20 px-4 py-3 space-y-2">
        <p className="text-sm font-medium text-red-600 dark:text-red-400">
          Couldn't read the receipt. Please enter the expense manually.
        </p>
        <button
          type="button"
          onClick={() => setScan({ status: 'idle' })}
          className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          Try another image →
        </button>
      </div>
    );
  }

  // success
  return (
    <div className="rounded-lg border border-indigo-100 dark:border-indigo-800/50 bg-indigo-50 dark:bg-indigo-900/20 px-4 py-3 space-y-2">
      <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
        ✓ Receipt scanned
      </p>
      <div className="text-xs text-gray-600 dark:text-gray-300 space-y-0.5">
        <p>
          <span className="text-gray-400 dark:text-gray-500">Description: </span>
          {scan.description}
        </p>
        <p>
          <span className="text-gray-400 dark:text-gray-500">Amount: </span>
          ${scan.amount.toFixed(2)}
        </p>
      </div>
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={() => { onFill(scan.description, scan.amount); setScan({ status: 'idle' }); }}
          className="flex-1 rounded-lg bg-indigo-600 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          Use Values
        </button>
        <button
          type="button"
          onClick={() => setScan({ status: 'idle' })}
          className="flex-1 rounded-lg border border-gray-200 dark:border-gray-600 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
