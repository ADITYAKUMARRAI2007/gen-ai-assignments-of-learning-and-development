import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";

dotenv.config({ path: new URL("../.env", import.meta.url) });

/** True when value is a string with at least one non-space character. */
export const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

/** True when the given module URL is the direct Node.js entry point. */
export const isMainModule = (metaUrl) => Boolean(process.argv[1]) && fileURLToPath(metaUrl) === path.resolve(process.argv[1]);

/** Express app with JSON parsing and a clean 400 for malformed JSON bodies. */
export function createApp() {
  const app = express();
  app.use(express.json({ limit: "100kb" }));
  app.use((err, _req, res, next) => {
    if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "Request body must be valid JSON." });
    next(err);
  });
  return app;
}

export function badRequest(res, message) {
  return res.status(400).json({ error: message });
}

export function upstreamError(res, err, label = "AI service") {
  console.error(`[${label}] upstream failure:`, err?.message ?? err);
  return res.status(502).json({ error: `The ${label} could not produce a response. Please try again later.` });
}

/** Extract plain text from a LangChain message (string or content-block array). */
export function messageText(message) {
  if (!message) return "";
  if (typeof message.text === "string" && message.text.trim()) return message.text.trim();
  const c = message.content;
  if (typeof c === "string") return c.trim();
  if (Array.isArray(c)) return c.map((p) => (typeof p === "string" ? p : p?.type === "text" ? p.text ?? "" : "")).join("").trim();
  return "";
}

/** Final AI answer from an agent result (last AI message with text). */
export function finalAgentText(result) {
  const msgs = result?.messages ?? [];
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i];
    const type = m?._getType?.() ?? m?.getType?.() ?? m?.type;
    if ((type === "ai" || m?.constructor?.name === "AIMessage") && !(m.tool_calls?.length)) {
      const t = messageText(m);
      if (t) return t;
    }
  }
  return "";
}

/** Log tool calls and tool execution outputs (for terminal evidence). */
export function logToolTrace(label, result) {
  for (const m of result?.messages ?? []) {
    for (const call of m.tool_calls ?? []) console.log(`[${label}] model requested tool ${call.name}(${JSON.stringify(call.args)})`);
    const type = m?._getType?.() ?? m?.getType?.() ?? m?.type;
    if (type === "tool" || m?.constructor?.name === "ToolMessage") {
      const preview = messageText(m).slice(0, 160).replace(/\s+/g, " ");
      console.log(`[${label}] tool executed ${m.name ?? "tool"} -> ${preview}${messageText(m).length > 160 ? "..." : ""}`);
    }
  }
}

/** Require each env var name, or at least one from an alias group (e.g. ["GEMINI_API_KEY", "GOOGLE_API_KEY"]). */
export function requireEnv(...specs) {
  const missing = [];
  for (const spec of specs) {
    if (Array.isArray(spec)) {
      if (!spec.some((n) => process.env[n])) missing.push(spec.join(" or "));
    } else if (!process.env[spec]) {
      missing.push(spec);
    }
  }
  if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(", ")}. Copy .env.example to .env.`);
    process.exit(1);
  }
}

export function listen(app, name) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`${name} listening on http://localhost:${port}`));
}
