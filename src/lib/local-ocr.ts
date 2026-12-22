import type { ProductRecord } from "@/types/inventory";

export interface LocalOcrResult {
  marka: string;
  urunAdi: string;
  olcu: string;
  barkod: string;
  rawText: string;
}

// Comprehensive Turkish & Global Hardware / Electrical / Plumbing / Paint / Tool Brands
const KNOWN_BRANDS: string[] = [
  "Bosch", "Makita", "DeWalt", "Stanley", "Black+Decker", "Hilti", "Metabo", "Einhell",
  "Ingco", "Total", "Rico", "Ceta Form", "İzeltaş", "Knipex", "Wera", "Gedore", "Beta",
  "Karcher", "Stihl", "Husqvarna", "Hyundai", "Oleo-Mac", "Karona", "Karona Italy",
  "Kale", "Kale Kilit", "Yuma", "DAF", "Hok", "İto", "Yale", "Mul-T-Lock",
  "Viko", "Schneider", "Siemens", "Legrand", "ABB", "Chint", "Makel", "Günsan", "Mutlusan",
  "Cata", "Noas", "Ack", "Osram", "Philips", "Ledvance", "Horoz", "Pelsan", "Jupiter",
  "Hes", "Öznur", "Prysmian", "Nexans", "Ünal", "Borsan",
  "Fırat", "Pilsa", "Kalde", "Hakan", "Dizayn", "Vesbo", "ECA", "Artema", "Vitra",
  "Grohe", "Bien", "Creavit", "Newarc", "Penta", "Baymak", "Demirdöküm", "Vaillant", "Buderus",
  "Polisan", "Marshall", "Filli Boya", "Dyo", "Jotun", "Permolit", "Çbs", "Fawori", "Casati",
  "Selsil", "Soudal", "Pattex", "Henkel", "Sika", "Weber", "Kalekim", "3M", "Tesa", "WD-40",
  "Bison", "Uhu", "Vodabond", "Akfix", "Apel", "Mitreapel", "Würth", "Loctite", "Fischer",
  "Varta", "Duracell", "GP", "Energizer", "Kodak", "Toshiba", "Sony", "Panasonic",
  "Novifan", "Minisan", "Arnell", "Beko", "Arçelik", "Vestel", "Kumtel", "Ufo", "Luxell",
  "Baysal", "Karbosan", "Klingspor", "Norton", "Sia", "Smirdex", "Atlas", "Yıldız",
  "Kupa", "Sarıyıldız", "Çetin", "Norm", "Obel", "Sarı", "Aydın", "Ege", "Anadolu",
];

// Singleton worker state so OCR engine loads once and stays blazing fast
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let workerPromise: Promise<any> | null = null;
let progressListener: ((pct: number, status: string) => void) | null = null;

async function getOcrWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const Tesseract = await import("tesseract.js");
      const worker = await Tesseract.createWorker("tur+eng", 1, {
        logger: (m: { status?: string; progress?: number }) => {
          if (!progressListener) return;
          const pct = typeof m.progress === "number" ? Math.round(m.progress * 100) : 0;
          if (m.status === "loading language traineddata") {
            progressListener(pct, "Türkçe dil paketi hazırlanıyor (ilk seferde 1 kez)...");
          } else if (m.status === "recognizing text") {
            progressListener(pct, "Etiket yazıları okunuyor...");
          } else {
            progressListener(pct, "OCR motoru hazırlanıyor...");
          }
        },
      });
      return worker;
    })().catch((err) => {
      workerPromise = null;
      throw err;
    });
  }
  return workerPromise;
}

/**
 * Preprocesses an image on an offscreen canvas:
 * Crops to the inner 76% frame (ignoring background/hands/faces) + grayscale + contrast boost.
 */
function preprocessForOcr(imageSrc: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      // Crop center 84% region matching the yellow dashed guide frame without clipping top brands
      const sx = Math.round(img.width * 0.08);
      const sy = Math.round(img.height * 0.08);
      const sw = Math.round(img.width * 0.84);
      const sh = Math.round(img.height * 0.84);

      const MAX_W = 1000;
      const MAX_H = 1000;
      let width = sw;
      let height = sh;

      if (width > MAX_W || height > MAX_H) {
        const scale = Math.min(MAX_W / width, MAX_H / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(imageSrc);
        return;
      }

      ctx.filter = "grayscale(100%) contrast(145%) brightness(105%)";
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.88));
    };
    img.onerror = () => resolve(imageSrc);
    img.src = imageSrc;
  });
}

function normalizeTr(s: string): string {
  return s
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c");
}

function toTitleCase(s: string): string {
  return s
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length <= 2 ? w.toUpperCase() : w[0].toLocaleUpperCase("tr-TR") + w.slice(1).toLocaleLowerCase("tr-TR")))
    .join(" ");
}

/**
 * Parses raw OCR text from a hardware/electrical product label into structured fields:
 * marka, urunAdi, olcu, barkod.
 */
