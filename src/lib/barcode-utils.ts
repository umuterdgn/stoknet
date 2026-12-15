import * as XLSX from "xlsx";
import type { ProductRecord } from "@/types/inventory";

/**
 * Generates a valid 13-digit GS1 store-internal EAN-13 barcode (prefix 200-299).
 */
export function generateEAN13(prefix: string, sequence: number): string {
  const cleanPrefix = (prefix || "290").replace(/\D/g, "").slice(0, 3).padEnd(3, "0");
  const seqStr = String(Math.max(1, sequence)).padStart(9, "0").slice(-9);
  const base12 = `${cleanPrefix}${seqStr}`;

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(base12[i], 10);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return `${base12}${checkDigit}`;
}

/**
 * Extracts Google Spreadsheet ID from a full URL or returns the raw ID.
 */
export function extractSheetId(input: string): string {
  const trimmed = (input || "").trim();
  if (!trimmed) return "";
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : trimmed;
}

/**
 * Formats Date to "YYYY-MM-DD HH:mm:ss" in local time.
 */
export function formatDateTime(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/**
 * Formats Date to "HH:mm:ss".
 */
export function formatTime(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/**
 * Returns today's date prefix "YYYY-MM-DD".
 */
export function getTodayPrefix(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Formats numeric price in Turkish Lira or returns "-" if empty.
 */
export function formatPrice(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return "-";
  return `${val.toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ₺`;
}

/**
 * Parses Turkish or dot-decimal price input string to number | null.
 */
export function parsePrice(raw: string): number | null {
  const cleaned = raw.trim().replace(/\./g, "").replace(",", ".");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return isNaN(num) ? null : num;
}

/**
 * Compresses an image DataURL on client-side canvas (max 640x480, JPEG 0.5).
 */
export function compressImage(
  imageSrc: string,
  maxWidth = 640,
  maxHeight = 480,
  quality = 0.5
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => reject(new Error("Görsel yüklenemedi veya bozuk."));
    img.src = imageSrc;
  });
}

/**
 * Generates and downloads a real Excel (.xlsx) workbook of inventory records.
 */
export function exportToExcel(records: ProductRecord[], fileName = "urunler.xlsx"): void {
  const rows = records.map((r) => ({
    "Satır No": r.id,
    Barkod: r.barkod,
    "Barkod Tipi": r.barkodTipi === "sistem" ? "Sistem" : "Okunan",
    Marka: r.marka,
    "Ürün Adı": r.urunAdi,
    "Ölçü / Ebat": r.olcu || "",
    Stok: r.stok,
    Kategori: r.kategori || "",
    "Ürün Grubu": r.urunGrubu || "",
    "Alış Fiyatı (₺)": r.alisFiyati ?? "",
    "Satış Fiyatı (₺)": r.satisFiyati ?? "",
    Kullanıcı: r.kullanici,
    Tarih: r.olusturmaTarihi,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet["!cols"] = [
    { wch: 9 },
    { wch: 16 },
    { wch: 12 },
    { wch: 18 },
    { wch: 32 },
    { wch: 16 },
    { wch: 8 },
    { wch: 22 },
    { wch: 20 },
    { wch: 14 },
    { wch: 14 },
    { wch: 12 },
    { wch: 20 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Ürünler");
  XLSX.writeFile(workbook, fileName);
}

/**
 * Imports products from an uploaded Excel (.xlsx / .xls / .csv) file.
 */
export async function importFromExcel(
  file: File,
  startId: number,
  barcodePrefix: string,
  userName: string
): Promise<ProductRecord[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];

  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  const nowStr = formatDateTime();

  const pick = (row: Record<string, unknown>, keys: string[]): string => {
    for (const k of Object.keys(row)) {
      const normalized = k.trim().toLocaleLowerCase("tr-TR");
      if (keys.some((target) => normalized.includes(target))) {
        const val = row[k];
        if (val !== undefined && val !== null && String(val).trim() !== "") {
          return String(val).trim();
        }
      }
    }
    return "";
  };

  const imported: ProductRecord[] = [];
  let seq = startId;

  for (const row of rawRows) {
    const marka = pick(row, ["marka", "brand", "üretici"]);
    const urunAdi = pick(row, ["ürün adı", "urun adi", "ürün", "urun", "ad", "isim", "product", "açıklama"]);
    const barkodRaw = pick(row, ["barkod", "barcode", "ean", "kod"]);

    if (!marka && !urunAdi && !barkodRaw) continue;

    const olcu = pick(row, ["ölçü", "olcu", "ebat", "boyut", "miktar", "birim"]);
    const stokRaw = pick(row, ["stok", "adet", "qty", "quantity"]);
    const kategori = pick(row, ["kategori", "category"]);
    const urunGrubu = pick(row, ["ürün grubu", "urun grubu", "grup", "group"]);
    const alisRaw = pick(row, ["alış", "alis", "maliyet", "buy"]);
    const satisRaw = pick(row, ["satış", "satis", "fiyat", "price", "sell"]);

    const hasBarcode = Boolean(barkodRaw);
    const barkod = hasBarcode ? barkodRaw : generateEAN13(barcodePrefix || "290", seq + 300);

    imported.push({
      id: seq,
      barkod,
      barkodTipi: hasBarcode ? "okunan" : "sistem",
      marka: marka || "Markasız",
      urunAdi: urunAdi || "",
      olcu,
      stok: Math.max(0, parseInt(stokRaw, 10) || 0),
      kategori,
      urunGrubu,
      alisFiyati: parsePrice(alisRaw),
      satisFiyati: parsePrice(satisRaw),
      kullanici: userName,
      olusturmaTarihi: nowStr,
    });
    seq += 1;
  }

  return imported;
}

