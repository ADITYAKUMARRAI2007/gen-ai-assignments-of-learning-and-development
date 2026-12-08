import { tool } from "langchain";
import { z } from "zod";
import { getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus, checkAffordability, addExpense } from "./data.js";

const run = (name, args, fn) => {
  const out = fn();
  console.log(`[tool] ${name}(${JSON.stringify(args)}) -> ${JSON.stringify(out)}`);
  return JSON.stringify(out);
};

export const totalTool = tool(async () => run("get_total_expenses", {}, () => ({ currency: "INR", totalSpent: getTotalExpenses() })), {
  name: "get_total_expenses",
  description: "Total amount spent this month across all categories (INR).",
  schema: z.object({}),
});

export const categoryTool = tool(async ({ category }) => run("get_category_expenses", { category }, () => getCategoryExpenses(category)), {
  name: "get_category_expenses",
  description: "Total spent in ONE category this month (INR), or a not-found result if the category has no records.",
  schema: z.object({ category: z.string().min(1).describe("Expense category, e.g. food, travel, shopping, entertainment, utilities") }),
});

export const breakdownTool = tool(async () => run("get_expense_breakdown", {}, getExpenseBreakdown), {
  name: "get_expense_breakdown",
  description: "Spending grouped by category, sorted highest first, with each category's share of total. Use for 'highest category' and saving suggestions.",
  schema: z.object({}),
});

export const budgetTool = tool(async () => run("get_budget_status", {}, getBudgetStatus), {
  name: "get_budget_status",
  description: "Monthly budget, total spent and remaining balance (INR).",
  schema: z.object({}),
});

export const affordabilityTool = tool(async ({ amount }) => run("check_affordability", { amount }, () => checkAffordability(amount)), {
  name: "check_affordability",
  description: "Check whether spending an additional amount fits in the remaining budget; returns remaining balance after and how much it would exceed by.",
  schema: z.object({ amount: z.number().positive().finite().describe("Additional amount in INR (positive)") }),
});

/**
 * Bonus: add_expense modifies in-memory data. Permission comes from the APP, not the model:
 * the route passes confirmAdd (from req.body) and the tool refuses unless it is true.
 */
export function createAddExpenseTool({ confirmAdd }) {
  return tool(
    async ({ category, amount }) =>
      run("add_expense", { category, amount, appConfirmed: confirmAdd }, () => {
        if (!confirmAdd)
          return { added: null, note: "Not added: the request did not include confirmAdd=true. Ask the user to resend with explicit confirmation." };
        return { added: addExpense(category, amount), note: "Stored in memory only; it resets when the server restarts." };
      }),
    {
      name: "add_expense",
      description: "Record a NEW expense the user explicitly asked to add. The app itself decides whether adding is permitted.",
      schema: z.object({
        category: z.string().trim().min(1).describe("Expense category"),
        amount: z.number().positive().finite().describe("Amount in INR, positive"),
      }),
    }
  );
}

export function createExpenseTools({ confirmAdd = false } = {}) {
  return [totalTool, categoryTool, breakdownTool, budgetTool, affordabilityTool, createAddExpenseTool({ confirmAdd })];
}
