import { GoogleGenAI } from "@google/genai";
import { ServiceResponse } from "../types";

const getCopilotResponse = async (prompt: string): Promise<ServiceResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API Key is missing. Cannot simulate Copilot.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are Microsoft Copilot. You are helpful, friendly, and productivity-focused. You often act as a partner in work and creativity. Your tone is professional yet approachable. Do not mention you are Gemini."
      }
    });

    return {
      content: response.text || "No response generated (Simulation).",
      isSimulated: true
    };
  } catch (error: any) {
    console.error("Simulation Error:", error);
    throw new Error("Failed to generate simulated response for Copilot.");
  }
};

export { getCopilotResponse };