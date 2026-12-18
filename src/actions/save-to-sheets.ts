"use server";

import { JWT } from "google-auth-library";
import { GoogleSpreadsheet } from "google-spreadsheet";
import type { ProductRecord } from "@/types/inventory";

export interface SheetsConfigStatus {
  hasServiceAccount: boolean;
  serviceEmail: string;
  serviceEmailMasked?: string;
  defaultSheetId?: string;
}

interface SheetsSyncResult {
  success: boolean;
  message?: string;
  error?: string;
}

const SHEET_HEADERS = [
  "ID",
  "Barkod",
  "Barkod Tipi",
  "Marka",
  "Ürün Adı",
  "Ölçü",
  "Stok",
  "Kategori",
  "Ürün Grubu",
  "Alış Fiyatı",
  "Satış Fiyatı",
  "Kullanıcı",
  "Oluşturulma Tarihi",
  "Güncellenme Tarihi",
] as const;

export async function syncAllToSheets(
  records: ProductRecord[],
  spreadsheetId: string,
  sheetTitle: string,
): Promise<SheetsSyncResult> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!email || !privateKey) {
    return {
      success: false,
      error: "Google E-Tablo bağlantısı sunucuda yapılandırılmamış.",
    };
  }

  if (!spreadsheetId.trim()) {
    return { success: false, error: "Google E-Tablo kimliği belirtilmedi." };
  }

  try {
    const auth = new JWT({
      email,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    const spreadsheet = new GoogleSpreadsheet(spreadsheetId.trim(), auth);
    await spreadsheet.loadInfo();

    const title = sheetTitle.trim() || "Ürünler";
    const sheet =
      spreadsheet.sheetsByTitle[title] ??
      (await spreadsheet.addSheet({ title, headerValues: [...SHEET_HEADERS] }));

    await sheet.setHeaderRow([...SHEET_HEADERS]);
    await sheet.clearRows({ start: 2 });

    if (records.length > 0) {
      await sheet.addRows(
        records.map((record) => ({
          ID: record.id,
          "Barkod": record.barkod,
          "Barkod Tipi": record.barkodTipi,
          Marka: record.marka,
          "Ürün Adı": record.urunAdi,
          "Ölçü": record.olcu,
          Stok: record.stok,
          Kategori: record.kategori,
          "Ürün Grubu": record.urunGrubu,
          "Alış Fiyatı": record.alisFiyati ?? "",
          "Satış Fiyatı": record.satisFiyati ?? "",
          Kullanıcı: record.kullanici,
          "Oluşturulma Tarihi": record.olusturmaTarihi,
          "Güncellenme Tarihi": record.guncellemeTarihi ?? "",
        })),
      );
    }

    return {
      success: true,
      message: `${records.length} ürün Google E-Tablo ile senkronize edildi.`,
    };
  } catch {
    return {
      success: false,
      error: "Google E-Tablo senkronizasyonu sırasında bir hata oluştu.",
    };
  }
}
