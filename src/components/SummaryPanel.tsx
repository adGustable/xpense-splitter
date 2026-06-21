import type { SplitSummary } from '../types';
import { SettlementPanel } from './SettlementPanel';
import { SectionHeading } from './SectionHeading';

interface Props {
  summary: SplitSummary;
}

function formatAmount(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

function netLabel(net: number): { text: string; className: string } {
  if (net > 0.005)  return { text: `gets back ${formatAmount(net)}`,  className: 'text-emerald-600 dark:text-emerald-400' };
  if (net < -0.005) return { text: `owes ${formatAmount(Math.abs(net))}`, className: 'text-red-500 dark:text-red-400' };
  return { text: 'settled up', className: 'text-gray-400 dark:text-gray-500' };
}

export function SummaryPanel({ summary }: Props) {
  if (summary.balances.length === 0) return null;

  return (
    <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-6 transition-colors">
      <SectionHeading
        tip="An overview of total spending, each person's equal share, and individual balances showing who is owed money and who owes money."
        headingClassName="text-lg font-semibold text-gray-800 dark:text-gray-100"
      >
        Summary
      </SectionHeading>

      {/* Totals */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-gray-50 dark:bg-gray-700 p-4">
          <p className="text-xs text-gray-400 dark:text-gray-400 uppercase tracking-wide mb-1">Total spent</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{formatAmount(summary.totalSpent)}</p>
        </div>
        <div className="rounded-xl bg-indigo-50 dark:bg-indigo-900/40 p-4">
          <p className="text-xs text-indigo-400 dark:text-indigo-300 uppercase tracking-wide mb-1">Per person</p>
          <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{formatAmount(summary.perPersonShare)}</p>
        </div>
      </div>

      {/* Balances */}
      <div>
        <SectionHeading
          level={3}
          tip="How much each person paid versus their fair share. Green means they're owed money back; red means they still owe money."
          className="mb-3"
          headingClassName="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide"
        >
          Balances
        </SectionHeading>
        <ul className="space-y-2">
          {summary.balances.map((b) => {
            const label = netLabel(b.net);
            return (
              <li key={b.personId} className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-200">{b.name}</span>
                <div className="text-right">
                  <span className="text-gray-400 dark:text-gray-500 text-xs mr-2">paid {formatAmount(b.paid)}</span>
                  <span className={`font-semibold ${label.className}`}>{label.text}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Settlements */}
      <SettlementPanel transactions={summary.transactions} />
    </section>
  );
}
