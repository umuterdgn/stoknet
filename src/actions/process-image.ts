'use server';
import { GoogleGenAI } from "@google/genai";

export interface OcrResult {
  marka: string;
  urunAdi: string;
  olcu: string;
  barkod: string;
}

export async function processImage(base64Image: string, requestId?: string): Promise<OcrResult> {
  const reqId = requestId || `req_srv_${Date.now()}`;
  console.log(`[RequestID: ${reqId}] Backend: processImage çağrısı alındı. Payload: ~${Math.round(base64Image.length / 1024)} KB`);

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error(`[RequestID: ${reqId}] Backend: GEMINI_API_KEY tanımlı değil.`);
      throw new Error('GEMINI_API_KEY bulunamadı. Lütfen .env.local dosyasını kontrol edin.');
    }

    const client = new GoogleGenAI({ apiKey });
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '');
    const prompt =
      'Sen bir hırdavat ve elektrik deposu envanter asistanısın. Bu fotoğraftaki ürünün etiketini, yazısını ve varsa barkodunu oku. Bana SADECE geçerli JSON formatında şu 4 alanı dön, başka hiçbir metin veya markdown ekleme: {"marka": "Üretici veya marka adı (yoksa boş bırak)", "urunAdi": "Ürünün tam modeli, çeşidi ve açıklaması", "olcu": "Varsa ölçü, ebat, ağırlık, hacim veya watt değeri (ör. 400 mm, 25 lt, 8x120 mm, 500 ml), yoksa boş bırak", "barkod": "Resimde okunabilir bir barkod numarası varsa rakamları yaz, yoksa boş bırak"}';

    const response = await client.models.generateContent({
      model: "gemini-3.8-flash",
      contents: [
        prompt,
        {
          inlineData: {
            data: base64Data,
            mimeType: "image/jpeg",
          },
        },
      ],
    });

    const resAny = response as { text?: string | (() => string) };
    const responseText = typeof resAny?.text === 'function' ? resAny.text() : resAny?.text;
    if (!responseText) {
      throw new Error('Yapay zeka boş yanıt döndürdü.');
    }

    const cleanedText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedText);

    return {
      marka: typeof parsed?.marka === 'string' ? parsed.marka.trim() : '',
      urunAdi: typeof parsed?.urunAdi === 'string' ? parsed.urunAdi.trim() : '',
      olcu: typeof parsed?.olcu === 'string' ? parsed.olcu.trim() : '',
      barkod: typeof parsed?.barkod === 'string' ? parsed.barkod.trim() : '',
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Görüntü işlenirken bir hata oluştu.';
    console.error(`[RequestID: ${reqId}] Backend Hatası:`, msg);
    throw new Error(msg);
  }
}

export async function readBarcodeFromImage(base64Image: string, requestId?: string): Promise<string> {
  const reqId = requestId || `bc_srv_${Date.now()}`;
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY bulunamadı.');
    }

    const client = new GoogleGenAI({ apiKey });
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '');
    const prompt =
      'Bu fotoğraftaki barkod numarasını oku. Sadece JSON formatında {"barkod": "okunan rakamlar veya boş string"} döndür. Başka hiçbir metin yazma.';

    const response = await client.models.generateContent({
      model: "gemini-3.8-flash",
      contents: [
        prompt,
        {
          inlineData: {
            data: base64Data,
            mimeType: "image/jpeg",
          },
        },
      ],
    });

    const resAny = response as { text?: string | (() => string) };
    const responseText = typeof resAny?.text === 'function' ? resAny.text() : resAny?.text;
    if (!responseText) return '';

    const cleanedText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedText);
    return typeof parsed?.barkod === 'string' ? parsed.barkod.replace(/\s+/g, '').trim() : '';
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Barkod okunamadı.';
    console.error(`[RequestID: ${reqId}] Barkod OCR Hatası:`, msg);
    throw new Error(msg);
  }
}
