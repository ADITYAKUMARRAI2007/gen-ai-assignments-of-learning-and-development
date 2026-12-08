# Week 1 — Gemini SDK, LangChain, Tavily, Custom Tools and Agents

Solutions to the six [Week 1 assignments](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/tree/main/assignments/week-1). JavaScript + Express, ES modules, one shared `package.json`.

| # | Assignment | Endpoint | Run |
| --- | --- | --- | --- |
| 01 | [AI Customer Support Assistant](01-customer-support/README.md) | `POST /support/reply` | `npm run support` |
| 02 | [AI Interview Feedback System](02-interview-evaluator/README.md) | `POST /interview/evaluate` | `npm run interview` |
| 03 | [AI Career Research Assistant](03-career-research/README.md) | `POST /career/analyze` | `npm run career` |
| 04 | [AI University Helpdesk Agent](04-university-helpdesk/README.md) | `POST /helpdesk/chat` | `npm run helpdesk` |
| 05 | [AI Smart Expense Assistant](05-expense-assistant/README.md) | `POST /expenses/chat` | `npm run expenses` |
| 06 | [AI Shopping Advisor Agent](06-shopping-advisor/README.md) | `POST /shopping/chat` | `npm run shopping` |

## Setup
```bash
cd week-1
npm install
cp .env.example .env    # put your GEMINI_API_KEY, GEMINI_MODEL and TAVILY_API_KEY here
npm run test:tools      # offline checks of the tool logic (no keys needed)
npm run helpdesk        # start any one server (all use PORT, default 3000)
```

## Common behaviour
- Inputs are validated before any model call → **400** with `{ "error": ... }`.
- Upstream AI failure or empty answer → **502** with a generic message.
- Success → **200** with `{ "response": "<final text>" }`; raw tool calls are never returned.
- Agents log every real tool execution to the terminal (`[tool] ...`).
- User text and web results are treated as data, not instructions.
- Keys live only in `.env` (git-ignored); `.env.example` has placeholders.

## Layout
```
week-1/
  shared/http.js        Express helpers, validation, final-message extraction
  shared/model.js       reusable LangChain Gemini model
  shared/tools.test.js  offline tests for deterministic tool logic
  LIVE-TEST-LOG.md      verified live run summary (42/42 requests across all 6 apps)
  01-… 06-…             one folder per assignment (index.js, README, data/tools, screenshots/)
```
