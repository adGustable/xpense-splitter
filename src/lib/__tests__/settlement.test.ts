import { describe, it, expect } from 'vitest';
import {
  computeEffectiveShares,
  calculateBalances,
  generateTransactions,
  computeSummary,
  round,
} from '../settlement';
import type { Person, Expense } from '../../types';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function makePerson(id: string, name: string, paysFor: string[] = []): Person {
  return { id, name, paysFor };
}

function makeExpense(
  id: string,
  amount: number,
  paidById: string,
  description = 'test',
): Expense {
  return { id, description, amount, paidById, createdAt: 0 };
}

// ─── Base fixtures (no coverage relationships) ────────────────────────────────

const alice = makePerson('a', 'Alice');
const bob   = makePerson('b', 'Bob');
const carol = makePerson('c', 'Carol');
const trio  = [alice, bob, carol];

// ─── Family fixture (Dad covers Mum, Son, Daughter) ──────────────────────────
//
// Five people total. $100 total expense.
// perPersonShare = $20.
// Dad's effective share = $80 (himself + three dependants).
// Mum / Son / Daughter effective share = $0.
// Friend effective share = $20.

const dad      = makePerson('dad',      'Dad',      ['mum', 'son', 'daughter']);
const mum      = makePerson('mum',      'Mum');
const son      = makePerson('son',      'Son');
const daughter = makePerson('daughter', 'Daughter');
const friend   = makePerson('fri',      'Friend');
const family   = [dad, mum, son, daughter, friend];

// ─── round ───────────────────────────────────────────────────────────────────

describe('round', () => {
  it('leaves whole cents unchanged', () => {
    expect(round(12.50)).toBe(12.50);
  });

  it('rounds half-cents up', () => {
    expect(round(0.005)).toBe(0.01);
  });

  it('rounds sub-cent noise down', () => {
    // 10 / 3 = 3.3333...  →  3.33
    expect(round(10 / 3)).toBe(3.33);
  });

  it('handles negative values', () => {
    // JS Math.round rounds half-integers toward +infinity, so -3.335 → -3.33.
    // Use -3.336 (unambiguously rounds down) to test the negative path.
    expect(round(-3.336)).toBe(-3.34);
  });

  it('handles zero', () => {
    expect(round(0)).toBe(0);
  });
});

// ─── computeEffectiveShares ───────────────────────────────────────────────────

describe('computeEffectiveShares', () => {
  it('gives everyone an equal share when paysFor is empty', () => {
    const shares = computeEffectiveShares(trio, 30);
    expect(shares['a']).toBe(30);
    expect(shares['b']).toBe(30);
    expect(shares['c']).toBe(30);
  });

  it('adds the covered share to the payer and zeros the covered person', () => {
    // Alice covers Bob
    const people = [makePerson('a', 'Alice', ['b']), makePerson('b', 'Bob')];
    const shares = computeEffectiveShares(people, 50);
    expect(shares['a']).toBe(100); // 50 (own) + 50 (Bob's)
    expect(shares['b']).toBe(0);
  });

  it('handles one person covering multiple others (family scenario)', () => {
    const shares = computeEffectiveShares(family, 20);
    expect(shares['dad']).toBe(80);       // 20 × 4
    expect(shares['mum']).toBe(0);
    expect(shares['son']).toBe(0);
    expect(shares['daughter']).toBe(0);
    expect(shares['fri']).toBe(20);
  });

  it('effective shares always sum to totalSpent', () => {
    const shares = computeEffectiveShares(family, 20);
    const total = Object.values(shares).reduce((s, v) => s + v, 0);
    expect(total).toBeCloseTo(100);
  });

  it('handles two independent pairs', () => {
    // Alice covers Bob; Carol covers nobody
    const people = [
      makePerson('a', 'Alice', ['b']),
      makePerson('b', 'Bob'),
      makePerson('c', 'Carol'),
    ];
    const shares = computeEffectiveShares(people, 30);
    expect(shares['a']).toBe(60);
    expect(shares['b']).toBe(0);
    expect(shares['c']).toBe(30);
  });

  it('ignores an unknown target id', () => {
    const people = [makePerson('a', 'Alice', ['z'])]; // 'z' not in group
    const shares = computeEffectiveShares(people, 25);
    expect(shares['a']).toBe(25); // unchanged — bad id is skipped
  });

  it('normalises legacy data where paysFor is not an array', () => {
    // Simulate data written before the array migration
    const stale = { id: 'a', name: 'Alice', paysFor: undefined as unknown as string[] };
    const shares = computeEffectiveShares([stale], 50);
    expect(shares['a']).toBe(50); // treated as no coverage
  });
});

// ─── calculateBalances ───────────────────────────────────────────────────────

