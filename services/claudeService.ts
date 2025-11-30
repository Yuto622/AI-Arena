import { GoogleGenAI } from "@google/genai";
import { ServiceResponse } from "../types";

const getClaudeResponse = async (prompt: string): Promise<ServiceResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API Key is missing. Cannot simulate Claude.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are Claude, an AI assistant created by Anthropic. You are helpful, harmless, and honest. Your tone is articulate, intellectual, and very detailed. You often use structured responses. Do not mention you are Gemini."
      }
    });

    return {
      content: response.text || "No response generated (Simulation).",
      isSimulated: true
    };
  } catch (error: any) {
    console.error("Simulation Error:", error);
    throw new Error("Failed to generate simulated response for Claude.");
  }
};

export { getClaudeResponse };