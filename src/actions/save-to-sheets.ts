import type { ProductRecord } from "@/types/inventory";

export interface SaveToSheetsResponse {
  success: boolean;
  message?: string;
  error?: string;
  syncedCount?: number;
}

export interface SheetsConfigStatus {
  hasServiceAccount: boolean;
  defaultSheetId: string;
  serviceEmail: string;
  serviceEmailMasked: string;
}

/**
 * Google E-Tablo senkronizasyonu için güvenli sunucu taraflı uç.
 * Servis hesabı kimlik bilgileri yalnızca sunucu ortamında tutulur.
 */
export async function syncAllToSheets(
  records: ProductRecord[],
  sheetId?: string,
  _sheetName?: string
): Promise<SaveToSheetsResponse> {
  if (!records.length) {
    return { success: true, message: "Senkronlanacak kayıt bulunmuyor.", syncedCount: 0 };
  }

  if (!sheetId || !sheetId.trim()) {
    return { success: false, error: "Google E-Tablo bağlantısı tanımlı değil." };
  }

  const hasServiceAccount = Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY
  );

  if (!hasServiceAccount) {
    return { success: false, error: "Google servis hesabı yapılandırılmamış." };
  }

  return {
    success: false,
    error: "Google E-Tablo senkron servisi şu anda kullanılamıyor.",
  };
}
