import { GoogleGenAI } from "@google/genai";

export interface GeminiGenerationResult {
  text: string | null;
  engine: "gemini-4-hydrogen" | "gemini-3.5-flash-lite" | "local-analytical-engine";
  modelUsed?: string;
}

const MODEL_CANDIDATES = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"] as const;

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

  const client = new GoogleGenAI({ apiKey });

  for (const model of MODEL_CANDIDATES) {
    try {
      const interaction = await client.interactions.create({
        model,
        system_instruction: params.systemInstruction,
        input: params.prompt,
        store: false,
      });

      const output = interaction.output_text?.trim() || null;
      if (output) {
        return {
          text: output,
          engine: model,
          modelUsed: model,
        };
      }
    } catch {
      // Try next free-tier model candidate before falling back locally
    }
  }

  return {
    text: null,
    engine: "local-analytical-engine",
  };
}
