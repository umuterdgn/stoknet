"use server";

import { GoogleSpreadsheet } from "google-spreadsheet";
import { JWT } from "google-auth-library";
import { formatLocationLabel, type ProductRecord } from "@/types/inventory";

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

const SHEET_HEADERS = [
  "Satır No",
  "Barkod",
  "Barkod Tipi",
  "Marka",
  "Ürün Adı",
  "Ölçü",
  "Stok",
  "Konum",
  "Kategori",
  "Ürün Grubu",
  "Alış Fiyatı",
  "Satış Fiyatı",
  "Kullanıcı",
  "Zaman Damgası",
];

function extractId(input: string): string {
  const trimmed = (input || "").trim();
  if (!trimmed) return "";
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : trimmed;
}

export async function checkSheetsConfig(): Promise<SheetsConfigStatus> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || "";
  const key = process.env.GOOGLE_PRIVATE_KEY || "";
  const defaultSheetId = process.env.GOOGLE_SHEET_ID || "";

  let masked = "";
  if (email && email.includes("@")) {
    const [left, right] = email.split("@");
    masked = `${left.slice(0, 4)}***@${right}`;
  }

  return {
    hasServiceAccount: Boolean(email && key),
    defaultSheetId,
    serviceEmail: email,
    serviceEmailMasked: masked,
  };
}

async function getAuthorizedSheet(sheetIdOverride?: string, sheetName?: string) {
  const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawPrivateKey = process.env.GOOGLE_PRIVATE_KEY;
  const targetSheetId = extractId(sheetIdOverride || "") || process.env.GOOGLE_SHEET_ID || "";

  if (!serviceAccountEmail || !rawPrivateKey) {
    throw new Error(
      "Google Servis Hesabı anahtarı (.env.local içinde GOOGLE_SERVICE_ACCOUNT_EMAIL ve GOOGLE_PRIVATE_KEY) tanımlı değil."
    );
  }

  if (!targetSheetId) {
    throw new Error(
      "Google E-Tablo ID'si belirtilmedi. Sistem sekmesinden Tablo URL'si veya ID'si girin."
    );
  }

  const privateKey = rawPrivateKey
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n");
  const auth = new JWT({
    email: serviceAccountEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const doc = new GoogleSpreadsheet(targetSheetId, auth);
  await doc.loadInfo();

  const desiredName = (sheetName || "").trim();
  let sheet = desiredName ? doc.sheetsByTitle[desiredName] : doc.sheetsByIndex[0];

  if (!sheet && desiredName) {
    // Fallback to first sheet if named sheet doesn't exist, or create it
    try {
      sheet = await doc.addSheet({ title: desiredName, headerValues: SHEET_HEADERS });
    } catch {
      sheet = doc.sheetsByIndex[0];
    }
  }

  if (!sheet) {
    throw new Error("Google E-Tablosunda çalışma sayfası bulunamadı.");
  }

  return sheet;
}

function recordToRow(record: ProductRecord) {
  return [
    record.id,
    record.barkod,
    record.barkodTipi === "sistem" ? "sistem" : "okunan",
    record.marka,
    record.urunAdi,
    record.olcu || "",
    record.stok,
    formatLocationLabel(record.konum),
    record.kategori || "",
    record.urunGrubu || "",
    record.alisFiyati !== null && record.alisFiyati !== undefined ? record.alisFiyati : "",
    record.satisFiyati !== null && record.satisFiyati !== undefined ? record.satisFiyati : "",
    record.kullanici || "admin",
    record.olusturmaTarihi || new Date().toLocaleString("tr-TR"),
  ];
}

export async function saveRecordToSheets(
  record: ProductRecord,
  sheetIdOverride?: string,
  sheetName?: string
): Promise<SaveToSheetsResponse> {
  try {
    const sheet = await getAuthorizedSheet(sheetIdOverride, sheetName);

    try {
      await sheet.loadHeaderRow();
      if (!sheet.headerValues || sheet.headerValues.length < SHEET_HEADERS.length) {
        await sheet.setHeaderRow(SHEET_HEADERS);
      }
    } catch {
      await sheet.setHeaderRow(SHEET_HEADERS);
    }

    await sheet.addRow(recordToRow(record));

    return {
      success: true,
      message: "Kayıt Google E-Tabloya eklendi.",
    };
  } catch (error: unknown) {
    console.error("Google Sheets saveRecord error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Google E-Tabloya kaydedilirken hata oluştu.",
    };
  }
}

export async function syncAllToSheets(
  records: ProductRecord[],
  sheetIdOverride?: string,
  sheetName?: string
): Promise<SaveToSheetsResponse> {
  try {
    const sheet = await getAuthorizedSheet(sheetIdOverride, sheetName);

    await sheet.clear();
    await sheet.setHeaderRow(SHEET_HEADERS);

    if (records.length > 0) {
      const sorted = [...records].sort((a, b) => a.id - b.id);
      await sheet.addRows(sorted.map(recordToRow));
    }

    return {
      success: true,
      syncedCount: records.length,
      message: `${records.length} kayıt Google E-Tablo ile senkronize edildi.`,
    };
  } catch (error: unknown) {
    console.error("Google Sheets syncAll error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Google E-Tablo senkronizasyonu başarısız.",
    };
  }
}
