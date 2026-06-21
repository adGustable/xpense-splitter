import type { Transaction } from '../types';
import { SectionHeading } from './SectionHeading';

interface Props {
  transactions: Transaction[];
}

function formatAmount(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function SettlementPanel({ transactions }: Props) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400 font-medium">
        ✓ Everyone is settled up!
      </div>
    );
  }

  return (
    <div>
      <SectionHeading
        level={3}
        tip="The minimum number of payments needed to settle all debts. Each card shows one transfer to make — pay these and everyone is square."
        className="mb-3"
        headingClassName="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide"
      >
        Settlements
      </SectionHeading>
      <ul className="space-y-2">
        {transactions.map((t, i) => (
          <li
            key={i}
            className="flex items-center gap-2 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/50 px-4 py-3 text-sm"
          >
            <span className="font-semibold text-gray-800 dark:text-gray-100">{t.fromName}</span>
            <span className="text-gray-400 dark:text-gray-500">pays</span>
            <span className="font-semibold text-gray-800 dark:text-gray-100">{t.toName}</span>
            <span className="ml-auto font-bold text-amber-700 dark:text-amber-400">{formatAmount(t.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