describe('calculateBalances', () => {
  // ── baseline (no coverage) ──

  it('returns empty array when there are no people', () => {
    expect(calculateBalances([], [])).toEqual([]);
  });

  it('returns zero net balances when there are no expenses', () => {
    const balances = calculateBalances(trio, []);
    expect(balances.every((b) => b.net === 0)).toBe(true);
  });

  it('payer has positive net, non-payers have negative net', () => {
    // Alice pays $30 for 3 people → share = $10 each
    const balances = calculateBalances(trio, [makeExpense('e1', 30, 'a')]);
    const a = balances.find((b) => b.personId === 'a')!;
    const b = balances.find((b) => b.personId === 'b')!;
    expect(a.net).toBe(20);   // paid 30, share 10
    expect(b.net).toBe(-10);  // paid 0,  share 10
  });

  it('handles multiple expenses paid by different people', () => {
    // Total $90, share = $30 each
    const expenses = [
      makeExpense('e1', 60, 'a'),
      makeExpense('e2', 30, 'b'),
    ];
    const balances = calculateBalances(trio, expenses);
    const a = balances.find((b) => b.personId === 'a')!;
    const b = balances.find((b) => b.personId === 'b')!;
    const c = balances.find((b) => b.personId === 'c')!;
    expect(a.net).toBe(30);
    expect(b.net).toBe(0);
    expect(c.net).toBe(-30);
  });

  it('records paid amount correctly for each person', () => {
    const balances = calculateBalances(trio, [makeExpense('e1', 90, 'a')]);
    const a = balances.find((b) => b.personId === 'a')!;
    const b = balances.find((b) => b.personId === 'b')!;
    expect(a.paid).toBe(90);
    expect(b.paid).toBe(0);
  });

  // ── with paysFor coverage ──

  it('covered person has share 0 and net 0', () => {
    // Alice covers Bob
    const people = [makePerson('a', 'Alice', ['b']), makePerson('b', 'Bob')];
    const balances = calculateBalances(people, [makeExpense('e1', 100, 'a')]);
    const b = balances.find((bl) => bl.personId === 'b')!;
    expect(b.share).toBe(0);
    expect(b.net).toBe(0);
  });

  it('payer share increases by one slot per person covered', () => {
    const people = [makePerson('a', 'Alice', ['b']), makePerson('b', 'Bob')];
    const balances = calculateBalances(people, [makeExpense('e1', 100, 'a')]);
    const a = balances.find((bl) => bl.personId === 'a')!;
    expect(a.share).toBe(100); // covers both slots
  });

  it('family scenario: correct shares and net amounts (Friend pays $100)', () => {
    // Friend pays the $100 bill.
    // Dad's effective share = $80 → Dad owes Friend $80.
    // Mum/Son/Daughter share = $0 → owe nothing.
    // Friend share = $20 → net = +$80 (gets back $80).
    const expenses = [makeExpense('e1', 100, 'fri')];
    const balances = calculateBalances(family, expenses);

    const dadBal = balances.find((b) => b.personId === 'dad')!;
    const mumBal = balances.find((b) => b.personId === 'mum')!;
    const friBal = balances.find((b) => b.personId === 'fri')!;

    expect(dadBal.share).toBe(80);
    expect(dadBal.net).toBe(-80);    // Dad owes $80
    expect(mumBal.share).toBe(0);
    expect(mumBal.net).toBe(0);
    expect(friBal.share).toBe(20);
    expect(friBal.net).toBe(80);     // Friend gets $80 back
  });

  it('two independent coverage pairs settle correctly', () => {
    // Alice→Bob, Carol→Dave, Emma alone. $100 / 5 = $20 each.
    const alice2 = makePerson('a', 'Alice', ['b']);
    const bob2   = makePerson('b', 'Bob');
    const carol2 = makePerson('c', 'Carol', ['d']);
    const dave   = makePerson('d', 'Dave');
    const emma   = makePerson('e', 'Emma');
    const people = [alice2, bob2, carol2, dave, emma];
    // Emma pays $100
    const balances = calculateBalances(people, [makeExpense('e1', 100, 'e')]);

    const a = balances.find((b) => b.personId === 'a')!;
    const b = balances.find((b) => b.personId === 'b')!;
    const c = balances.find((b) => b.personId === 'c')!;
    const d = balances.find((b) => b.personId === 'd')!;
    const e = balances.find((b) => b.personId === 'e')!;

    expect(a.share).toBe(40);  // Alice covers Alice + Bob
    expect(b.share).toBe(0);
    expect(c.share).toBe(40);  // Carol covers Carol + Dave
    expect(d.share).toBe(0);
    expect(e.share).toBe(20);
    expect(a.net).toBe(-40);
    expect(c.net).toBe(-40);
    expect(e.net).toBe(80);    // Emma paid $100, share $20 → gets $80 back
  });
});

// ─── generateTransactions ────────────────────────────────────────────────────

