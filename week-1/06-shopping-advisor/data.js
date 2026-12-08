// Fictional store catalogue (INR).
export const products = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

const norm = (s) => String(s).trim().toLowerCase();
const ramGB = (p) => (p.ram ? parseInt(p.ram, 10) : null);
const view = (p) => ({ ...p, inStock: p.stock > 0, availability: p.stock > 0 ? `In stock (${p.stock})` : "Out of stock" });

const CATEGORY_ALIASES = {
  laptops: "laptop",
  notebook: "laptop",
  notebooks: "laptop",
  accessory: "accessories",
};
const AVAILABLE_CATEGORIES = [...new Set(products.map((p) => p.category))];

export function findProduct(productName) {
  const q = norm(productName);
  if (!q) return undefined;
  return products.find((p) => norm(p.name) === q) ?? products.find((p) => norm(p.name).includes(q) || q.includes(norm(p.name)));
}

export function searchProduct(productName) {
  const p = findProduct(productName);
  return p ? { found: true, product: view(p) } : { found: false, message: `No product named "${productName}" in the store.`, available: products.map((x) => x.name) };
}

export function filterProducts({ category, maxPrice, minRamGB }) {
  if (maxPrice !== undefined && (typeof maxPrice !== "number" || !Number.isFinite(maxPrice) || maxPrice < 0))
    return { error: "maxPrice must be a non-negative finite number.", count: 0, products: [] };
  if (minRamGB !== undefined && (typeof minRamGB !== "number" || !Number.isFinite(minRamGB) || minRamGB <= 0))
    return { error: "minRamGB must be a positive finite number.", count: 0, products: [] };

  const rawCategory = category === undefined ? undefined : norm(category);
  const c = rawCategory ? (CATEGORY_ALIASES[rawCategory] ?? rawCategory) : undefined;
  if (c !== undefined && !AVAILABLE_CATEGORIES.includes(c))
    return { error: `Unknown category "${c}".`, availableCategories: AVAILABLE_CATEGORIES, count: 0, products: [] };

  const items = products
    .filter((p) => c === undefined || p.category === c)
    .filter((p) => maxPrice === undefined || p.price <= maxPrice) // inclusive
    .filter((p) => minRamGB === undefined || (ramGB(p) !== null && ramGB(p) >= minRamGB))
    .sort((a, b) => a.price - b.price)
    .map(view);
  return { category: c ?? "all", filters: { maxPrice: maxPrice ?? null, minRamGB: minRamGB ?? null }, count: items.length, products: items };
}

export function checkStock(productName) {
  const p = findProduct(productName);
  if (!p) return { found: false, message: `No product named "${productName}" in the store.` };
  return { found: true, name: p.name, stock: p.stock, inStock: p.stock > 0, availability: p.stock > 0 ? `In stock (${p.stock} units)` : "Out of stock" };
}

export function calculateTotal(requestedItems, budget) {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0)
    throw new Error("items must be a non-empty array.");
  if (budget !== undefined && (typeof budget !== "number" || !Number.isFinite(budget) || budget < 0))
    throw new Error("budget, when provided, must be a non-negative finite number.");

  const normalized = requestedItems.map((entry) =>
    typeof entry === "string"
      ? { productName: entry, quantity: 1 }
      : { productName: entry?.productName ?? "", quantity: entry?.quantity ?? 1 }
  );

  const invalidQuantities = normalized.filter((e) => !Number.isInteger(e.quantity) || e.quantity <= 0);
  if (invalidQuantities.length)
    throw new Error("Each item quantity must be a positive integer.");

  const lines = normalized.map((e) => ({ requested: e.productName, quantity: e.quantity, product: findProduct(e.productName) }));
  const missing = lines.filter((l) => !l.product).map((l) => l.requested);
  const found = lines
    .filter((l) => l.product)
    .map((l) => ({
      name: l.product.name,
      unitPrice: l.product.price,
      quantity: l.quantity,
      lineTotal: l.product.price * l.quantity,
      availableStock: l.product.stock,
      inStock: l.product.stock > 0,
      sufficientStock: l.product.stock >= l.quantity,
    }));

  const complete = found.length > 0 && missing.length === 0;
  const total = complete ? found.reduce((s, p) => s + p.lineTotal, 0) : null;
  const allAvailable = complete && found.every((p) => p.sufficientStock);
  return {
    items: found,
    notFound: missing,
    allFound: complete,
    total,
    budget: budget ?? null,
    withinBudget: budget === undefined || !complete ? null : total <= budget,
    difference: budget === undefined || !complete ? null : budget - total,
    allAvailable,
    allInStock: allAvailable,
  };
}
