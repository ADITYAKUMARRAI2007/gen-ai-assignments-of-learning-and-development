import { ChatGoogle } from "@langchain/google";

/** One reusable LangChain Gemini chat model for the whole process. */
export function createChatModel(temperature = 0.2) {
  return new ChatGoogle({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
    temperature,
  });
}
