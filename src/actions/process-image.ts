'use server';
import { GoogleGenAI } from "@google/genai";

export interface OcrResult {
  success: boolean;
  source?: "ai";
  marka: string;
  urunAdi: string;
  olcu: string;
  barkod: string;
  koliAdedi?: number | null;
  error?: string;
}

export interface VisualCountResult {
  success: boolean;
  adet: number;
  aciklama: string;
  error?: string;
}

const VISION_MODELS = [
  ...(process.env.GEMINI_VISION_MODEL ? [process.env.GEMINI_VISION_MODEL] : []),
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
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
  return new GoogleGenAI({ apiKey });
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
    "Sen uzman bir depo, hırdavat, elektrik ve perakende ürün etiket okuma asistanısın.",
    "Fotoğraftaki ARKA PLANI, insanları, yüzleri, kıyafetleri veya elleri TAMAMEN YOKSAY.",
    "Ürün uzakta, açılı veya küçük görünse bile kadrajdaki ana ÜRÜNÜN kutusuna, ambalajına, logosuna, etiketine ve üzerindeki tüm yazılara dikkatlice odaklan.",
    "Ürünün markasını (logo veya yazıdan), ürün adını/modelini, varsa ölçü/ebat/miktar/ağırlık/watt/volt bilgisini, varsa barkod numarasını ve kutu/paket üzerinde '12 Adet', '24 PCS', '10 lu' gibi koli/paket içi adet yazıyorsa sadece sayısını (koliAdedi) oku.",
    "Eğer bir alan fotoğrafta hiç görünmüyorsa boş bırak (string için \"\", koliAdedi için null); ASLA anlamsız harf uydurma.",
    'SADECE şu geçerli JSON formatını döndür: {"marka": "", "urunAdi": "", "olcu": "", "barkod": "", "koliAdedi": null}',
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

      const parsedKoli =
        typeof parsed.koliAdedi === "number" && parsed.koliAdedi > 1
          ? Math.round(parsed.koliAdedi)
          : typeof parsed.koliAdedi === "string" && parseInt(parsed.koliAdedi, 10) > 1
            ? parseInt(parsed.koliAdedi, 10)
            : null;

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
        koliAdedi: parsedKoli,
      };
    } catch (err: unknown) {
      lastError = err instanceof Error ? err.message : String(err);
      console.warn(`[RequestID: ${reqId}] Model ${model} başarısız: ${lastError}`);
      // Fail fast on project/auth errors so local Tesseract OCR runs immediately
      if (/PERMISSION_DENIED|API_KEY_INVALID|SERVICE_DISABLED|403|401/i.test(lastError)) {
        break;
      }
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

/**
 * Ultra-low-cost text-only AI parser: cleans & structures raw Tesseract OCR text into brand/product/size/barcode.
 * ~10x cheaper than sending an image.
 */
export async function parseLabelTextWithAi(
  rawText: string,
  requestId?: string
): Promise<OcrResult> {
  const reqId = requestId || `txt_${Date.now()}`;
  const apiKey = process.env.GEMINI_API_KEY;
  const cleanedRaw = rawText.trim().slice(0, 800);

  if (!apiKey || cleanedRaw.length < 4) {
    return {
      success: false,
      marka: "",
      urunAdi: "",
      olcu: "",
      barkod: "",
      error: !apiKey ? "GEMINI_API_KEY tanımlı değil." : "Yeterli metin yok.",
    };
  }

  const client = createGenAiClient(apiKey);
  const prompt = [
    "Aşağıdaki ham OCR metni bir depo/hırdavat/elektrik ürünü etiketinden Tesseract ile okunmuştur ve bozuk harfler/gürültü içerebilir.",
    "Anlamsız gürültü kelimelerini yoksay; sadece gerçek ürünün markasını, ürün adını/modelini, varsa ölçü/ebat/güç bilgisini ve barkod numarasını ayıkla.",
    "Emin olmadığın alanları BOŞ STRING (\"\") bırak, ASLA uydurma.",
    'SADECE şu JSON formatını döndür: {"marka": "", "urunAdi": "", "olcu": "", "barkod": ""}',
    `Ham OCR Metni:\n"""\n${cleanedRaw}\n"""`,
  ].join(" ");

  let lastError = "Metin ayrıştırılamadı.";

  for (const model of VISION_MODELS) {
    try {
      const response = await client.models.generateContent({
        model,
        config: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      const resAny = response as { text?: string | (() => string) };
      const responseText = typeof resAny?.text === "function" ? resAny.text() : resAny?.text;
      if (!responseText) continue;

      const parsed = extractJsonObject(responseText);
      if (!parsed) continue;

      console.log(`[RequestID: ${reqId}] Tesseract+AI metin ayrıştırma başarılı (${model})`);

      const parsedKoli =
        typeof parsed.koliAdedi === "number" && parsed.koliAdedi > 1
          ? Math.round(parsed.koliAdedi)
          : typeof parsed.koliAdedi === "string" && parseInt(parsed.koliAdedi, 10) > 1
            ? parseInt(parsed.koliAdedi, 10)
            : null;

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
        koliAdedi: parsedKoli,
      };
    } catch (err: unknown) {
      lastError = err instanceof Error ? err.message : String(err);
      console.warn(`[RequestID: ${reqId}] Metin AI (${model}) başarısız: ${lastError}`);
      if (/PERMISSION_DENIED|API_KEY_INVALID|SERVICE_DISABLED|403|401/i.test(lastError)) {
        break;
      }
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
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/PERMISSION_DENIED|API_KEY_INVALID|SERVICE_DISABLED|403|401/i.test(msg)) {
        break;
      }
    }
  }

  return { success: false, barkod: "", error: "Barkod okunamadı." };
}

/**
 * Counts visible product units / boxes / items in a shelf or stack photo using Gemini Vision.
 */
export async function countItemsInImage(
  base64Image: string,
  productHint?: string,
  requestId?: string
): Promise<VisualCountResult> {
  const reqId = requestId || `cnt_${Date.now()}`;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      success: false,
      adet: 0,
      aciklama: "",
      error: "GEMINI_API_KEY tanımlı değil.",
    };
  }

  const client = createGenAiClient(apiKey);
  const { mimeType, data: base64Data } = extractMimeAndBase64(base64Image);
  const hintText = productHint?.trim()
    ? `Aranan/sayılacak ürün ipucu: "${productHint.trim()}". `
    : "";

  const prompt = [
    "Sen uzman bir depo stok sayım asistanısın.",
    hintText,
    "Fotoğrafta görünen aynı türden ürün, kutu, şişe, paket veya parçaları tek tek dikkatlice say.",
    "Arka plandaki alakasız eşyaları, insanları veya rafların kendisini sayma; sadece sayılmak üzere kadraja alınan ürünleri say.",
    "Kısa Türkçe bir açıklama yaz (ör. 'Ön sırada 6, üst sırada 4 olmak üzere toplam 10 kutu tespit edildi').",
    'SADECE şu geçerli JSON formatını döndür: {"adet": 0, "aciklama": ""}',
  ].join(" ");

  let lastError = "Ürünler sayılamadı.";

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
      if (!parsed) continue;

      const rawAdet =
        typeof parsed.adet === "number"
          ? parsed.adet
          : typeof parsed.adet === "string"
            ? parseInt(parsed.adet, 10)
            : 0;
      const adet = isNaN(rawAdet) ? 0 : Math.max(0, Math.round(rawAdet));
      const aciklama = typeof parsed.aciklama === "string" ? parsed.aciklama.trim() : "";

      console.log(`[RequestID: ${reqId}] Görsel Sayım (${model}): ${adet} adet`);
      return { success: true, adet, aciklama };
    } catch (err: unknown) {
      lastError = err instanceof Error ? err.message : String(err);
      console.warn(`[RequestID: ${reqId}] Görsel Sayım (${model}) başarısız: ${lastError}`);
      if (/PERMISSION_DENIED|API_KEY_INVALID|SERVICE_DISABLED|403|401/i.test(lastError)) {
        break;
      }
    }
  }

  return { success: false, adet: 0, aciklama: "", error: lastError };
}
