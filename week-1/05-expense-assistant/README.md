# 05 — AI Smart Expense Assistant

**Concept:** Multiple custom tools; JavaScript does all arithmetic · **Endpoint:** `POST /expenses/chat`

## Setup and run
```bash
cd week-1
npm install
cp .env.example .env   # add your own keys
npm run expenses
```

## Example request
```bash
curl -s -X POST http://localhost:3000/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'
```
Success: HTTP 200 `{"response": "..."}` · Invalid input: HTTP 400 `{"error": "..."}` · AI failure / empty answer: HTTP 502.

## Test requests
| Request | Expected behaviour |
| --- | --- |
| How much have I spent? | INR 13,500 |
| How much did I spend on food? | INR 2,200 |
| Which category is highest? | Shopping (INR 5,500) |
| How much budget remains? | INR 6,500 |
| Can I spend another INR 8,000? | Exceeds budget by INR 1,500 |
| How can I reduce expenses? | Suggestions based on breakdown |
| How much did I spend on rent? | No recorded category |

## Implementation notes
- Required tools: `get_total_expenses`, `get_category_expenses`, `get_expense_breakdown`, `get_budget_status`.
- Extra `check_affordability` tool so the model never does arithmetic.
- **Bonus:** `add_expense` validates a positive amount and only writes when the request body has `confirmAdd: true`; data is in memory and resets on restart.

## Live Test Screenshots & Agent Terminal Logs
![Smart Expense Assistant Live Responses](screenshots/responses.png)

![Smart Expense Assistant Agent Terminal Tool Logs](screenshots/terminal-logs.png)
