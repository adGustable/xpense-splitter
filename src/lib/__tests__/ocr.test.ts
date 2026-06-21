import { describe, it, expect } from 'vitest';
import { extractTotal, extractDescription } from '../ocr';

// ─── extractTotal ─────────────────────────────────────────────────────────────

describe('extractTotal', () => {
  it('returns null when no total keyword is present', () => {
    expect(extractTotal('Apples $3.00\nBananas $2.00\nThanks for shopping!')).toBeNull();
  });

  it('extracts a dollar amount on the same line as TOTAL', () => {
    expect(extractTotal('TOTAL $12.50')).toBe(12.5);
  });

  it('extracts a dollar amount on the same line as Total Due', () => {
    expect(extractTotal('Total Due: $25.00')).toBe(25.0);
  });

  it('extracts a dollar amount on the same line as Amount Due', () => {
    expect(extractTotal('Amount Due $99.99')).toBe(99.99);
  });

  it('extracts a dollar amount on the same line as Balance Due', () => {
    expect(extractTotal('Balance Due $14.00')).toBe(14.0);
  });

  it('extracts from Grand Total (highest-priority keyword)', () => {
    expect(extractTotal('Grand Total: $1,234.56')).toBe(1234.56);
  });

  it('handles amount on the next line after the keyword', () => {
    expect(extractTotal('TOTAL\n$99.99')).toBe(99.99);
  });

  it('strips comma separators from large amounts', () => {
    expect(extractTotal('TOTAL $1,500.00')).toBe(1500.0);
  });

  it('works without a $ sign', () => {
    expect(extractTotal('TOTAL 15.99')).toBe(15.99);
  });

  it('returns null when keyword is found but no numeric amount follows', () => {
    expect(extractTotal('TOTAL\nno amount here')).toBeNull();
  });

  it('Grand Total takes priority over a plain Total earlier in receipt', () => {
    // Grand Total has higher priority in the keyword list, so it wins
    // regardless of order in the text.
    const text = 'TOTAL $10.00\nGrand Total $50.00';
    expect(extractTotal(text)).toBe(50.0);
  });

  it('picks the last TOTAL line when scanning from bottom up', () => {
    // "Subtotal" should NOT match \btotal\b (word boundary before 't').
    // The final "TOTAL $85.00" line is matched.
    const text = 'Subtotal $80.00\nTax $5.00\nTOTAL $85.00';
    expect(extractTotal(text)).toBe(85.0);
  });

  it('handles a multi-item receipt ending with a grand total', () => {
    const text = [
      'Coffee x2  $8.00',
      'Sandwich   $12.50',
      'Tax        $2.05',
      'TOTAL DUE  $22.55',
    ].join('\n');
    expect(extractTotal(text)).toBe(22.55);
  });
});

// ─── extractDescription ───────────────────────────────────────────────────────

describe('extractDescription', () => {
  it('returns the first meaningful line of text', () => {
    expect(extractDescription('Woolworths\n123 Main St\nTOTAL $50.00')).toBe('Woolworths');
  });

  it('skips lines that contain no letters', () => {
    // "123456" has no letters — skip to "Super Mart"
    expect(extractDescription('123456\nSuper Mart\nOther stuff')).toBe('Super Mart');
  });

  it('skips very short lines (2 chars or fewer)', () => {
    // "AB" is too short — skip to "Coffee Shop"
    expect(extractDescription('AB\nCoffee Shop')).toBe('Coffee Shop');
  });

  it('returns "Receipt" when no meaningful lines are found', () => {
    expect(extractDescription('123\n456\n789')).toBe('Receipt');
  });

  it('trims surrounding whitespace from the result', () => {
    expect(extractDescription('  Best Buy  \nSomething else')).toBe('Best Buy');
  });

  it('returns "Receipt" for an empty string', () => {
    expect(extractDescription('')).toBe('Receipt');
  });
});
