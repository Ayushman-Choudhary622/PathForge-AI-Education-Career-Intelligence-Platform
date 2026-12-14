import { GoogleGenAI } from "@google/genai";

export interface GeminiGenerationResult {
  text: string | null;
  engine: "gemini-4-hydrogen" | "local-analytical-engine";
  modelUsed?: string;
}

export async function generateWithGemini(params: {
  systemInstruction: string;
  prompt: string;
  apiKeyOverride?: string;
}): Promise<GeminiGenerationResult> {
  const apiKey = (params.apiKeyOverride || process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return {
      text: null,
      engine: "local-analytical-engine",
    };
  }

  try {
    const client = new GoogleGenAI({ apiKey });
    const interaction = await client.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction: params.systemInstruction,
      input: params.prompt,
      store: false,
    });

    const output = interaction.output_text?.trim() || null;
    if (!output) {
      return {
        text: null,
        engine: "local-analytical-engine",
      };
    }

    return {
      text: output,
      engine: "gemini-4-hydrogen",
      modelUsed: "gemini-4-hydrogen",
    };
  } catch {
    return {
      text: null,
      engine: "local-analytical-engine",
    };
  }
}
