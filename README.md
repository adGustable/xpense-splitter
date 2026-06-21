# Xpense Splitter

A React + TypeScript single-page app for splitting shared expenses and calculating who owes who.

---

## Submission Questions

1. What was your workflow? Walk us through how you approached the task.

I started by getting the basic functionality working first, adding people, recording expenses, and making sure the settlement calculations were correct. Once I had the core logic working, I built out the UI around it and gradually added extra features like local storage, receipt scanning, and support for one person paying on behalf of others. Throughout the project I kept testing different scenarios and refining things as I went.


2. What tools did you use? Including any AI tools — and how you used them.

I used React, TypeScript, Vite, Tailwind CSS, Vitest, and Tesseract.js.

I made extensive use of ChatGPT and Claude during development. They helped me brainstorm features, review approaches, generate parts of the implementation, and think through edge cases and testing scenarios. Using AI allowed me to iterate more quickly and spend more time refining the solution and user experience within the time limit.


3. What assumptions did you make, given the brief was vague?

I assumed the main focus of the task was correctly calculating balances and settlements, so I prioritised getting that logic right and keeping it separate from the UI. I also assumed the app should remain frontend-only and run locally without requiring accounts or external services. For expenses, I started with equal splits between participants and then extended it to support situations where one person pays on behalf of others, such as couples or families.


4. If you had another day, what would you add or improve?

I would add more flexible ways to split expenses, such as custom amounts or percentages instead of only equal splits. I'd also look at adding cloud storage and collaboration so multiple people could contribute to the same expense group from different devices. Finally, I'd spend more time polishing the UI and adding even more tests around edge cases.

---

## Technical Decisions

- React + TypeScript for rapid development and type safety.
- Business logic is separated from the UI and implemented as pure functions to allow independent unit testing.
- LocalStorage is used instead of a backend to keep the application entirely frontend-based and easy to run locally.
- OCR is performed client-side using Tesseract.js so receipt scanning works without external services or API keys.
- The settlement algorithm minimises the number of transactions required to settle balances.

## Assumptions

- Expenses are split equally between participants unless one person is marked as paying on behalf of others.
- All data is stored locally in the browser and is not shared between devices.
- Receipt scanning is intended to assist with data entry and may require manual corrections.

## Setup (from a ZIP file)

### Prerequisites

You need **Node.js** installed on your machine before anything else.

- Download it from [nodejs.org](https://nodejs.org) — choose the **LTS** version
- Run the installer and accept all defaults
- When it finishes, open a terminal (PowerShell or Command Prompt) and verify it worked:
  ```
  node -v
  npm -v
  ```
  Both should print a version number.

### Steps

1. **Extract the ZIP**
   Right-click the ZIP file → *Extract All* → choose a destination folder → click Extract.

2. **Open a terminal in the project folder**
   Open PowerShell or Command Prompt and navigate to the extracted folder:
   ```
   cd path\to\xpense-splitter
   ```
   For example, if you extracted it to your Desktop:
   ```
   cd C:\Users\YourName\Desktop\xpense-splitter
   ```

3. **Install dependencies**
   ```
   npm install
   ```
   This downloads all required packages. Only needed once (or again after a fresh unzip).

---

## Starting the Application

In the project folder, run:

```
npm run dev
```

You will see output like:

```
  VITE ready in 300ms

  ➜  Local:   http://localhost:5173/
```

The app is now running locally on your machine.

---

## Opening in the Browser

After running `npm run dev`, open your browser and go to:

```
http://localhost:5173
```

**Shortcut:** click inside the terminal after it starts, press `o` then Enter — this opens the URL automatically in your default browser.

To stop the app, click inside the terminal and press `Ctrl + C`.

---

## Running the Tests

The test suite covers the settlement algorithm, the paysFor logic, and the OCR parsing utilities.

**Run all tests once:**

```
npm test -- --run
```

**Run tests in watch mode** (re-runs automatically whenever you save a file):

```
npm test
```

**Run a specific test file:**

```bash
npm test -- --run src/lib/__tests__/settlement.test.ts
npm test -- --run src/lib/__tests__/ocr.test.ts
```

Using the short cut "p" after running the test for the first time allows you to select specific files, 
(either ocr.test.ts or settlement.test.ts) The file names can be typed in and selected using the arrow keys. 

Individual test files should show output similar to:

```text
ocr.test.ts
Test Files  1 passed (1)
Tests       19 passed (19)

settlement.test.ts
Test Files  1 passed (1)
Tests       35 passed (35)
```

**Run with verbose output** (shows every individual test name and pass/fail):

```
npm test -- --run --reporter=verbose
```

A passing run looks like:

```
 Test Files  2 passed (2)
      Tests  54 passed (54)
```

---

## Features

- **Add people** — create groups of participants, or use Large Group Split for bigger crowds
- **Log expenses** — description, amount, and who paid
- **Pays for** — mark one person as covering others (e.g. Dad covers Mum, Son, Daughter), or have individual payments
- **Scan receipt** — upload a photo; OCR reads the total automatically
- **Settlements** — minimum-transaction algorithm works out exactly who pays who and how much
- **History** — save completed sessions and mark them as settled
- **Dark mode** — toggle in the top right; persists across browser sessions
- **Hints** — hover tooltips on section headings; toggle off when not needed
- **Persistence** — all state is saved to localStorage and restored on reload

---

## Project Structure

```
xpense-splitter/
├── src/
│   ├── components/           React UI components
│   │   ├── PeoplePanel.tsx
│   │   ├── ExpenseForm.tsx
│   │   ├── ExpenseList.tsx
│   │   ├── SummaryPanel.tsx
│   │   ├── SettlementPanel.tsx
│   │   ├── HistoryPanel.tsx
│   │   ├── ReceiptScanner.tsx
│   │   └── SectionHeading.tsx
│   ├── hooks/                Custom React hooks
│   │   ├── useExpenses.ts    State management
│   │   ├── useLocalStorage.ts
│   │   └── useDarkMode.ts
│   ├── lib/                  Pure logic (no React)
│   │   ├── settlement.ts     Balance and transaction algorithms
│   │   ├── ocr.ts            Receipt scanning utilities
│   │   └── __tests__/
│   │       ├── settlement.test.ts
│   │       └── ocr.test.ts
│   ├── context/
│   │   └── HintsContext.ts
│   ├── types/
│   │   └── index.ts          Shared TypeScript interfaces
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

---

## Useful Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (first-time setup) |
| `npm run dev` | Start the local development server |
| `npm run build` | Build a production-ready bundle |
| `npm test -- --run` | Run all unit tests once |
| `npm test` | Run tests in watch mode |
| `npm test -- --run --reporter=verbose` | Run tests with full output |
| `npm run preview` | Preview the production build locally |

