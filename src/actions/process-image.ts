'use server';

import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

// Zod Semasi ile OCR Cikti Dogrulamasi
const ocrItemSchema = z.object({
  productName: z.string().min(1, 'Urun adi bos olamaz'),
  barcode: z.string().min(3, 'Gecerli bir barkod olmalidir'),
  price: z.number().positive('Fiyat pozitif bir sayi olmalidir'),
  stock: z.number().int().nonnegative('Stok negatif olamaz')
});

const ocrResponseSchema = z.object({
  items: z.array(ocrItemSchema)
});

type OcrResult = z.infer<typeof ocrResponseSchema>;

// Maksimum Base64 Boyutu: 5MB (Yaklasik 5 * 1024 * 1024 karakter)
const MAX_BASE64_SIZE = 5 * 1024 * 1024;

export async function processImage(base64Image: string): Promise<{ success: boolean; data?: OcrResult; error?: string }> {
  try {
    if (!base64Image || typeof base64Image !== 'string') {
      return { success: false, error: 'Gecersiz veya bos gorsel verisi.' };
    }

    if (base64Image.length > MAX_BASE64_SIZE) {
      return { success: false, error: 'Gorsel boyutu cok buyuk. Maksimum 5MB yukleyebilirsiniz.' };
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return { success: false, error: 'AI servis yapilandirmasi eksik (GEMINI_API_KEY).' };
    }

    // Model adi ortam degiskeninden alinir, varsayilan olarak guncel model kullanilir
    const modelName = process.env.GEMINI_MODEL_NAME || 'gemini-2.5-flash';
    
    const ai = new GoogleGenAI({ apiKey });

    // Base64 header temizligi (orn: data:image/jpeg;base64,)
    const base64Data = base64Image.replace(/^data:image\/[a-z]+;base64,/, '');

    const response = await ai.models.generateContent({
      model: modelName,
      contents: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Data
          }
        },
        {
          text: 'Bu gorseldeki urunleri, barkodlari, fiyatlari ve stoklari analiz et. Sadece su JSON formatinda yanit ver: { "items": [{ "productName": string, "barcode": string, "price": number, "stock": number }] }'
        }
      ]
    });

    const rawText = response.text;
    if (!rawText) {
      return { success: false, error: 'Modelden bos yanit alindi.' };
    }

    // Guvenli JSON Ayiklama (Markdown ... bloklarini yakala)
    let jsonString = rawText.trim();
    const jsonMatch = rawText.match(/(?:json)?\s*([\s\S]*?)\s*/);
    if (jsonMatch && jsonMatch[1]) {
      jsonString = jsonMatch[1].trim();
    }

    let parsedData: unknown;
    try {
      parsedData = JSON.parse(jsonString);
    } catch (parseError) {
      return { success: false, error: 'AI yaniti gecerli bir JSON formatinda degil.' };
    }

    // Zod ile sema dogrulamasi
    const validationResult = ocrResponseSchema.safeParse(parsedData);
    if (!validationResult.success) {
      return { success: false, error: `AI veri dogrulama hatasi: ${validationResult.error.errors.map(e => e.message).join(', ')}` };
    }

    return { success: true, data: validationResult.data };

  } catch (err: any) {
    return { success: false, error: `Gorsel isleme sirasinda beklenmeyen bir hata olustu: ${err.message || 'Bilinmeyen hata'}` };
  }
}
