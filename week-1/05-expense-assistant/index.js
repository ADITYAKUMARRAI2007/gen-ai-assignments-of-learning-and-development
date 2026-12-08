import { createAgent } from "langchain";
import { createApp, isNonEmptyString, badRequest, upstreamError, requireEnv, listen, finalAgentText, logToolTrace } from "../shared/http.js";
import { createChatModel } from "../shared/model.js";
import { expenseTools, expenseAuthContext } from "./tools.js";

requireEnv(["GEMINI_API_KEY", "GOOGLE_API_KEY"]);

const SYSTEM_PROMPT = `You are a personal expense assistant. All amounts are INR for one simulated month.
- Get every number from the tools; never do arithmetic yourself. Use check_affordability for "can I spend X" questions.
- Call several tools when a question combines topics (e.g. highest category AND remaining budget).
- If a category has no records, say there is no recorded spending in it; do not guess.
- Base saving suggestions on the actual breakdown (largest discretionary categories first); keep them practical.
- Only use add_expense when the user explicitly asks to add an expense; if the tool reports authorization is required, explain that they must resend with confirmAddExpense: true; when added, mention it is kept in memory and resets on restart.
- Format money like INR 13,500. Answer concisely in plain text.`;

const agent = createAgent({ model: createChatModel(0), tools: expenseTools, systemPrompt: SYSTEM_PROMPT });

const app = createApp();

app.post("/expenses/chat", async (req, res) => {
  const { prompt, confirmAddExpense = false } = req.body ?? {};
  if (!isNonEmptyString(prompt)) return badRequest(res, "prompt must be a non-empty string.");
  if (typeof confirmAddExpense !== "boolean")
    return badRequest(res, "confirmAddExpense, when provided, must be a boolean.");
  try {
    const result = await expenseAuthContext.run({ allowAddExpense: confirmAddExpense }, () =>
      agent.invoke({ messages: [{ role: "user", content: prompt.trim() }] })
    );
    logToolTrace("expenses", result);
    const text = finalAgentText(result);
    if (!text) return upstreamError(res, new Error("Empty agent response"), "expense agent");
    return res.status(200).json({ response: text });
  } catch (err) {
    return upstreamError(res, err, "expense agent");
  }
});

listen(app, "Smart Expense Assistant");
