'use server';

import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function processImage(formData: FormData): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const file = formData.get('image') as File;
    if (!file) {
      return { success: false, error: 'No image file provided' };
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = file.type;

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Bu görsel bir ürün etiketi veya barkod olabilir. Görselden aşağıdaki bilgileri çıkar:
1. Barkod numarası (varsa)
2. Marka adı
3. Ürün adı
4. Ölçü/birim (örn: 500ml, 1kg, 100g)
5. Kategori önerisi

JSON formatında yanıt ver: {"barkod": "", "marka": "", "urunAdi": "", "olcu": "", "kategori": ""}`;

    const result = await model.generateContent([
      { text: prompt },
      { inlineData: { mimeType, data: base64 } },
    ]);

    const response = await result.response;
    const text = response.text();

    let parsedData = {};
    try {
      const jsonMatch = text.match(/\{.*\}/s);
      if (jsonMatch) {
        parsedData = JSON.parse(jsonMatch[0]);
      }
    } catch {
      // JSON parse failed, return raw text
    }

    return { success: true, data: { ...parsedData, rawText: text } };
  } catch (error: any) {
    console.error('processImage error:', error);
    return { success: false, error: error.message || 'Görsel işleme hatası' };
  }
}

export async function readBarcodeFromImage(formData: FormData): Promise<{ success: boolean; barcode?: string; error?: string }> {
  try {
    const file = formData.get('image') as File;
    if (!file) {
      return { success: false, error: 'No image file provided' };
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = file.type;

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = 'Bu görselden sadece barkod numarasını oku. Sadece barkod numarasını döndür, başka hiçbir metin ekleme. Barkod yoksa "YOK" yaz.';

    const result = await model.generateContent([
      { text: prompt },
      { inlineData: { mimeType, data: base64 } },
    ]);

    const response = await result.response;
    const text = response.text().trim();

    if (text === 'YOK' || !text.match(/^\d{8,14}$/)) {
      return { success: false, error: 'Barkod bulunamadı' };
    }

    return { success: true, barcode: text };
  } catch (error: any) {
    console.error('readBarcodeFromImage error:', error);
    return { success: false, error: error.message || 'Barkod okuma hatası' };
  }
}
