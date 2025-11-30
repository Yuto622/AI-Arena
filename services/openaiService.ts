import { GoogleGenAI } from "@google/genai";
import { ServiceResponse } from "../types";

const getOpenAIResponse = async (prompt: string): Promise<ServiceResponse> => {
  // 1. Try to use Real API if key exists in environment
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (apiKey) {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!response.ok) {
        // If real API fails, we might want to throw or fall back. 
        // Here we throw to let the user know their key is invalid if they provided one.
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `OpenAI Error: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        content: data.choices?.[0]?.message?.content || "No content returned.",
        isSimulated: false
      };
    } catch (error: any) {
      console.error("OpenAI API Error:", error);
      // If environment key is invalid, we could fallback, but usually better to report error.
      // However, for this specific request, we fallback if the key fetch failed to ensure continuity?
      // No, if key is present but fails, it's an error. 
      throw new Error(error.message || "Failed to fetch from OpenAI");
    }
  }

  // 2. FALLBACK: Simulation Mode using Gemini
  if (!process.env.API_KEY) {
    throw new Error("Gemini API Key is missing. Cannot simulate ChatGPT.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are ChatGPT, a large language model trained by OpenAI. Respond to the user's prompt exactly as ChatGPT would, maintaining its typical helpful, neutral, and slightly formal tone. Do not mention you are Gemini."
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

export { getOpenAIResponse };