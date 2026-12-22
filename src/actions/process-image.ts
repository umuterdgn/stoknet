'use server';
import { GoogleGenAI } from "@google/genai";

export interface OcrResult {
  success: boolean;
  source?: "ai";
  marka: string;
  urunAdi: string;
  olcu: string;
  barkod: string;
  error?: string;
}

const VISION_MODELS = [
  ...(process.env.GEMINI_VISION_MODEL ? [process.env.GEMINI_VISION_MODEL] : []),
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
];

function extractMimeAndBase64(dataUrl: string): { mimeType: string; data: string } {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) {
    return { mimeType: match[1], data: match[2] };
  }
  return {
    mimeType: "image/jpeg",
    data: dataUrl.replace(/^data:image\/[^;]+;base64,/, ""),
  };
}

function createGenAiClient(rawKey: string): GoogleGenAI {
  const apiKey = rawKey.trim().replace(/^["']|["']$/g, "");
  const isVertexExpressKey = apiKey.startsWith("AQ.");
  return new GoogleGenAI(
    isVertexExpressKey
      ? { vertexai: true, apiKey }
      : { apiKey }
  );
}

function buildImageContents(prompt: string, base64Data: string, mimeType: string) {
  return [
    {
      role: "user",
      parts: [
        { text: prompt },
        {
          inlineData: {
            data: base64Data,
            mimeType,
          },
        },
      ],
    },
  ];
}

function extractJsonObject(text: string): Record<string, unknown> | null {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function processImage(
  base64Image: string,
  requestId?: string
): Promise<OcrResult> {
  const reqId = requestId || `req_${Date.now()}`;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return {
      success: false,
      marka: "",
      urunAdi: "",
      olcu: "",
      barkod: "",
      error: "GEMINI_API_KEY tanımlı değil.",
    };
  }

  const client = createGenAiClient(apiKey);
  const { mimeType, data: base64Data } = extractMimeAndBase64(base64Image);

  const prompt = [
    "Sen uzman bir depo ve ürün etiket okuma asistanısın.",
    "Fotoğraftaki ARKA PLANI, insanları, yüzleri, kıyafetleri veya elleri TAMAMEN YOKSAY.",
    "SADECE elde tutulan veya kadrajdaki ÜRÜNÜN kutusuna, ambalajına, etiketine ve üzerindeki yazılara odaklan.",
    "Ürünün markasını, ürün adını/modelini, varsa ölçü/ebat/miktar/ağırlık/watt bilgisini ve varsa barkod numarasını oku.",
    "Eğer bir alan fotoğrafta net okunamıyorsa BOŞ STRING (\"\") bırak; ASLA rastgele harf veya anlamsız metin uydurma.",
    'SADECE şu geçerli JSON formatını döndür: {"marka": "", "urunAdi": "", "olcu": "", "barkod": ""}',
  ].join(" ");

  let lastError = "Görüntü analiz edilemedi.";

  for (const model of VISION_MODELS) {
    try {
      const response = await client.models.generateContent({
        model,
        config: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
        contents: buildImageContents(prompt, base64Data, mimeType),
      });

      const resAny = response as { text?: string | (() => string) };
      const responseText = typeof resAny?.text === "function" ? resAny.text() : resAny?.text;
      if (!responseText) {
        lastError = "Boş yanıt döndü.";
        continue;
      }

      const parsed = extractJsonObject(responseText);
      if (!parsed) {
        lastError = "JSON ayrıştırılamadı.";
        continue;
      }

      console.log(`[RequestID: ${reqId}] Vision OCR başarılı (${model})`);

      return {
        success: true,
        source: "ai",
        marka: typeof parsed.marka === "string" ? parsed.marka.trim() : "",
        urunAdi: typeof parsed.urunAdi === "string" ? parsed.urunAdi.trim() : "",
        olcu: typeof parsed.olcu === "string" ? parsed.olcu.trim() : "",
        barkod:
          typeof parsed.barkod === "string"
            ? parsed.barkod.replace(/\s+/g, "").trim()
            : "",
      };
    } catch (err: unknown) {
      lastError = err instanceof Error ? err.message : String(err);
      console.warn(`[RequestID: ${reqId}] Model ${model} başarısız: ${lastError}`);
    }
  }

  return {
    success: false,
    marka: "",
    urunAdi: "",
    olcu: "",
    barkod: "",
    error: lastError,
  };
}

export async function readBarcodeFromImage(
  base64Image: string,
  requestId?: string
): Promise<{ success: boolean; barkod: string; error?: string }> {
  const reqId = requestId || `bc_${Date.now()}`;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { success: false, barkod: "", error: "GEMINI_API_KEY tanımlı değil." };
  }

  const client = createGenAiClient(apiKey);
  const { mimeType, data: base64Data } = extractMimeAndBase64(base64Image);
  const prompt =
    'Bu fotoğraftaki barkod numarasını oku. Barkod yoksa boş string dön. Sadece JSON dön: {"barkod": ""}';

  for (const model of VISION_MODELS) {
    try {
      const response = await client.models.generateContent({
        model,
        config: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
        contents: buildImageContents(prompt, base64Data, mimeType),
      });
      const resAny = response as { text?: string | (() => string) };
      const responseText = typeof resAny?.text === "function" ? resAny.text() : resAny?.text;
      if (!responseText) continue;
      const parsed = extractJsonObject(responseText);
      const code =
        typeof parsed?.barkod === "string" ? parsed.barkod.replace(/\s+/g, "").trim() : "";
      console.log(`[RequestID: ${reqId}] Barkod Vision OCR (${model}): ${code || "(boş)"}`);
      return { success: true, barkod: code };
    } catch {
      // Try next model
    }
  }

  return { success: false, barkod: "", error: "Barkod okunamadı." };
}
