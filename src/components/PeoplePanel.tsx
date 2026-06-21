import { useState } from 'react';
import type { Person } from '../types';
import { useHints } from '../context/HintsContext';

const MAX_PEOPLE = 30;

type Mode = 'people' | 'large';

interface Props {
  people: Person[];
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
  onSetPaysFor: (personId: string, targetIds: string[]) => void;
  expensePaidByIds: Set<string>;
}

function TabTooltip({ text }: { text: string }) {
  const hintsEnabled = useHints();
  if (!hintsEnabled) return null;
  return (
    <div className="pointer-events-none absolute left-0 top-full z-20 mt-2 w-52 rounded-lg bg-gray-800 px-3 py-2 text-xs leading-relaxed text-gray-100 opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
      {text}
      <div className="absolute -top-1.5 left-4 border-4 border-transparent border-b-gray-800" />
    </div>
  );
}

const fieldClass =
  'w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400';

export function PeoplePanel({ people, onAdd, onRemove, onSetPaysFor, expensePaidByIds }: Props) {
  const [mode, setMode] = useState<Mode>('people');
  const [input, setInput] = useState('');
  const [showMaxModal, setShowMaxModal] = useState(false);

  const [lgPayer, setLgPayer] = useState('');
  const [lgAmount, setLgAmount] = useState('');
  const [lgCount, setLgCount] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    if (people.length >= MAX_PEOPLE) {
      setShowMaxModal(true);
      return;
    }
    onAdd(input.trim());
    setInput('');
  }

  const lgShare = (() => {
    const amount = parseFloat(lgAmount);
    const count = parseInt(lgCount, 10);
    if (!isNaN(amount) && amount > 0 && !isNaN(count) && count > 0) return amount / count;
    return null;
  })();

  return (
    <>
      {showMaxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-2">
              30-person limit reached
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              The standard splitter supports up to {MAX_PEOPLE} named people. For larger groups
              where one person covers everyone, switch to{' '}
              <span className="font-medium">Large Group Split</span>.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowMaxModal(false)}
                className="flex-1 rounded-lg border border-gray-200 dark:border-gray-600 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Dismiss
              </button>
              <button
                onClick={() => { setShowMaxModal(false); setMode('large'); }}
                className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
              >
                Switch mode
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
        {/* Tab header */}
        <div className="flex items-center gap-1 mb-5">
          <div className="relative group">
            <button
              type="button"
              onClick={() => setMode('people')}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                mode === 'people'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              People
              {mode === 'people' && (
                <span className="ml-2 text-xs font-normal opacity-75">
                  {people.length}/{MAX_PEOPLE}
                </span>
              )}
            </button>
            <TabTooltip text="Add and manage the named people who are sharing expenses and settling debts." />
          </div>

          <div className="relative group">
            <button
              type="button"
              onClick={() => setMode('large')}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                mode === 'large'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              Large Group Split
            </button>
            <TabTooltip text="One person pays for everyone. Enter a total and headcount to instantly calculate each person's even share — no 30-person limit." />
          </div>
        </div>

        {/* People mode */}
        {mode === 'people' && (
          <>
            <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Add a person… (e.g. Ben)"
                className={fieldClass}
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Add
              </button>
            </form>

            {people.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
                Add at least two people to get started.
              </p>
            ) : (
              <ul className="space-y-2">
                {people.map((person) => {
                  const hasPaid = expensePaidByIds.has(person.id);
                  const paysFor = Array.isArray(person.paysFor) ? person.paysFor : [];

                  // IDs covered by people OTHER than this person
                  const coveredByOthers = new Set(
                    people
                      .filter((p) => p.id !== person.id)
                      .flatMap((p) => Array.isArray(p.paysFor) ? p.paysFor : [])
                  );

                  const targets = people.filter((other) => {
                    if (other.id === person.id) return false; // no self
                    const otherPaysFor = Array.isArray(other.paysFor) ? other.paysFor : [];
                    if (otherPaysFor.includes(person.id)) return false; // no circular
                    // Show if this person already covers them OR nobody else does yet
                    return paysFor.includes(other.id) || !coveredByOthers.has(other.id);
                  });

                  const coveredNames = paysFor
                    .map((id) => people.find((p) => p.id === id)?.name)
                    .filter(Boolean);

                  return (
                    <li
                      key={person.id}
                      className="rounded-lg bg-gray-50 dark:bg-gray-700 px-3 py-2 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200 min-w-0">
                          {person.name}
                          {coveredNames.length > 0 && (
                            <span className="text-gray-400 dark:text-gray-500 font-normal">
                              {' '}👥 {coveredNames.join(', ')}
                            </span>
                          )}
                        </span>
                        <button
                          onClick={() => onRemove(person.id)}
                          disabled={hasPaid}
                          title={hasPaid ? 'Cannot remove — this person has paid an expense' : 'Remove'}
                          className="shrink-0 text-gray-300 dark:text-gray-500 hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-lg leading-none"
                        >
                          ×
                        </button>
                      </div>

                      {targets.length > 0 && (
                        <div>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Pays for</p>
                          <div className="flex flex-wrap gap-x-4 gap-y-1">
                            {targets.map((t) => {
                              const checked = paysFor.includes(t.id);
                              return (
                                <label
                                  key={t.id}
                                  className="flex items-center gap-1.5 cursor-pointer select-none"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      const next = e.target.checked
                                        ? [...paysFor, t.id]
                                        : paysFor.filter((id) => id !== t.id);
                                      onSetPaysFor(person.id, next);
                                    }}
                                    className="accent-indigo-600 h-3.5 w-3.5"
                                  />
                                  <span className="text-xs text-gray-600 dark:text-gray-300">
                                    {t.name}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}

        {/* Large group split mode */}
        {mode === 'large' && (
          <div className="space-y-3">
            <input
              type="text"
              value={lgPayer}
              onChange={(e) => setLgPayer(e.target.value)}
              placeholder="Payer name (e.g. Company)"
              className={fieldClass}
            />

            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                <input
                  type="number"
                  value={lgAmount}
                  onChange={(e) => setLgAmount(e.target.value)}
                  placeholder="Total amount"
                  min="0.01"
                  step="0.01"
                  className={`${fieldClass} pl-7`}
                />
              </div>

              <input
                type="number"
                value={lgCount}
                onChange={(e) => setLgCount(e.target.value)}
                placeholder="No. of people"
                min="2"
                step="1"
                className={`flex-1 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400`}
              />
            </div>

            {lgShare !== null ? (
              <>
                <div className="rounded-lg bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800/50 px-4 py-3 text-sm">
                  {lgPayer.trim() && (
                    <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">
                      {lgPayer.trim()} paid ${parseFloat(lgAmount).toFixed(2)} for{' '}
                      {parseInt(lgCount, 10)} people
                    </p>
                  )}
                  <p className="text-indigo-700 dark:text-indigo-300 font-semibold">
                    Each person owes{' '}
                    <span className="text-indigo-900 dark:text-indigo-200">${lgShare.toFixed(2)}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setLgPayer(''); setLgAmount(''); setLgCount(''); }}
                  className="text-xs text-gray-400 hover:text-red-400 transition-colors"
                >
                  Clear
                </button>
              </>
            ) : (
              <p className="text-xs text-gray-400 dark:text-gray-500 text-center py-2">
                Fill in a total and headcount to see the per-person share.
              </p>
            )}
          </div>
        )}
      </section>
    </>
  );
}
