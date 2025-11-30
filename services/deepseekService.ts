import { GoogleGenAI } from "@google/genai";
import { ServiceResponse } from "../types";

const getDeepSeekResponse = async (prompt: string): Promise<ServiceResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API Key is missing. Cannot simulate DeepSeek.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are DeepSeek, an AI model focused on coding and math. You are highly analytical, precise, and favor logic. Your responses often include code snippets or step-by-step reasoning. Do not mention you are Gemini."
      }
    });

    return {
      content: response.text || "No response generated (Simulation).",
      isSimulated: true
    };
  } catch (error: any) {
    console.error("Simulation Error:", error);
    throw new Error("Failed to generate simulated response for DeepSeek.");
  }
};

export { getDeepSeekResponse };