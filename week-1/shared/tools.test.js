// Offline checks of the deterministic business logic (no API keys needed): node shared/tools.test.js
import assert from "node:assert/strict";
import { getUniversityInformation } from "../04-university-helpdesk/data.js";
import { expenses, getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus, checkAffordability, addExpense } from "../05-expense-assistant/data.js";
import { findProduct, searchProduct, filterProducts, checkStock, calculateTotal } from "../06-shopping-advisor/data.js";

// 04 — University Helpdesk
assert.equal(getUniversityInformation("  Attendance ").information, "Students must maintain a minimum attendance of 75%.");
assert.equal(getUniversityInformation("exams").topic, "examination");
assert.equal(getUniversityInformation("hostel wifi").found, false);

// 05 — Expense Assistant
assert.equal(getTotalExpenses(), 13500);
assert.equal(getCategoryExpenses("Food").total, 2200);
assert.equal(getCategoryExpenses("rent").found, false);
assert.equal(getExpenseBreakdown()[0].category, "shopping");
assert.equal(getExpenseBreakdown()[0].amount, 5500);
assert.equal(getBudgetStatus().remaining, 6500);
assert.equal(checkAffordability(8000).exceedsBy, 1500);
assert.throws(() => checkAffordability(0));
assert.throws(() => checkAffordability(Infinity));
assert.throws(() => addExpense("food", -100));
assert.throws(() => addExpense("   ", 500));
const added = addExpense("  Books ", 500);
assert.equal(added.category, "books");
assert.equal(getTotalExpenses(), 14000);
expenses.pop(); // restore starter data
assert.equal(getTotalExpenses(), 13500);

// 06 — Shopping Advisor
assert.equal(searchProduct("macbook air").product.price, 90000);
assert.equal(findProduct("   "), undefined);
assert.equal(searchProduct("   ").found, false);
assert.deepEqual(filterProducts({ category: "laptop", maxPrice: 60000 }).products.map((p) => p.name), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
assert.deepEqual(filterProducts({ category: "laptops", maxPrice: 60000 }).products.map((p) => p.name), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
assert.deepEqual(filterProducts({ category: "accessory" }).products.map((p) => p.name), ["Logitech Mouse", "Mechanical Keyboard"]);
assert.deepEqual(filterProducts({ maxPrice: 5000 }).products.map((p) => p.name), ["Logitech Mouse", "Mechanical Keyboard"]);
assert.deepEqual(filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 }).products.filter((p) => p.inStock).map((p) => p.name), ["ASUS Vivobook"]);
assert.equal(filterProducts({ category: "phones" }).availableCategories.length, 2);
assert.equal(checkStock("Dell Inspiron").inStock, false);

const bundle = calculateTotal([{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 2 }], 60000);
assert.equal(bundle.total, 58000);
assert.equal(bundle.withinBudget, true);
assert.equal(bundle.difference, 2000);
assert.equal(bundle.allInStock, true);

const overStock = calculateTotal([{ productName: "ASUS Vivobook", quantity: 10 }], 600000);
assert.equal(overStock.allInStock, false);
assert.equal(overStock.items[0].sufficientStock, false);

const unknownBundle = calculateTotal([{ productName: "Nonexistent Gadget", quantity: 1 }], 60000);
assert.equal(unknownBundle.allFound, false);
assert.equal(unknownBundle.withinBudget, null);
assert.equal(unknownBundle.allInStock, false);

assert.throws(() => calculateTotal([{ productName: "ASUS Vivobook", quantity: 0 }]));
assert.throws(() => calculateTotal([{ productName: "ASUS Vivobook", quantity: 1 }], -100));

console.log("All deterministic tool tests passed.");
