import type { Expense, Person } from '../types';
import { SectionHeading } from './SectionHeading';

interface Props {
  expenses: Expense[];
  people: Person[];
  onRemove: (id: string) => void;
}

function formatAmount(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function ExpenseList({ expenses, people, onRemove }: Props) {
  if (expenses.length === 0) return null;

  const peopleById = Object.fromEntries(people.map((p) => [p.id, p.name]));

  return (
    <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
      <SectionHeading
        tip="A running log of all recorded expenses. Remove any entry with × to recalculate balances."
        className="mb-4"
        headingClassName="text-lg font-semibold text-gray-800 dark:text-gray-100"
      >
        Expenses
      </SectionHeading>

      <ul className="divide-y divide-gray-100 dark:divide-gray-700">
        {expenses.map((expense) => (
          <li key={expense.id} className="flex items-center justify-between py-3 gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{expense.description}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                Paid by {peopleById[expense.paidById] ?? 'Unknown'}
              </p>
            </div>
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 shrink-0">
              {formatAmount(expense.amount)}
            </span>
            <button
              onClick={() => onRemove(expense.id)}
              title="Remove expense"
              className="text-gray-300 dark:text-gray-600 hover:text-red-400 transition-colors text-lg leading-none shrink-0"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
