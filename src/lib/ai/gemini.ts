import { GoogleGenAI } from "@google/genai";

export interface GeminiGenerationResult {
  text: string | null;
  engine: "gemini-3.5-flash-lite" | "gemini-3.8-flash" | "gemini-4-hydrogen" | "gemini-flash-latest" | "local-analytical-engine";
  modelUsed?: string;
  diagnostic?: string;
}

// Fast Flash models first so serverless routes complete well within Vercel timeouts
const MODEL_CANDIDATES = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-4-hydrogen",
  "gemini-flash-latest",
] as const;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout after ${ms}ms`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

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

  // Try enterprise mode first for AQ.* keys, falling back to standard client if needed
  const clients = isExpressKey
    ? [new GoogleGenAI({ apiKey, enterprise: true }), new GoogleGenAI({ apiKey })]
    : [new GoogleGenAI({ apiKey })];

  let lastDiagnostic = "";

  for (const client of clients) {
    const isEnterpriseClient = client.vertexai;

    for (const model of MODEL_CANDIDATES) {
      if (!isEnterpriseClient) {
        try {
          const interaction = await withTimeout(
            client.interactions.create({
              model,
              system_instruction: params.systemInstruction,
              input: params.prompt,
              store: false,
            }),
            5500
          );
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
        const response = await withTimeout(
          client.models.generateContent({
            model,
            contents: params.prompt,
            config: {
              systemInstruction: params.systemInstruction,
            },
          }),
          5500
        );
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
