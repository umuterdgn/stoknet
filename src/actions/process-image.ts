'use server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function processImageAction(imageBase64: string) {
  try {
    if (!imageBase64) throw new Error('Görsel verisi bulunamadı.');
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          inlineData: {
            data: cleanBase64,
            mimeType: 'image/jpeg',
          },
        },
        {
          text: 'Bu görseldeki ürünleri, barkodları, fiyatları ve stok adetlerini JSON formatında (urunAdi, barkod, fiyat, stok) listele.'
        }
      ],
    });
    
    return { success: true, data: response.text };
  } catch (error: any) {
    console.error('OCR İşleme Hatası:', error);
    return { success: false, error: error.message || 'OCR işlemi başarısız.' };
  }
}
