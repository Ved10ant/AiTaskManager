import { GoogleGenerativeAI } from "@google/generative-ai";

export const analyzeTaskWithAI = async (title, description) => {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is missing");

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY); // created at call time
  const model = genAI.getGenerativeModel({
    model: "gemini-3.5-flash",
    generationConfig: { responseMimeType: "application/json" }, // forces valid JSON
  });

  const prompt = `Analyze this task and return JSON only:
{"requiredSkills": ["short lowercase skill names"], "difficulty": "Easy|Medium|Hard", "estimatedHours": 0}

Title: ${title}
Description: ${description}`;

  const result = await model.generateContent(prompt);
  const parsed = JSON.parse(result.response.text());
  parsed.requiredSkills = (parsed.requiredSkills || []).map(s => String(s).trim().toLowerCase());
  return parsed;
};