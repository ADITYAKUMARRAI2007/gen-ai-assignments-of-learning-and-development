# 06 — AI Shopping Advisor and Market Comparison Agent

**Concept:** Internal custom tools + Tavily in one agent · **Endpoint:** `POST /shopping/chat`

## Setup and run
```bash
cd week-1
npm install
cp .env.example .env   # add your own keys
npm run shopping
```

## Example request
```bash
curl -s -X POST http://localhost:3000/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'
```
Success: HTTP 200 `{"response": "..."}` · Invalid input: HTTP 400 `{"error": "..."}` · AI failure / empty answer: HTTP 502.

## Test requests
| Request | Expected behaviour |
| --- | --- |
| Price of MacBook Air? | INR 90,000 (internal lookup) |
| Laptops ≤ INR 60,000? | Lenovo, ASUS, Dell, with stock shown |
| Is Dell Inspiron available? | Out of stock |
| Available 16GB laptop within INR 60,000 | ASUS Vivobook |
| Compare ASUS Vivobook with online prices | Store tool + Tavily, labelled prices, model-uncertainty note |
| Laptop and accessories within INR 60,000 | Several lookups + calculate_total |
| What is an operating system? | Direct answer, no tools |

## Implementation notes
- Tools: `search_product`, `filter_products` (category, inclusive maxPrice, minRamGB), `check_stock`, Tavily.
- Filtering happens in JavaScript; out-of-stock items are never offered as buyable.
- **Bonus:** `calculate_total` sums selected products and quantities, validates stock sufficiency, and checks the budget.

## Live Test Screenshots & Agent Terminal Logs
![Shopping Advisor Agent Live Responses](screenshots/responses.png)

![Shopping Advisor Agent Terminal Tool Logs](screenshots/terminal-logs.png)
