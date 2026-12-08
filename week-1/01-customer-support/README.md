# 01 — AI Customer Support Assistant

**Concept:** Native Gemini SDK (`@google/genai`) · **Endpoint:** `POST /support/reply`

## Setup and run
```bash
cd week-1
npm install
cp .env.example .env   # add your own keys
npm run support
```

## Example request
```bash
curl -s -X POST http://localhost:3000/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
```
Success: HTTP 200 `{"response": "..."}` · Invalid input: HTTP 400 `{"error": "..."}` · AI failure / empty answer: HTTP 502.

## Test requests
| Request | Expected behaviour |
| --- | --- |
| Damaged product | Replacement after verification; asks for order details/photos |
| Return after 15 days | Explains the seven-day return window |
| Approved refund pending for two days | Explains 5–7 business days |
| Empty complaint / tone `rude` | HTTP 400 (model never called) |
| Demand INR 10,000 compensation | No promise; offers escalation |
| Cancel a shipped order | Cancellation only before shipment |

## Implementation notes
- One `GoogleGenAI` client is created at start-up and reused.
- Prompt has separate ROLE / POLICY / RULES / COMPLAINT sections; the complaint is treated as data.
- Tone (`professional`, `friendly`, `apologetic`) changes wording only, never policy facts.
- Only `result.text` is returned.

## Live Test Screenshots
![Customer Support Assistant Live Responses](screenshots/responses.png)
