// Simulated month of expenses (INR). In-memory only: changes reset on restart.
export const expenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];
export const monthlyBudget = 20000;

const norm = (s) => String(s).trim().toLowerCase();

export const getTotalExpenses = () => expenses.reduce((sum, e) => sum + e.amount, 0);

export function getCategoryExpenses(category) {
  const c = norm(category);
  const items = expenses.filter((e) => e.category === c);
  if (!items.length) return { found: false, category: c, message: `No expenses recorded in category "${c}".`, knownCategories: [...new Set(expenses.map((e) => e.category))] };
  return { found: true, category: c, total: items.reduce((s, e) => s + e.amount, 0), transactions: items.length };
}

export function getExpenseBreakdown() {
  const totals = {};
  for (const e of expenses) totals[e.category] = (totals[e.category] ?? 0) + e.amount;
  const total = getTotalExpenses();
  return Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      shareOfSpendingPercent: total > 0 ? Math.round((amount / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function getBudgetStatus() {
  const totalSpent = getTotalExpenses();
  return { monthlyBudget, totalSpent, remaining: monthlyBudget - totalSpent, percentUsed: Math.round((totalSpent / monthlyBudget) * 1000) / 10 };
}

/** Deterministic affordability check so the model never does arithmetic. */
export function checkAffordability(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0)
    throw new Error("amount must be a positive finite number.");
  const { remaining } = getBudgetStatus();
  const after = remaining - amount;
  return { requestedAmount: amount, remainingBefore: remaining, remainingAfter: after, withinBudget: after >= 0, exceedsBy: after < 0 ? -after : 0 };
}

export function addExpense(category, amount) {
  const c = norm(category);
  if (!c) throw new Error("category must be a non-empty string.");
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0)
    throw new Error("amount must be a positive finite number.");
  const id = Math.max(0, ...expenses.map((e) => e.id)) + 1;
  const entry = { id, category: c, amount };
  expenses.push(entry);
  return entry;
}
