import { GoogleGenAI } from "@google/genai";
import { ServiceResponse } from "../types";

const getGrokResponse = async (prompt: string): Promise<ServiceResponse> => {
  // 1. Try to use Real API if key exists
  const apiKey = process.env.GROK_API_KEY || process.env.XAI_API_KEY;

  if (apiKey) {
    try {
      const response = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-beta", 
          messages: [{ role: "user", content: prompt }],
          stream: false
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `Grok Error: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        content: data.choices?.[0]?.message?.content || "No content returned.",
        isSimulated: false
      };
    } catch (error: any) {
      console.error("Grok API Error:", error);
      throw new Error(error.message || "Failed to fetch from Grok");
    }
  }

  // 2. FALLBACK: Simulation Mode using Gemini
  if (!process.env.API_KEY) {
    throw new Error("Gemini API Key is missing. Cannot simulate Grok.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are Grok, an AI developed by xAI. You have a rebellious streak, a bit of wit, and are modeled after the Hitchhiker's Guide to the Galaxy. Respond with humor, sarcasm, or an edgy twist where appropriate. Do not mention you are Gemini."
      }
    });

    return {
      content: response.text || "No response generated (Simulation).",
      isSimulated: true
    };
  } catch (error: any) {
    console.error("Simulation Error:", error);
    throw new Error("Failed to generate simulated response.");
  }
};

export { getGrokResponse };