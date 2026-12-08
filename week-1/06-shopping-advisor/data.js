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

export function findProduct(productName) {
  const q = norm(productName);
  return products.find((p) => norm(p.name) === q) ?? products.find((p) => norm(p.name).includes(q) || q.includes(norm(p.name)));
}

export function searchProduct(productName) {
  const p = findProduct(productName);
  return p ? { found: true, product: view(p) } : { found: false, message: `No product named "${productName}" in the store.`, available: products.map((x) => x.name) };
}

export function filterProducts({ category, maxPrice, minRamGB }) {
  const c = norm(category);
  const items = products
    .filter((p) => p.category === c)
    .filter((p) => maxPrice === undefined || p.price <= maxPrice) // inclusive
    .filter((p) => minRamGB === undefined || (ramGB(p) !== null && ramGB(p) >= minRamGB))
    .sort((a, b) => a.price - b.price)
    .map(view);
  return { category: c, filters: { maxPrice: maxPrice ?? null, minRamGB: minRamGB ?? null }, count: items.length, products: items };
}

export function checkStock(productName) {
  const p = findProduct(productName);
  if (!p) return { found: false, message: `No product named "${productName}" in the store.` };
  return { found: true, name: p.name, stock: p.stock, inStock: p.stock > 0, availability: p.stock > 0 ? `In stock (${p.stock} units)` : "Out of stock" };
}

export function calculateTotal(productNames, budget) {
  const lines = productNames.map((n) => ({ requested: n, product: findProduct(n) }));
  const missing = lines.filter((l) => !l.product).map((l) => l.requested);
  const found = lines.filter((l) => l.product).map((l) => ({ name: l.product.name, price: l.product.price, inStock: l.product.stock > 0 }));
  const total = found.reduce((s, p) => s + p.price, 0);
  return { items: found, notFound: missing, total, budget: budget ?? null, withinBudget: budget === undefined ? null : total <= budget, difference: budget === undefined ? null : budget - total, allInStock: found.every((p) => p.inStock) };
}
