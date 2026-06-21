import type { HistoryEntry } from '../types';

interface Props {
  history: HistoryEntry[];
  onToggleCompleted: (id: string) => void;
  onRemove: (id: string) => void;
}

function formatAmount(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function HistoryPanel({ history, onToggleCompleted, onRemove }: Props) {
  if (history.length === 0) {
    return (
      <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">History</h2>
        <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
          No history yet. Finish a split to save it here.
        </p>
      </section>
    );
  }

  return (
    <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">History</h2>

      <ul className="space-y-3">
        {history.map((entry) => (
          <li
            key={entry.id}
            className={`rounded-xl border p-4 transition-colors ${
              entry.completed
                ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800/50'
                : 'bg-gray-50 dark:bg-gray-700 border-gray-100 dark:border-gray-600'
            }`}
          >
            {/* Entry header */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={entry.completed}
                  onChange={() => onToggleCompleted(entry.id)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-indigo-600 cursor-pointer"
                />
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 dark:text-gray-500">{formatDate(entry.createdAt)}</p>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200 mt-0.5">
                    {entry.people.length} {entry.people.length === 1 ? 'person' : 'people'}
                    {' · '}
                    {formatAmount(entry.totalSpent)} total
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {entry.completed && (
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    Completed
                  </span>
                )}
                <button
                  onClick={() => onRemove(entry.id)}
                  title="Remove entry"
                  className="text-gray-300 dark:text-gray-500 hover:text-red-400 transition-colors text-lg leading-none"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Settlements */}
            {entry.transactions.length === 0 ? (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 pl-7">
                Everyone was settled up.
              </p>
            ) : (
              <ul className="space-y-1 pl-7">
                {entry.transactions.map((t, i) => (
                  <li key={i} className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                    <span className="font-medium">{t.fromName}</span>
                    <span className="text-gray-400 dark:text-gray-500">pays</span>
                    <span className="font-medium">{t.toName}</span>
                    <span className="ml-auto font-semibold text-amber-600 dark:text-amber-400">
                      {formatAmount(t.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
