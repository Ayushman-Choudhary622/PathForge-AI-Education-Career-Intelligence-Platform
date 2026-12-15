import { GoogleGenAI } from "@google/genai";

export interface GeminiGenerationResult {
  text: string | null;
  engine: "gemini-4-hydrogen" | "gemini-3.8-flash" | "gemini-3.5-flash-lite" | "gemini-flash-latest" | "local-analytical-engine";
  modelUsed?: string;
  diagnostic?: string;
}

const MODEL_CANDIDATES = [
  "gemini-4-hydrogen",
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
] as const;

export async function generateWithGemini(params: {
  systemInstruction: string;
  prompt: string;
  apiKeyOverride?: string;
}): Promise<GeminiGenerationResult> {
  const apiKey = (params.apiKeyOverride || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
  if (!apiKey) {
    return {
      text: null,
      engine: "local-analytical-engine",
    };
  }

  const isExpressKey = apiKey.startsWith("AQ.") || process.env.GOOGLE_GENAI_USE_VERTEXAI === "true";

  // Try enterprise mode first for AQ.* keys, and also standard client if needed
  const clients = isExpressKey
    ? [new GoogleGenAI({ apiKey, enterprise: true }), new GoogleGenAI({ apiKey })]
    : [new GoogleGenAI({ apiKey })];

  let lastDiagnostic = "";

  for (const client of clients) {
    const isEnterpriseClient = client.vertexai;

    for (const model of MODEL_CANDIDATES) {
      if (!isEnterpriseClient) {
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
        } catch (err) {
          lastDiagnostic = err instanceof Error ? err.message.slice(0, 140) : "interactions error";
        }
      }

      try {
        const response = await client.models.generateContent({
          model,
          contents: params.prompt,
          config: {
            systemInstruction: params.systemInstruction,
          },
        });
        const output = response.text?.trim() || null;
        if (output) {
          return {
            text: output,
            engine: model,
            modelUsed: model,
          };
        }
      } catch (err) {
        lastDiagnostic = err instanceof Error ? err.message.slice(0, 140) : "generateContent error";
      }
    }
  }

  return {
    text: null,
    engine: "local-analytical-engine",
    diagnostic: lastDiagnostic || undefined,
  };
}
