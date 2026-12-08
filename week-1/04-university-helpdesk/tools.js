import { tool } from "langchain";
import { z } from "zod";
import { getUniversityInformation, universityInformation } from "./data.js";

export const getUniversityInformationTool = tool(
  async ({ topic }) => {
    const result = getUniversityInformation(topic);
    console.log(`[tool] get_university_information(topic="${topic}") -> ${result.found ? "found" : "not found"}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description: `Look up the official university policy for ONE topic. Known topics: ${universityInformation.map((i) => i.topic).join(", ")}. Call once per topic; call several times for questions about several topics.`,
    schema: z.object({
      topic: z.string().trim().min(1).describe("A single policy topic, e.g. 'attendance', 'fees', 'library', 'examination', 'assignments', 'scholarship'"),
    }),
  }
);
