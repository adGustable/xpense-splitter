import type { Person, Expense, Balance, Transaction, SplitSummary } from '../types';

const EPSILON = 0.01; // ignore sub-cent rounding noise

/**
 * Compute each person's effective share after applying "pays for" relationships.
 *
 * For each id in A.paysFor:
 *   - A absorbs that person's share  → A's effective share += perPersonShare
 *   - Covered person owes nothing    → their effective share = 0
 *
 * Relationships are applied independently (non-transitive). The total of all
 * effective shares always equals totalSpent.
 */
export function computeEffectiveShares(
  people: Person[],
  perPersonShare: number,
): Record<string, number> {
  const shares: Record<string, number> = Object.fromEntries(
    people.map((p) => [p.id, perPersonShare])
  );

  for (const person of people) {
    // Normalise: old localStorage data may have a string or undefined here
    const paysFor: string[] = Array.isArray(person.paysFor) ? person.paysFor : [];
    for (const targetId of paysFor) {
      if (targetId in shares) {
        shares[person.id] = round(shares[person.id] + perPersonShare);
        shares[targetId] = 0;
      }
    }
  }

  return shares;
}

/**
 * Calculate each person's net balance.
 * Positive net  → others owe them money.
 * Negative net  → they owe others money.
 */
export function calculateBalances(
  people: Person[],
  expenses: Expense[]
): Balance[] {
  if (people.length === 0) return [];

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const perPersonShare = totalSpent / people.length;
  const effectiveShares = computeEffectiveShares(people, perPersonShare);

  const paid: Record<string, number> = Object.fromEntries(
    people.map((p) => [p.id, 0])
  );
  for (const expense of expenses) {
    paid[expense.paidById] = (paid[expense.paidById] ?? 0) + expense.amount;
  }

  return people.map((p) => {
    const share = effectiveShares[p.id] ?? perPersonShare;
    return {
      personId: p.id,
      name: p.name,
      paid: paid[p.id] ?? 0,
      share,
      net: round((paid[p.id] ?? 0) - share),
    };
  });
}

/**
 * Greedy minimum-transactions settlement algorithm.
 *
 * Strategy: repeatedly match the largest creditor with the largest debtor
 * until all balances are settled. This is O(n²) — fine for small groups.
 */
export function generateTransactions(balances: Balance[]): Transaction[] {
  const creditors = balances
    .filter((b) => b.net > EPSILON)
    .map((b) => ({ ...b, net: round(b.net) }))
    .sort((a, b) => b.net - a.net);

  const debtors = balances
    .filter((b) => b.net < -EPSILON)
    .map((b) => ({ ...b, net: round(b.net) }))
    .sort((a, b) => a.net - b.net); // most negative first

  const transactions: Transaction[] = [];

  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const credit = creditors[ci].net;
    const debt = Math.abs(debtors[di].net);
    const amount = round(Math.min(credit, debt));

    transactions.push({
      fromId: debtors[di].personId,
      fromName: debtors[di].name,
      toId: creditors[ci].personId,
      toName: creditors[ci].name,
      amount,
    });

    creditors[ci].net = round(credit - amount);
    debtors[di].net = round(debt - amount) * -1;

    if (Math.abs(creditors[ci].net) < EPSILON) ci++;
    if (Math.abs(debtors[di].net) < EPSILON) di++;
  }

  return transactions;
}

/** Roll up the full summary in one call — this is what components use. */
export function computeSummary(
  people: Person[],
  expenses: Expense[]
): SplitSummary {
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const perPersonShare = people.length > 0 ? totalSpent / people.length : 0;
  const balances = calculateBalances(people, expenses);
  const transactions = generateTransactions(balances);

  return { totalSpent, perPersonShare, balances, transactions };
}

export function round(n: number): number {
  return Math.round(n * 100) / 100;
}
