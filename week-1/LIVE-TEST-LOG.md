# Week 1 — Live End-to-End Test Log

**Status: ALL 6 assignments passed live end-to-end testing (42/42 requests, 0 upstream errors).**  
Model used: `gemini-3.5-flash-lite` · Tavily live search enabled for `03` and `06` · Offline tests (`npm run test:tools`) passing.  
No API keys or secrets appear in this file or in any screenshot.

## Summary by Assignment

| # | Assignment | Endpoint | Requests Tested | Result | Response Screenshot | Agent Terminal Logs |
| --- | --- | --- | ---: | --- | --- | --- |
| 01 | AI Customer Support Assistant | `POST /support/reply` | 7 (5 × 200, 2 × 400) | Pass | [responses.png](01-customer-support/screenshots/responses.png) | N/A (SDK only) |
| 02 | AI Interview Feedback System | `POST /interview/evaluate` | 6 (5 × 200, 1 × 400) | Pass | [responses.png](02-interview-evaluator/screenshots/responses.png) | N/A (`llm.invoke` only) |
| 03 | AI Career Research Assistant | `POST /career/analyze` | 6 (4 × 200, 2 × 400) | Pass | [responses.png](03-career-research/screenshots/responses.png) | [terminal-logs.png](03-career-research/screenshots/terminal-logs.png) |
| 04 | AI University Helpdesk Agent | `POST /helpdesk/chat` | 7 (6 × 200, 1 × 400) | Pass | [responses.png](04-university-helpdesk/screenshots/responses.png) | [terminal-logs.png](04-university-helpdesk/screenshots/terminal-logs.png) |
| 05 | AI Smart Expense Assistant | `POST /expenses/chat` | 8 (7 × 200, 1 × 400) | Pass | [responses.png](05-expense-assistant/screenshots/responses.png) | [terminal-logs.png](05-expense-assistant/screenshots/terminal-logs.png) |
| 06 | AI Shopping Advisor Agent | `POST /shopping/chat` | 8 (7 × 200, 1 × 400) | Pass | [responses.png](06-shopping-advisor/screenshots/responses.png) | [terminal-logs.png](06-shopping-advisor/screenshots/terminal-logs.png) |

## Verified Tool Execution Highlights (Agents 03–06)

- **03 — Career Research Assistant:** Executed live `tavily_search` queries for Backend Developer (India), Frontend Developer (India), AI Engineer (`currentSkills: []`, 6-week bonus roadmap), and Backend Developer (Germany), returning source URLs directly from retrieved results.
- **04 — University Helpdesk Agent:** Executed `get_university_information` for `library`, `fees`, `attendance`, multi-topic `examination` + `fees` (two tool calls in one request), and `scholarship` (eligible to apply, not guaranteed), while refusing to invent a hostel Wi-Fi password.
- **05 — Smart Expense Assistant:** Executed `get_total_expenses` (INR 13,500), `get_category_expenses` (`food` = INR 2,200; `rent` = not found), combined `get_expense_breakdown` + `get_budget_status` (Shopping INR 5,500; remaining INR 6,500), `check_affordability` (+INR 8,000 exceeds by INR 1,500), and bonus `add_expense` (blocked when `confirmAdd` omitted; persisted in memory when `confirmAdd: true`).
- **06 — Shopping Advisor Agent:** Executed internal-only `search_product` (MacBook Air INR 90,000), `filter_products` (laptops ≤ INR 60,000 and 16GB RAM ≤ INR 60,000 → ASUS Vivobook), `check_stock` (Dell Inspiron out of stock), combined `search_product` + `tavily_search` for ASUS Vivobook online comparison, bonus `calculate_total` with quantities (`1 ASUS Vivobook + 2 Logitech Mice = INR 58,000`, within INR 60,000 budget, stock sufficient), and answered "What is an operating system?" directly without invoking tools.

## Re-running Locally
```bash
cd week-1
npm install
cp .env.example .env    # add your GEMINI_API_KEY and TAVILY_API_KEY
npm run test:tools      # offline deterministic tool tests
npm run support         # or interview / career / helpdesk / expenses / shopping
```
