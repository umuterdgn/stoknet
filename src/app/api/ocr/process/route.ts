import { NextRequest, NextResponse } from 'next/server';
import { processImageAction } from '@/actions/process-image';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageBase64 } = body;

    if (!imageBase64) {
      return NextResponse.json(
        { success: false, error: 'Görsel verisi (imageBase64) gereklidir.' },
        { status: 400 }
      );
    }

    const result = await processImageAction(imageBase64);
    
    if (!result.success) {
      return NextResponse.json(result, { status: 500 });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('OCR API Route Hatası:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Sunucu hatası oluştu.' },
      { status: 500 }
    );
  }
}
