import { useExpenses } from './hooks/useExpenses';
import { useDarkMode } from './hooks/useDarkMode';
import { useLocalStorage } from './hooks/useLocalStorage';
import { HintsContext } from './context/HintsContext';
import { PeoplePanel } from './components/PeoplePanel';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { SummaryPanel } from './components/SummaryPanel';
import { HistoryPanel } from './components/HistoryPanel';

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export default function App() {
  const {
    people, expenses, summary, history,
    addPerson, removePerson, setPaysFor, addExpense, removeExpense,
    finishSession, toggleCompleted, removeHistory,
  } = useExpenses();
  const { dark, toggle: toggleDark } = useDarkMode();
  const [hintsEnabled, setHintsEnabled] = useLocalStorage<boolean>('hints-enabled', true);

  const expensePaidByIds = new Set(expenses.map((e) => e.paidById));

  return (
    <HintsContext.Provider value={hintsEnabled}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <header className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 px-6 py-4 mb-8 transition-colors">
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <span className="text-2xl">💸</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 leading-none">Xpense Splitter</h1>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Split expenses fairly, settle simply</p>
            </div>
            <div className="ml-auto flex items-center gap-1">
              <button
                onClick={() => setHintsEnabled((h) => !h)}
                title={hintsEnabled ? 'Hide hints' : 'Show hints'}
                className="rounded-lg p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {hintsEnabled ? <EyeIcon /> : <EyeOffIcon />}
              </button>
              <button
                onClick={toggleDark}
                title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="rounded-lg p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {dark ? <SunIcon /> : <MoonIcon />}
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 pb-16 space-y-4">
          <PeoplePanel
            people={people}
            onAdd={addPerson}
            onRemove={removePerson}
            onSetPaysFor={setPaysFor}
            expensePaidByIds={expensePaidByIds}
          />

          <ExpenseForm people={people} onAdd={addExpense} />

          <ExpenseList expenses={expenses} people={people} onRemove={removeExpense} />

          <SummaryPanel summary={summary} />

          {people.length > 0 && (
            <button
              onClick={finishSession}
              className="w-full rounded-2xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors shadow-sm"
            >
              All Done — Save to History
            </button>
          )}

          {history.length > 0 && (
            <HistoryPanel
              history={history}
              onToggleCompleted={toggleCompleted}
              onRemove={removeHistory}
            />
          )}
        </main>
      </div>
    </HintsContext.Provider>
  );
}
