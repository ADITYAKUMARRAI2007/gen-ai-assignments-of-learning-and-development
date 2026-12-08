# 03 — AI Career Research Assistant

**Concept:** LangChain `createAgent()` + Tavily Search · **Endpoint:** `POST /career/analyze`

## Setup and run
```bash
cd week-1
npm install
cp .env.example .env   # add your own keys
npm run career
```

## Example request
```bash
curl -s -X POST http://localhost:3000/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
```
Success: HTTP 200 `{"response": "..."}` · Invalid input: HTTP 400 `{"error": "..."}` · AI failure / empty answer: HTTP 502.

## Test requests
| Request | Expected behaviour |
| --- | --- |
| Frontend Developer, React skills | Frontend-specific roadmap |
| Backend Developer, Node.js skills | Backend-specific roadmap |
| AI Engineer, `currentSkills: []` | Beginner-friendly plan |
| Location `Germany` | Location-relevant research |
| Invalid Tavily key | HTTP 502 / disclosure, no invented evidence |
| Missing targetRole | HTTP 400 |

## Implementation notes
- The agent must search before making market claims; tool calls are logged to the terminal.
- Sources listed are only URLs that came back from Tavily.
- **Bonus:** optional integer `weeksAvailable` (1–52) changes the roadmap length (default 4).

## Live Test Screenshots & Agent Terminal Logs
![Career Research Assistant Live Responses](screenshots/responses.png)

![Career Research Assistant Agent Terminal Tool Logs](screenshots/terminal-logs.png)
