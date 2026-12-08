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
  schema: z.object({ productName: z.string().min(1).describe("Product name, e.g. 'MacBook Air'") }),
});

export const filterProductsTool = tool(async (args) => run("filter_products", args, () => filterProducts(args)), {
  name: "filter_products",
  description: "List OUR STORE products in a category, optionally with max price (inclusive, INR) and minimum RAM in GB. Results include stock.",
  schema: z.object({
    category: z.string().min(1).describe("'laptop' or 'accessories'"),
    maxPrice: z.number().positive().optional().describe("Maximum price in INR, inclusive"),
    minRamGB: z.number().positive().optional().describe("Minimum RAM in GB"),
  }),
});

export const checkStockTool = tool(async ({ productName }) => run("check_stock", { productName }, () => checkStock(productName)), {
  name: "check_stock",
  description: "Check whether a product in OUR STORE is currently available.",
  schema: z.object({ productName: z.string().min(1).describe("Product name") }),
});

// Bonus tool: combined price and budget check.
export const calculateTotalTool = tool(async ({ productNames, budget }) => run("calculate_total", { productNames, budget }, () => calculateTotal(productNames, budget)), {
  name: "calculate_total",
  description: "Combined store price of several selected products and whether it fits a budget (INR).",
  schema: z.object({
    productNames: z.array(z.string().min(1)).min(1).describe("Store product names"),
    budget: z.number().positive().optional().describe("Budget in INR"),
  }),
});

export function createShoppingTools() {
  const tavily = new TavilySearch({ maxResults: 5, topic: "general", searchDepth: "basic" });
  return [searchProductTool, filterProductsTool, checkStockTool, calculateTotalTool, tavily];
}