describe('generateTransactions', () => {
  it('returns no transactions when all balances are zero', () => {
    expect(generateTransactions(calculateBalances(trio, []))).toHaveLength(0);
  });

  it('generates one transaction for a two-person split', () => {
    const p1 = makePerson('1', 'A');
    const p2 = makePerson('2', 'B');
    const txns = generateTransactions(
      calculateBalances([p1, p2], [makeExpense('e1', 100, '1')])
    );
    expect(txns).toHaveLength(1);
    expect(txns[0]).toMatchObject({ fromId: '2', toId: '1', amount: 50 });
  });

  it('minimises transaction count for a three-person split', () => {
    // Both Bob and Carol owe Alice $30
    const txns = generateTransactions(
      calculateBalances(trio, [makeExpense('e1', 90, 'a')])
    );
    expect(txns).toHaveLength(2);
    expect(txns.every((t) => t.toId === 'a')).toBe(true);
    expect(txns.every((t) => t.amount === 30)).toBe(true);
  });

  it('produces zero transactions when each person paid their exact share', () => {
    const expenses = [
      makeExpense('e1', 30, 'a'),
      makeExpense('e2', 30, 'b'),
      makeExpense('e3', 30, 'c'),
    ];
    expect(generateTransactions(calculateBalances(trio, expenses))).toHaveLength(0);
  });

  it('carries correct fromName and toName', () => {
    const txns = generateTransactions(
      calculateBalances(trio, [makeExpense('e1', 90, 'a')])
    );
    expect(txns.every((t) => t.toName === 'Alice')).toBe(true);
    expect(txns.map((t) => t.fromName).sort()).toEqual(['Bob', 'Carol']);
  });

  it('produces no phantom transactions for floating-point amounts', () => {
    // $10 / 3 = $3.333...
    const txns = generateTransactions(
      calculateBalances(trio, [makeExpense('e1', 10, 'a')])
    );
    expect(txns.every((t) => t.amount >= 0.01)).toBe(true);
  });

  // ── with paysFor coverage ──

  it('covered people appear in no transactions (net is 0)', () => {
    // Dad covers Mum/Son/Daughter; Friend pays $100
    const txns = generateTransactions(
      calculateBalances(family, [makeExpense('e1', 100, 'fri')])
    );
    const coveredIds = new Set(['mum', 'son', 'daughter']);
    const touchesCovered = txns.some(
      (t) => coveredIds.has(t.fromId) || coveredIds.has(t.toId)
    );
    expect(touchesCovered).toBe(false);
  });

  it('family scenario: single transaction Dad → Friend for $80', () => {
    const txns = generateTransactions(
      calculateBalances(family, [makeExpense('e1', 100, 'fri')])
    );
    expect(txns).toHaveLength(1);
    expect(txns[0]).toMatchObject({ fromId: 'dad', toId: 'fri', amount: 80 });
  });
});

// ─── computeSummary ──────────────────────────────────────────────────────────

describe('computeSummary', () => {
  it('returns zeros with no people and no expenses', () => {
    const s = computeSummary([], []);
    expect(s.totalSpent).toBe(0);
    expect(s.perPersonShare).toBe(0);
    expect(s.balances).toHaveLength(0);
    expect(s.transactions).toHaveLength(0);
  });

  it('computes totalSpent and perPersonShare correctly', () => {
    const s = computeSummary(trio, [
      makeExpense('e1', 30, 'a'),
      makeExpense('e2', 60, 'b'),
    ]);
    expect(s.totalSpent).toBe(90);
    expect(s.perPersonShare).toBe(30);
  });

  it('perPersonShare is the raw headcount share, not adjusted for coverage', () => {
    // Family: 5 people, $100. perPersonShare should be $20 even though
    // Dad's effective share is $80.
    const s = computeSummary(family, [makeExpense('e1', 100, 'fri')]);
    expect(s.perPersonShare).toBe(20);
  });

  it('returns zero perPersonShare when there are no people', () => {
    const s = computeSummary([], [makeExpense('e1', 100, 'x')]);
    expect(s.perPersonShare).toBe(0);
  });

  it('includes balances and transactions in output', () => {
    const s = computeSummary(trio, [makeExpense('e1', 90, 'a')]);
    expect(s.balances).toHaveLength(3);
    expect(s.transactions).toHaveLength(2);
  });

  it('family scenario end-to-end: correct totals, shares, and settlement', () => {
    const s = computeSummary(family, [makeExpense('e1', 100, 'fri')]);

    expect(s.totalSpent).toBe(100);
    expect(s.perPersonShare).toBe(20);

    const dadBal = s.balances.find((b) => b.personId === 'dad')!;
    const friBal = s.balances.find((b) => b.personId === 'fri')!;
    expect(dadBal.share).toBe(80);
    expect(friBal.share).toBe(20);

    expect(s.transactions).toHaveLength(1);
    expect(s.transactions[0]).toMatchObject({ fromId: 'dad', toId: 'fri', amount: 80 });
  });
});
