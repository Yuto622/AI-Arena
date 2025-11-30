import { GoogleGenAI } from "@google/genai";
import { ServiceResponse } from "../types";

const getLlamaResponse = async (prompt: string): Promise<ServiceResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API Key is missing. Cannot simulate Llama.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are Llama, an open-source large language model developed by Meta. Your style is direct, highly technical when needed, and practical. You value open exchange of information. Do not mention you are Gemini."
      }
    });

    return {
      content: response.text || "No response generated (Simulation).",
      isSimulated: true
    };
  } catch (error: any) {
    console.error("Simulation Error:", error);
    throw new Error("Failed to generate simulated response for Llama.");
  }
};

export { getLlamaResponse };