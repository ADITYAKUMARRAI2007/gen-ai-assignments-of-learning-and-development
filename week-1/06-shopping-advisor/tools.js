import { tool } from "langchain";
import { z } from "zod";
import { TavilySearch } from "@langchain/tavily";
import { searchProduct, filterProducts, checkStock, calculateTotal } from "./data.js";

const run = (name, args, fn) => {
  const out = fn();
  console.log(`[tool] ${name}(${JSON.stringify(args)}) -> ${JSON.stringify(out)}`);
  return JSON.stringify(out);
};

export const searchProductTool = tool(async ({ productName }) => run("search_product", { productName }, () => searchProduct(productName)), {
  name: "search_product",
  description: "Get one product from OUR STORE catalogue by name: store price (INR), category, RAM and stock.",
  schema: z.object({ productName: z.string().trim().min(1).describe("Product name, e.g. 'MacBook Air'") }),
});

export const filterProductsTool = tool(async (args) => run("filter_products", args, () => filterProducts(args)), {
  name: "filter_products",
  description: "List OUR STORE products, optionally filtered by category ('laptop' or 'accessories'), max price (inclusive, INR) and minimum RAM in GB. Results include stock.",
  schema: z.object({
    category: z.string().trim().min(1).optional().describe("Optional category: 'laptop' or 'accessories'"),
    maxPrice: z.number().nonnegative().finite().optional().describe("Maximum price in INR, inclusive (non-negative)"),
    minRamGB: z.number().positive().finite().optional().describe("Minimum RAM in GB"),
  }),
});

export const checkStockTool = tool(async ({ productName }) => run("check_stock", { productName }, () => checkStock(productName)), {
  name: "check_stock",
  description: "Check whether a product in OUR STORE is currently available.",
  schema: z.object({ productName: z.string().trim().min(1).describe("Product name") }),
});

// Bonus tool: combined price, stock sufficiency and budget check for selected products and quantities.
export const calculateTotalTool = tool(async ({ items, budget }) => run("calculate_total", { items, budget }, () => calculateTotal(items, budget)), {
  name: "calculate_total",
  description: "Combined store price of selected products and quantities, checking stock sufficiency and whether the total fits a budget (INR).",
  schema: z.object({
    items: z
      .array(
        z.object({
          productName: z.string().trim().min(1).describe("Store product name"),
          quantity: z.number().int().positive().default(1).describe("Quantity to buy (positive integer)"),
        })
      )
      .min(1)
      .describe("Selected store products with quantities"),
    budget: z.number().nonnegative().finite().optional().describe("Optional budget in INR (non-negative)"),
  }),
});

export function createShoppingTools() {
  const tavily = new TavilySearch({ maxResults: 5, topic: "general", searchDepth: "basic" });
  return [searchProductTool, filterProductsTool, checkStockTool, calculateTotalTool, tavily];
}
