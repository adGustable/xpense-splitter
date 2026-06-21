import { useState, useRef, useEffect } from 'react';
import type { Person } from '../types';
import { SectionHeading } from './SectionHeading';
import { ReceiptScanner } from './ReceiptScanner';

interface Props {
  people: Person[];
  onAdd: (description: string, amount: number, paidById: string) => void;
}

export function ExpenseForm({ people, onAdd }: Props) {
  const [description, setDescription] = useState('');
  const [amount, setAmount]           = useState('');
  const [paidById, setPaidById]       = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Re-calculate textarea height when description is set programmatically
  // (onInput only fires on user interaction, not setState)
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [description]);

  // People whose share is being covered by someone else — they can't pay expenses
  const coveredIds = new Set(
    people.flatMap((p) => Array.isArray(p.paysFor) ? p.paysFor : [])
  );

  // If the currently selected payer becomes covered (e.g. "pays for" was changed
  // elsewhere), reset the dropdown so the form doesn't submit with a stale value
  useEffect(() => {
    if (paidById && coveredIds.has(paidById)) setPaidById('');
  }, [people, paidById]); // eslint-disable-line react-hooks/exhaustive-deps

  const payablePeople = people.filter((p) => !coveredIds.has(p.id));
  const disabled = people.length < 2;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!description.trim() || isNaN(parsed) || parsed <= 0 || !paidById) return;
    onAdd(description, parsed, paidById);
    setDescription('');
    setAmount('');
    setPaidById('');
  }

  function handleFill(desc: string, amt: number) {
    setDescription(desc);
    setAmount(amt.toFixed(2));
  }

  const fieldClass = 'w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400';

  return (
    <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
      <SectionHeading
        tip="Record a shared expense — add a description, the amount, and who paid. Everyone's fair share is calculated automatically."
        className="mb-4"
        headingClassName="text-lg font-semibold text-gray-800 dark:text-gray-100"
      >
        Add Expense
      </SectionHeading>

      {disabled ? (
        <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
          Add at least two people before recording expenses.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            ref={textareaRef}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = 'auto';
              el.style.height = `${el.scrollHeight}px`;
            }}
            placeholder="Description (e.g. Dinner)"
            rows={1}
            className={`${fieldClass} resize-none overflow-hidden`}
          />

          <ReceiptScanner onFill={handleFill} />

          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                min="0.01"
                step="0.01"
                className={`${fieldClass} pl-7`}
              />
            </div>

            <select
              value={paidById}
              onChange={(e) => setPaidById(e.target.value)}
              className="flex-1 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              <option value="">Paid by…</option>
              {payablePeople.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={!description.trim() || !amount || !paidById}
            className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Add Expense
          </button>
        </form>
      )}
    </section>
  );
}
