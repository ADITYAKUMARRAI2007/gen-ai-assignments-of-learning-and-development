// Offline checks of the deterministic business logic (no API keys needed): node shared/tools.test.js
import assert from "node:assert/strict";
import { getUniversityInformation } from "../04-university-helpdesk/data.js";
import { getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus, checkAffordability, addExpense } from "../05-expense-assistant/data.js";
import { searchProduct, filterProducts, checkStock, calculateTotal } from "../06-shopping-advisor/data.js";

assert.equal(getUniversityInformation("  Attendance ").information, "Students must maintain a minimum attendance of 75%.");
assert.equal(getUniversityInformation("exams").topic, "examination");
assert.equal(getUniversityInformation("hostel wifi").found, false);

assert.equal(getTotalExpenses(), 13500);
assert.equal(getCategoryExpenses("Food").total, 2200);
assert.equal(getCategoryExpenses("rent").found, false);
assert.equal(getExpenseBreakdown()[0].category, "shopping");
assert.equal(getExpenseBreakdown()[0].amount, 5500);
assert.equal(getBudgetStatus().remaining, 6500);
assert.equal(checkAffordability(8000).exceedsBy, 1500);

assert.equal(searchProduct("macbook air").product.price, 90000);
assert.deepEqual(filterProducts({ category: "laptop", maxPrice: 60000 }).products.map((p) => p.name), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
assert.deepEqual(filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 }).products.filter((p) => p.inStock).map((p) => p.name), ["ASUS Vivobook"]);
assert.equal(checkStock("Dell Inspiron").inStock, false);
assert.equal(calculateTotal([{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }], 60000).total, 56500);
assert.equal(calculateTotal([{ productName: "Logitech Mouse", quantity: 3 }]).total, 4500);
assert.equal(calculateTotal([{ productName: "MacBook Air", quantity: 4 }]).allAvailable, false); // only 3 in stock
assert.equal(calculateTotal([{ productName: "Dell Inspiron", quantity: 1 }]).allAvailable, false); // out of stock
const none = calculateTotal([{ productName: "iPhone 15", quantity: 1 }]);
assert.equal(none.total, null);
assert.equal(none.allAvailable, false);
assert.equal(calculateTotal([{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Unknown Phone", quantity: 1 }]).allAvailable, false);
assert.equal(searchProduct("   ").found, false);
assert.equal(checkStock("").found, false);
assert.equal(filterProducts({ category: "laptops", maxPrice: 50000 }).products.length, 1);
assert.equal(filterProducts({ category: "Accessory" }).count, 2);
assert.ok(filterProducts({ category: "phones" }).error);
assert.ok(filterProducts({ category: "laptop", maxPrice: -1 }).error);
assert.ok(filterProducts({ category: "laptop", maxPrice: Infinity }).error);
assert.ok(filterProducts({ category: "laptop", minRamGB: 0 }).error);
assert.ok(filterProducts({ category: "laptop", minRamGB: NaN }).error);
assert.ok(checkAffordability(-5).error);
assert.ok(checkAffordability(Infinity).error);
assert.throws(() => addExpense("food", -10));
assert.throws(() => addExpense("food", Infinity));

console.log("All deterministic tool tests passed.");
