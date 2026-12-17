'use server';
import { google } from 'googleapis';

interface SheetRow {
  urunAdi: string;
  barkod: string;
  fiyat: number;
  stok: number;
}

export async function saveToSheetsAction(spreadsheetId: string, rows: SheetRow[], retries = 3) {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });
  const values = rows.map(r => [r.urunAdi, r.barkod, r.fiyat, r.stok]);

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: 'A:D',
        valueInputOption: 'USER_ENTERED',
        requestBody: { values },
      });
      return { success: true };
    } catch (error) {
      if (attempt === retries) throw error;
      await new Promise(res => setTimeout(res, Math.pow(2, attempt) * 1000));
    }
  }
  return { success: false, error: 'Maksimum yeniden deneme sınırına ulaşıldı.' };
}
