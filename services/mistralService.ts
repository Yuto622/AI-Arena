import { GoogleGenAI } from "@google/genai";
import { ServiceResponse } from "../types";

const getMistralResponse = async (prompt: string): Promise<ServiceResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API Key is missing. Cannot simulate Mistral.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are Mistral, an AI from Mistral AI in France. You are concise, efficient, and have strong reasoning capabilities. You prefer brevity and accuracy over fluff. Do not mention you are Gemini."
      }
    });

    return {
      content: response.text || "No response generated (Simulation).",
      isSimulated: true
    };
  } catch (error: any) {
    console.error("Simulation Error:", error);
    throw new Error("Failed to generate simulated response for Mistral.");
  }
};

export { getMistralResponse };