# Week 1 — Live test log (2026-12-09)

**Status: the live end-to-end app tests did NOT run to completion.** No app returned a live AI answer in this session. What was checked and what is still to do is listed below. No API key, or any part of one, appears in this file.

## 1. Environment
- `week-1/.env` created from `.env.example`: `GEMINI_API_KEY` and `GOOGLE_API_KEY` (same Gemini key), `GEMINI_MODEL`, `TAVILY_API_KEY`, `PORT=3000`.
- `.env` is git-ignored: `../.gitignore` line 2 is `.env`.
- Variables the code reads: `GEMINI_API_KEY` (01–06, required), `GOOGLE_API_KEY` (fallback in `shared/model.js`), `GEMINI_MODEL`, `TAVILY_API_KEY` (03, 06, required; read by `@langchain/tavily`), `PORT`.
- Startup note: `@google/genai` prints "Both GOOGLE_API_KEY and GEMINI_API_KEY are set. Using GOOGLE_API_KEY." Harmless, because both hold the same key.

## 2. Direct key checks
| Key | Call | Result |
| --- | --- | --- |
| Tavily | `POST api.tavily.com/search` ("Node.js backend developer skills") | **200**, real results (e.g. educative.io "Most in-demand skills for Node.js developer roles"). Key accepted. |
| Gemini | `GET generativelanguage.googleapis.com/v1beta/models` | **200**, model list returned. Key accepted. |
| Gemini | `POST …/models/gemini-2.5-flash:generateContent` | **404**: "This model models/gemini-2.5-flash is no longer available to new users. Please update your code to use models/gemini-3.5-flash-lite…" |
| Gemini | `GET …/models/gemini-3.5-flash` | **200** (exists, supports generateContent). |
| Gemini | `POST …:generateContent` for gemini-3.5-flash / 3.5-flash-lite / 3.1-flash-lite / 2.5-flash-lite / flash-latest | **404 with an empty body**. The test sandbox's network proxy mangles URLs that contain `:` in the path (it reported the host as "5-flashnerateContent"). This is a test-environment limit, not a key or code problem. Not verified from a normal terminal. |

## 3. Fix made
- **Model retired:** `gemini-2.5-flash` is no longer served to this key. The default was changed to `gemini-3.5-flash` in `.env`, `.env.example`, `shared/model.js` and `01-customer-support/index.js`.
- **README mismatch:** `05-expense-assistant/README.md` said `userConfirmed`; the code uses `confirmAdd: true`. Fixed the README.
- The earlier review fixes are unchanged. `npm run test:tools` → "All deterministic tool tests passed." `node --check` passes for all six `index.js` files.

## 4. App runs: blocked in the test sandbox
| App | Requests prepared | Live result |
| --- | --- | --- |
| 01 customer-support | 8 (5 README cases, empty complaint, tone `rude`, malformed JSON) | Not completed |
| 02 interview-evaluator | 7 (correct, partial, incorrect, irrelevant, injection, referenceAnswer, empty answer) | Not run |
| 03 career-research | 6 (Backend/India, Frontend, AI Engineer with `[]` and 6 weeks, Germany, missing targetRole, weeks=0) | Not run |
| 04 university-helpdesk | 7 (attendance 70%, library 9 PM, fees, exams+fees, Wi-Fi, scholarship, empty prompt) | Not run |
| 05 expense-assistant | 11 (total, food, highest+remaining, 8000, rent, reduce, add without/with `confirmAdd: true`, food after add, confirmAdd "yes", missing prompt) | Not run |
| 06 shopping-advisor | 9 (MacBook price, laptops ≤60000, Dell stock, 16GB ≤60000, online compare, calculate_total with quantities, calculate_total with iPhone 15, OS question, prompt=42) | Not run |

Why:
1. The sandbox forbids `listen()` on TCP ports and on Unix sockets (`listen EPERM 0.0.0.0:3101` and `listen EPERM …/s01.sock`). Express cannot serve.
2. An in-process runner fed requests to the unchanged Express server over an in-memory connection. App 01 started ("Customer Support Assistant listening…"), but its first request never came back. The run was stopped after about 30 minutes.
3. Further direct Gemini diagnostics from the sandbox were refused.

## 5. To finish from a normal Terminal (outside the sandbox)
```bash
cd week-1
npm run test:tools
npm run support      # then use the curl examples in each app's README, Ctrl+C, next app
```
Every README lists its test requests. Watch the terminal for the `[tool] …` / `[career] model requested tool …` lines (03–06).
