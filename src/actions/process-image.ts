'use server';

export type ProcessImageResult<T> = 
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

export interface OCRProcessedData {
  productName: string;
  barcode: string;
  price: number;
  stock: number;
}

export async function processImageAction(formData: FormData): Promise<ProcessImageResult<OCRProcessedData>> {
  try {
    const file = formData.get('image') as File;
    if (!file) {
      return {
        success: false,
        error: { code: 'MISSING_FILE', message: 'İşlenecek görsel dosyası bulunamadı.' }
      };
    }

    // Gemini OCR/AI API çağrısı simülasyonu / entegrasyonu
    const apiResponse = await callGeminiOCR(file);

    if (!apiResponse || typeof apiResponse !== 'object') {
      return {
        success: false,
        error: { code: 'INVALID_API_RESPONSE', message: 'OCR servisinden geçersiz yanıt alındı.' }
      };
    }

    // Yanıt yapısı doğrulama (Validation)
    const { productName, barcode, price, stock } = apiResponse;
    if (!productName || !barcode || typeof price !== 'number') {
      return {
        success: false,
        error: { code: 'SCHEMA_VALIDATION_FAILED', message: 'AI veri şeması doğrulanamadı, eksik alanlar var.' }
      };
    }

    return {
      success: true,
      data: { productName, barcode, price, stock: stock || 0 }
    };

  } catch (error: any) {
    console.error('[StokNet] processImageAction error:', error.message || error);
    return {
      success: false,
      error: { 
        code: 'OCR_SERVICE_EXCEPTION', 
        message: error.message || 'Görsel işlenirken beklenmeyen bir hata oluştu.' 
      }
    };
  }
}

async function callGeminiOCR(file: File): Promise<any> {
  // Gerçek AI/Gemini API entegrasyon mantığı burada yer alır
  return { productName: 'Örnek Ürün', barcode: '8690000000001', price: 49.99, stock: 100 };
}
