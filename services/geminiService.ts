import { GoogleGenAI } from "@google/genai";
import { ServiceResponse } from "../types";

const getGeminiResponse = async (prompt: string): Promise<ServiceResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API Key is missing (process.env.API_KEY)");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return {
      content: response.text || "No response text generated.",
      isSimulated: false
    };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to fetch from Gemini");
  }
};

export { getGeminiResponse };