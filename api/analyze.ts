import { GoogleGenAI } from "@google/genai";
import { buildDiagnosticPrompt, validateAnalyzeInput } from "../diagnostic";

// Minimal structural request/response shapes used by this handler. Avoids a
// hard dependency on @vercel/node types while staying free of `any`.
interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
}
interface ApiResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
  end(): void;
}

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Comma-separated allowlist of origins permitted to call this endpoint from a
// browser cross-origin. Same-origin requests from the app itself never need
// CORS headers, so this can stay empty in a standard single-origin deployment.
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

function applyCors(req: ApiRequest, res: ApiResponse) {
  const origin = Array.isArray(req.headers.origin)
    ? req.headers.origin[0]
    : req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  applyCors(req, res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const validation = validateAnalyzeInput(req.body);
  if (validation.error || !validation.value) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: buildDiagnosticPrompt(validation.value),
    });

    res.json({ analysis: response.text });
  } catch (error) {
    console.error("Error calling Gemini API on Vercel:", error);
    res.status(500).json({
      error: "Error interno al analizar los datos con Gemini AI en Vercel.",
    });
  }
}