export function parseHardwareLabel(
  rawText: string,
  existingRecords: ProductRecord[] = []
): LocalOcrResult {
  const cleanedLines = rawText
    .split(/\r?\n/)
    .map((line) => line.replace(/[|_=~`^*<>]+/g, " ").replace(/\s+/g, " ").trim())
    .filter((line) => line.length >= 2);

  const fullText = cleanedLines.join(" ");

  // 1. Extract Barcode (8 to 14 consecutive digits; prefer 13-digit EAN-13)
  let barkod = "";
  const digitMatches = fullText.replace(/(\d)\s+(?=\d)/g, "$1").match(/\b\d{8,14}\b/g);
  if (digitMatches && digitMatches.length > 0) {
    const ean13 = digitMatches.find((d) => d.length === 13);
    barkod = ean13 || digitMatches[0];
  }

  // 2. Extract Measurements / Specs (Ölçü / Ebat / Miktar / Güç)
  const specPatterns: RegExp[] = [
    /\b\d+(?:[.,]\d+)?\s*[xX×*]\s*\d+(?:[.,]\d+)?(?:\s*[xX×*]\s*\d+(?:[.,]\d+)?)?\s*(?:mm|cm|m|mt|inç|inch)?\b/gi,
    /\b\d+(?:[.,]\d+)?\s*(?:mm|cm|mt|lt|l|ml|kg|gr|g|watt|w|kw|volt|v|ah|mah|amp|a|bar|rpm|lümen|lm|k|adet|ad)\b/gi,
    /\b(?:1\/2|3\/4|3\/8|1\/4|5\/8|1\/8)\s*(?:"|''|inç|parmak)?\b/gi,
    /\bM\d{1,2}(?:x\d{1,3})?\b/g,
    /[Øø]\s*\d+(?:[.,]\d+)?\s*(?:mm|cm)?/gi,
  ];

  const foundSpecs: string[] = [];
  for (const regex of specPatterns) {
    const matches = fullText.match(regex);
    if (matches) {
      for (const m of matches) {
        const cleanSpec = m.replace(/\s+/g, " ").trim();
        if (
          cleanSpec.length >= 2 &&
          !foundSpecs.some((s) => s.toLowerCase() === cleanSpec.toLowerCase())
        ) {
          foundSpecs.push(cleanSpec);
        }
      }
    }
  }
  const olcu = foundSpecs.slice(0, 3).join(" · ");

  // 3. Extract Brand (Marka)
  // Priority A: Previously saved brands in the company's own DB
  const tenantBrands = Array.from(
    new Set(
      existingRecords
        .map((r) => r.marka?.trim())
        .filter((m): m is string => Boolean(m && m !== "Markasız" && m.length >= 2))
    )
  );
  const allBrands = [...tenantBrands, ...KNOWN_BRANDS];
  const normalizedFull = normalizeTr(fullText);

  let marka = "";
  for (const candidate of allBrands) {
    const normCand = normalizeTr(candidate);
    const escaped = normCand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const wordRegex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
    if (wordRegex.test(normalizedFull)) {
      marka = candidate;
      break;
    }
  }

  // Filter out pure barcode/number lines and noisy OCR garbage fragments
  const isCleanWord = (w: string) => /^[a-zA-ZçğıöşüÇĞİÖŞÜ0-9+\-/.]{2,}$/.test(w);
  const textLines = cleanedLines.filter((line) => {
    const digitsOnly = line.replace(/\D/g, "");
    if (digitsOnly.length >= 7 && digitsOnly.length / line.length > 0.7) return false;
    const alphaChars = (line.match(/[a-zA-ZçğıöşüÇĞİÖŞÜ]/g) || []).length;
    if (alphaChars < 3) return false;
    // Reject lines where more than half of tokens are 1-char noise like "kel y" or "a b c"
    const tokens = line.split(/\s+/).filter(Boolean);
    const shortTokens = tokens.filter((t) => t.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ0-9]/g, "").length <= 1);
    if (tokens.length >= 2 && shortTokens.length / tokens.length >= 0.5) return false;
    return /[a-zA-ZçğıöşüÇĞİÖŞÜ]{3,}/.test(line);
  });

  // Priority B: Heuristic — only accept a clean, solid brand-like word (min 3 letters, no 1-char stray fragments)
  let brandLineIndex = -1;
  if (!marka && textLines.length > 0) {
    const firstLine = textLines[0];
    const words = firstLine.split(/\s+/).filter(isCleanWord);
    const alphaWords = words.filter((w) => /[a-zA-ZçğıöşüÇĞİÖŞÜ]{3,}/.test(w));
    if (
      alphaWords.length >= 1 &&
      words.length <= 2 &&
      alphaWords.length === words.length &&
      firstLine.length >= 3 &&
      firstLine.length <= 22
    ) {
      marka = toTitleCase(words.join(" "));
      brandLineIndex = 0;
    }
  }

  // 4. Build Product Name (Ürün Adı) from remaining meaningful lines
  const productParts: string[] = [];
  for (let i = 0; i < textLines.length; i++) {
    if (i === brandLineIndex) continue;
    let line = textLines[i];
    if (marka) {
      const escapedBrand = marka.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      line = line.replace(new RegExp(`\\b${escapedBrand}\\b`, "gi"), "").trim();
    }
    if (barkod) {
      line = line.replace(barkod, "").trim();
    }
    line = line.replace(/^[-–—:.,/]+|[-–—:.,/]+$/g, "").trim();
    if (line.length >= 2) {
      productParts.push(line);
    }
    if (productParts.join(" ").length >= 75) break;
  }

  const urunAdi = productParts.join(" ").slice(0, 90).trim();

  return {
    marka,
    urunAdi,
    olcu,
    barkod,
    rawText: rawText.trim(),
  };
}

/**
 * Runs 100% free, unlimited, client-side OCR in a Web Worker (zero API calls, zero quotas).
 */
export async function scanLabelLocally(
  imageSrc: string,
  existingRecords: ProductRecord[] = [],
  onProgress?: (pct: number, status: string) => void
): Promise<LocalOcrResult> {
  progressListener = onProgress || null;
  try {
    onProgress?.(5, "Görüntü netleştiriliyor...");
    const prepared = await preprocessForOcr(imageSrc);
    const worker = await getOcrWorker();
    const { data } = await worker.recognize(prepared, {}, { blocks: true });

    // Tesseract.js v7 nests lines & words under data.blocks[].paragraphs[].lines[].words[]
    type TessWord = { text?: string; confidence?: number };
    type TessLine = { text?: string; confidence?: number; words?: TessWord[] };
    type TessParagraph = { lines?: TessLine[] };
    type TessBlock = { paragraphs?: TessParagraph[] };

    const extractedLines: TessLine[] = [];
    if (Array.isArray(data?.blocks)) {
      for (const block of data.blocks as TessBlock[]) {
        for (const para of block.paragraphs || []) {
          for (const line of para.lines || []) {
            extractedLines.push(line);
          }
        }
      }
    } else if (Array.isArray(data?.lines)) {
      extractedLines.push(...(data.lines as TessLine[]));
    }

    let rawText = "";
    if (extractedLines.length > 0) {
      const keptLines: string[] = [];
      for (const line of extractedLines) {
        if (Array.isArray(line.words) && line.words.length > 0) {
          const goodWords = line.words
            .filter((w) => {
              const txt = (w.text || "").trim();
              const conf = typeof w.confidence === "number" ? w.confidence : 0;
              const isNumOrSpec = /\d/.test(txt);
              return txt.length >= 2 && conf >= (isNumOrSpec ? 38 : 45);
            })
            .map((w) => (w.text || "").trim());
          if (goodWords.length > 0) {
            keptLines.push(goodWords.join(" "));
          }
        } else if ((line.confidence ?? 0) >= 45 && line.text?.trim()) {
          keptLines.push(line.text.trim());
        }
      }
      rawText = keptLines.join("\n");
    }

    // Fallback to full text if structured blocks were empty and overall confidence is usable
    if (!rawText.trim()) {
      const confidence = typeof data?.confidence === "number" ? data.confidence : 0;
      rawText = confidence >= 25 ? data?.text || "" : "";
    }

    onProgress?.(100, "Tamamlandı!");
    if (!rawText.trim()) {
      return { marka: "", urunAdi: "", olcu: "", barkod: "", rawText: "" };
    }
    return parseHardwareLabel(rawText, existingRecords);
  } finally {
    progressListener = null;
  }
}

/**
 * Reads a barcode from an image 100% locally (native BarcodeDetector first, then Tesseract fallback).
 */
export async function scanBarcodeLocally(
  imageSrc: string,
  onProgress?: (pct: number, status: string) => void
): Promise<string> {
  // 1. Try instant native BarcodeDetector API if supported by browser
  if (typeof window !== "undefined" && "BarcodeDetector" in window) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new window.Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = imageSrc;
      });
      type DetectorCtor = new (opts: { formats: string[] }) => {
        detect: (source: HTMLImageElement) => Promise<Array<{ rawValue?: string }>>;
      };
      const BarcodeDetectorApi = (window as unknown as { BarcodeDetector: DetectorCtor })
        .BarcodeDetector;
      const detector = new BarcodeDetectorApi({
        formats: ["ean_13", "ean_8", "code_128", "code_39", "upc_a", "upc_e", "qr_code"],
      });
      const codes = await detector.detect(img);
      const raw = codes[0]?.rawValue?.trim();
      if (raw) return raw;
    } catch {
      // Fall through to Tesseract digit extraction
    }
  }

  // 2. Fallback: Local Tesseract OCR digit extraction
  const res = await scanLabelLocally(imageSrc, [], onProgress);
  return res.barkod;
}
