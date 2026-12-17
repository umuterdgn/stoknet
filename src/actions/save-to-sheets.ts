'use server';

import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';

const SHEETS_ID = process.env.GOOGLE_SHEETS_ID;
const SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const SERVICE_ACCOUNT_KEY = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.replace(/\\n/g, '\n');

let doc: GoogleSpreadsheet | null = null;

async function getDoc(): Promise<GoogleSpreadsheet | null> {
  if (doc) return doc;

  if (!SHEETS_ID || !SERVICE_ACCOUNT_EMAIL || !SERVICE_ACCOUNT_KEY) {
    return null;
  }

  try {
    const serviceAccountAuth = new JWT({
      email: SERVICE_ACCOUNT_EMAIL,
      key: SERVICE_ACCOUNT_KEY,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    doc = new GoogleSpreadsheet(SHEETS_ID, serviceAccountAuth);
    await doc.loadInfo();
    return doc;
  } catch (error) {
    console.error('Google Sheets init error:', error);
    return null;
  }
}

export async function checkSheetsConfig(): Promise<SheetsConfigStatus> {
  const spreadsheet = await getDoc();
  if (!spreadsheet) {
    return { configured: false, error: 'Google Sheets yapılandırması eksik' };
  }
  return { configured: true, sheetTitle: spreadsheet.title };
}

export interface SheetsConfigStatus {
  configured: boolean;
  sheetTitle?: string;
  error?: string;
}

export interface SheetRecord {
  id: number;
  barkod: string;
  marka: string;
  urunAdi: string;
  olcu: string;
  kategori: string;
  alisFiyati: number;
  satisFiyati: number;
  stok: number;
  olusturmaTarihi: string;
  guncellemeTarihi: string;
  fotograf?: string;
  kullanici: string;
}

export async function saveRecordToSheets(payload: Record<string, any>): Promise<{ success: boolean; error?: string }> {
  try {
    const spreadsheet = await getDoc();
    if (!spreadsheet) {
      return { success: false, error: 'Google Sheets bağlantısı yapılandırılmamış' };
    }

    const sheet = spreadsheet.sheetsByIndex[0];
    await sheet.addRow(payload);

    return { success: true };
  } catch (error: any) {
    console.error('saveRecordToSheets error:', error);
    return { success: false, error: error.message || 'Sheets kaydetme hatası' };
  }
}

export async function syncAllToSheets(records: SheetRecord[]): Promise<{ success: boolean; synced?: number; error?: string }> {
  try {
    const spreadsheet = await getDoc();
    if (!spreadsheet) {
      return { success: false, error: 'Google Sheets bağlantısı yapılandırılmamış' };
    }

    const sheet = spreadsheet.sheetsByIndex[0];

    // Clear existing rows (keep header)
    const rows = await sheet.getRows();
    for (const row of rows) {
      await row.delete();
    }

    // Add all records
    for (const record of records) {
      await sheet.addRow(record);
    }

    return { success: true, synced: records.length };
  } catch (error: any) {
    console.error('syncAllToSheets error:', error);
    return { success: false, error: error.message || 'Senkronizasyon hatası' };
  }
}
