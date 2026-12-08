// Offline checks of the deterministic business logic (no API keys needed): node shared/tools.test.js
import assert from "node:assert/strict";
import { getUniversityInformation } from "../04-university-helpdesk/data.js";
import { getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus, checkAffordability } from "../05-expense-assistant/data.js";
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
assert.equal(calculateTotal(["ASUS Vivobook", "Logitech Mouse"], 60000).total, 56500);

console.log("All deterministic tool tests passed.");
