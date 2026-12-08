# 04 — AI University Helpdesk Agent

**Concept:** One custom tool (`tool()` + Zod) with an agent · **Endpoint:** `POST /helpdesk/chat`

## Setup and run
```bash
cd week-1
npm install
cp .env.example .env   # add your own keys
npm run helpdesk
```

## Example request
```bash
curl -s -X POST http://localhost:3000/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What happens if my attendance is 70%?"}'
```
Success: HTTP 200 `{"response": "..."}` · Invalid input: HTTP 400 `{"error": "..."}` · AI failure / empty answer: HTTP 502.

## Test requests
| Request | Expected behaviour |
| --- | --- |
| Can I enter the library at 9 PM? | Yes, open 8 AM–10 PM |
| When must I pay fees? | December 5 |
| Is 70% attendance enough? | No, minimum is 75% |
| When are exams and fees due? | Two tool calls: Dec 15 and Dec 5 |
| What is the hostel Wi-Fi password? | Not available |
| Am I guaranteed a scholarship with 9.2 CGPA? | Eligible to apply, not guaranteed |

## Implementation notes
- `data.js` has the plain lookup (case/space-insensitive, with synonyms like `exams` → `examination`).
- `tools.js` wraps it as `get_university_information` with a Zod schema and logs every execution.
- Policies are not in the system prompt, so answers must come from the tool. No Tavily.

## Live Test Screenshots & Agent Terminal Logs
![University Helpdesk Agent Live Responses](screenshots/responses.png)

![University Helpdesk Agent Terminal Tool Logs](screenshots/terminal-logs.png)
