import { useMemo } from 'react';
import { nanoid } from 'nanoid';
import type { Person, Expense, HistoryEntry } from '../types';
import { computeSummary } from '../lib/settlement';
import { useLocalStorage } from './useLocalStorage';

export function useExpenses() {
  const [people, setPeople]     = useLocalStorage<Person[]>('xpense-people', []);
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('xpense-expenses', []);
  const [history, setHistory]   = useLocalStorage<HistoryEntry[]>('xpense-history', []);

  const summary = useMemo(
    () => computeSummary(people, expenses),
    [people, expenses]
  );

  function addPerson(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (people.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) return;
    setPeople((prev) => [...prev, { id: nanoid(), name: trimmed, paysFor: [] }]);
  }

  function removePerson(id: string) {
    if (expenses.some((e) => e.paidById === id)) return;
    setPeople((prev) =>
      prev
        .filter((p) => p.id !== id)
        .map((p) => ({
          ...p,
          paysFor: Array.isArray(p.paysFor) ? p.paysFor.filter((tid) => tid !== id) : [],
        }))
    );
  }

  function setPaysFor(personId: string, targetIds: string[]) {
    setPeople((prev) =>
      prev.map((p) => (p.id === personId ? { ...p, paysFor: targetIds } : p))
    );
  }

  function addExpense(description: string, amount: number, paidById: string) {
    if (!description.trim() || amount <= 0 || !paidById) return;
    const covered = new Set(people.flatMap((p) => Array.isArray(p.paysFor) ? p.paysFor : []));
    if (covered.has(paidById)) return;
    setExpenses((prev) => [
      ...prev,
      { id: nanoid(), description: description.trim(), amount, paidById, createdAt: Date.now() },
    ]);
  }

  function removeExpense(id: string) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  function finishSession() {
    if (people.length === 0) return;
    const entry: HistoryEntry = {
      id: nanoid(),
      createdAt: Date.now(),
      people: [...people],
      expenses: [...expenses],
      totalSpent: summary.totalSpent,
      transactions: summary.transactions,
      completed: false,
    };
    setHistory((prev) => [entry, ...prev]);
    setPeople([]);
    setExpenses([]);
  }

  function toggleCompleted(id: string) {
    setHistory((prev) =>
      prev.map((h) => (h.id === id ? { ...h, completed: !h.completed } : h))
    );
  }

  function removeHistory(id: string) {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  }

  return {
    people,
    expenses,
    summary,
    history,
    addPerson,
    removePerson,
    setPaysFor,
    addExpense,
    removeExpense,
    finishSession,
    toggleCompleted,
    removeHistory,
  };
}
