export interface Person {
  id: string;
  name: string;
  paysFor: string[]; // Person.ids this person covers (may be empty)
}

export interface Expense {
  id: string;
  description: string;
  amount: number;       // stored in dollars (e.g. 12.50)
  paidById: string;     // Person.id
  createdAt: number;    // Date.now()
}

// Intermediate: net balance per person (+ve = owed money, -ve = owes money)
export interface Balance {
  personId: string;
  name: string;
  paid: number;
  share: number;
  net: number;          // paid - share  (+ve = credit, -ve = debt)
}

// A single settlement instruction: "from owes to the amount"
export interface Transaction {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
}

export interface SplitSummary {
  totalSpent: number;
  perPersonShare: number;
  balances: Balance[];
  transactions: Transaction[];
}

export interface HistoryEntry {
  id: string;
  createdAt: number;
  people: Person[];
  expenses: Expense[];
  totalSpent: number;
  transactions: Transaction[];
  completed: boolean;
}
