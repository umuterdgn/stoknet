"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  MapPin,
  Box,
  Layers,
  Search,
  Plus,
  Minus,
  Trash2,
  AlertTriangle,
  History,
  Pencil,
  Calendar,
  LayoutGrid,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
  X,
  Move,
  RotateCw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Maximize2,
  ScanBarcode,
  Copy,
} from "lucide-react";
import {
  formatLocationLabel,
  type ProductRecord,
  type StockMovement,
  type StorageZone,
  type StorageZoneType,
} from "@/types/inventory";
import { BarcodeScannerModal } from "@/components/BarcodeScannerModal";

export const ZONE_TYPE_LABELS: Record<StorageZoneType, string> = {
  reyon: "Reyon",
  raf: "Raf Bloğu",
  palet: "Palet Alanı",
  depo: "Depo Odası",
  vitrin: "Vitrin",
  cekmece: "Çekmece",
  soguk_hava: "Soğuk Hava",
  ozel: "Özel Alan",
};

const ZONE_COLORS = [
  "#1e4b75",
  "#0f766e",
  "#b45309",
  "#6d28d9",
  "#be123c",
  "#15803d",
  "#0369a1",
  "#334155",
];

const SIZE_PRESETS = [
  { id: "slim", label: "İnce Reyon", w: 2, h: 4 },
  { id: "sm", label: "Küçük", w: 3, h: 2 },
  { id: "md", label: "Orta", w: 4, h: 2 },
  { id: "lg", label: "Geniş", w: 6, h: 2 },
  { id: "xl", label: "Büyük", w: 6, h: 3 },
] as const;

const BASE_GRID_COLS = 12;
const BASE_GRID_ROWS = 8;

const FLOOR_PRESETS: Record<string, { label: string; zones: StorageZone[] }> = {
  perakende: {
    label: "Perakende / Hırdavat",
    zones: [
      { id: "p-a1", kod: "A-01", ad: "Elektrik & Aydınlatma Reyonu", tip: "reyon", x: 0, y: 0, w: 4, h: 2, rafSayisi: 4, bolmeSayisi: 4, renk: "#1e4b75" },
      { id: "p-b1", kod: "B-01", ad: "Hırdavat & El Aletleri Rafı", tip: "raf", x: 4, y: 0, w: 4, h: 2, rafSayisi: 5, bolmeSayisi: 4, renk: "#0f766e" },
      { id: "p-c1", kod: "C-01", ad: "Bağlantı & Kilit Çekmeceleri", tip: "cekmece", x: 8, y: 0, w: 4, h: 2, rafSayisi: 3, bolmeSayisi: 6, renk: "#b45309" },
      { id: "p-v1", kod: "V-01", ad: "Ön Vitrin & Kampanya", tip: "vitrin", x: 0, y: 3, w: 4, h: 2, rafSayisi: 3, bolmeSayisi: 3, renk: "#be123c" },
      { id: "p-p1", kod: "P-01", ad: "Boya & Kimyasal Palet Alanı", tip: "palet", x: 4, y: 3, w: 4, h: 3, rafSayisi: 2, bolmeSayisi: 4, renk: "#6d28d9" },
      { id: "p-d1", kod: "D-01", ad: "Arka Yedek Depo", tip: "depo", x: 8, y: 3, w: 4, h: 3, rafSayisi: 4, bolmeSayisi: 4, renk: "#334155" },
    ],
  },
  toptan: {
    label: "Toptan Satış Deposu",
    zones: [
      { id: "t-p1", kod: "P-01", ad: "Ağır Palet Koridoru A", tip: "palet", x: 0, y: 0, w: 6, h: 2, rafSayisi: 3, bolmeSayisi: 6, renk: "#1e4b75" },
      { id: "t-p2", kod: "P-02", ad: "Ağır Palet Koridoru B", tip: "palet", x: 6, y: 0, w: 6, h: 2, rafSayisi: 3, bolmeSayisi: 6, renk: "#0369a1" },
      { id: "t-r1", kod: "R-01", ad: "Yüksek Koli Rafı 1", tip: "raf", x: 0, y: 3, w: 4, h: 3, rafSayisi: 5, bolmeSayisi: 5, renk: "#0f766e" },
      { id: "t-r2", kod: "R-02", ad: "Yüksek Koli Rafı 2", tip: "raf", x: 4, y: 3, w: 4, h: 3, rafSayisi: 5, bolmeSayisi: 5, renk: "#15803d" },
      { id: "t-s1", kod: "S-01", ad: "Sevkiyat & Hazırlık Alanı", tip: "ozel", x: 8, y: 3, w: 4, h: 3, rafSayisi: 2, bolmeSayisi: 4, renk: "#b45309" },
    ],
  },
  eticaret: {
    label: "E-Ticaret Raf Deposu",
    zones: [
      { id: "e-a1", kod: "A-01", ad: "Hızlı Dönen SKU (A Grubu)", tip: "raf", x: 0, y: 0, w: 6, h: 2, rafSayisi: 5, bolmeSayisi: 8, renk: "#15803d" },
      { id: "e-b1", kod: "B-01", ad: "Orta Hızlı SKU (B Grubu)", tip: "raf", x: 6, y: 0, w: 6, h: 2, rafSayisi: 5, bolmeSayisi: 8, renk: "#1e4b75" },
      { id: "e-c1", kod: "C-01", ad: "Küçük Parça Gözleri", tip: "cekmece", x: 0, y: 3, w: 6, h: 2, rafSayisi: 4, bolmeSayisi: 8, renk: "#6d28d9" },
      { id: "e-k1", kod: "K-01", ad: "Paketleme & Kargo Alanı", tip: "ozel", x: 6, y: 3, w: 6, h: 2, rafSayisi: 2, bolmeSayisi: 4, renk: "#b45309" },
    ],
  },
};

function findFreeSpot(zones: StorageZone[], w: number, h: number): { x: number; y: number } {
  const overlaps = (x: number, y: number) =>
    zones.some(
      (z) => x < z.x + z.w && x + w > z.x && y < z.y + z.h && y + h > z.y
    );

  const curMaxX = Math.max(BASE_GRID_COLS, ...zones.map((z) => z.x + z.w));
  const curMaxY = Math.max(BASE_GRID_ROWS, ...zones.map((z) => z.y + z.h));

  // Once mevcut alan icinde bos yer ara
  for (let y = 0; y <= curMaxY - h; y++) {
    for (let x = 0; x <= curMaxX - w; x++) {
      if (!overlaps(x, y)) return { x, y };
    }
  }
  // Dengeli genisleme: yatay genislik dikeyden fazla buyumemisse saga genisle, yoksa asagi genisle
  if (curMaxX <= Math.round(curMaxY * 1.6)) {
    return { x: curMaxX, y: 0 };
  }
  return { x: 0, y: curMaxY };
}

function suggestNextCode(zones: StorageZone[], tip: StorageZoneType): string {
  const letterMap: Record<StorageZoneType, string> = {
    reyon: "A",
    raf: "R",
    palet: "P",
    depo: "D",
    vitrin: "V",
    cekmece: "C",
    soguk_hava: "S",
    ozel: "O",
  };
  const prefix = letterMap[tip] || "A";
  let num = 1;
  while (zones.some((z) => z.kod.toUpperCase() === `${prefix}-${String(num).padStart(2, "0")}`)) {
    num += 1;
  }
  return `${prefix}-${String(num).padStart(2, "0")}`;
}

interface DragState {
  zoneId: string;
  mode: "move" | "resize";
  startClientX: number;
  startClientY: number;
  origX: number;
  origY: number;
  origW: number;
  origH: number;
  curX: number;
  curY: number;
  curW: number;
  curH: number;
}

interface WarehouseMapTabProps {
  zones: StorageZone[];
  records: ProductRecord[];
  movements: StockMovement[];
  isAdmin: boolean;
  isDemoMode?: boolean;
  highlightProductId?: number | null;
  onClearHighlight?: () => void;
  onDemoBlocked?: (reason: string) => void;
  onAddZone: (zone: StorageZone) => void;
  onUpdateZone: (zone: StorageZone) => void;
  onDeleteZone: (zoneId: string) => void;
  onApplyPreset: (zones: StorageZone[], presetName: string) => void;
  onQuickAdjustStock: (record: ProductRecord, delta: number, note?: string) => void;
  onEditRecord: (record: ProductRecord) => void;
}

export function WarehouseMapTab({
  zones,
  records,
  movements,
  isAdmin,
  isDemoMode = false,
  highlightProductId = null,
  onClearHighlight,
  onDemoBlocked,
  onAddZone,
  onUpdateZone,
  onDeleteZone,
  onApplyPreset,
  onQuickAdjustStock,
  onEditRecord,
}: WarehouseMapTabProps) {
  const [subView, setSubView] = useState<"map" | "critical" | "movements">("map");
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [searchQuery, setSearchQuery] = useState("");
  const [manualZoneId, setManualZoneId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  // Drag & resize state for touch/mouse editing
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  // Dynamic expandable columns & rows so large warehouses expand proportionally horizontally & vertically
  const gridCols = useMemo(() => {
    const maxRight = zones.reduce((acc, z) => Math.max(acc, z.x + z.w), 0);
    return Math.max(BASE_GRID_COLS, maxRight + (editMode ? 2 : 0));
  }, [zones, editMode]);

  const gridRows = useMemo(() => {
    const maxBottom = zones.reduce((acc, z) => Math.max(acc, z.y + z.h), 0);
    return Math.max(BASE_GRID_ROWS, maxBottom + (editMode ? 2 : 1));
  }, [zones, editMode]);

  // Simplified Add Zone form (no X/Y/W/H coordinates!)
  const [newAd, setNewAd] = useState("");
  const [newTip, setNewTip] = useState<StorageZoneType>("reyon");
  const [newSizeId, setNewSizeId] = useState<"slim" | "sm" | "md" | "lg" | "xl">("md");
  const [newRaf, setNewRaf] = useState(4);
  const [newBolme, setNewBolme] = useState(4);
  const [newRenk, setNewRenk] = useState(ZONE_COLORS[0]);

  const highlightedProduct = useMemo(
    () => (highlightProductId ? records.find((r) => r.id === highlightProductId) || null : null),
    [highlightProductId, records]
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase("tr-TR");
    if (!q) return [];
    return records
      .filter((r) => {
        const loc = formatLocationLabel(r.konum);
        const hay = `${r.id} ${r.barkod} ${r.marka} ${r.urunAdi} ${r.olcu} ${r.kategori} ${loc}`.toLocaleLowerCase(
          "tr-TR"
        );
        return hay.includes(q);
      })
      .slice(0, 8);
  }, [records, searchQuery]);

  const criticalRecords = useMemo(
    () =>
      records.filter(
        (r) => r.stok === 0 || (r.minStok !== undefined && r.minStok > 0 && r.stok <= r.minStok)
      ),
    [records]
  );

  const recordsByZone = useMemo(() => {
    const map = new Map<string, ProductRecord[]>();
    for (const r of records) {
      const zId = r.konum?.zoneId;
      if (!zId) continue;
      const arr = map.get(zId) || [];
      arr.push(r);
      map.set(zId, arr);
    }
    return map;
  }, [records]);

  const unlocatedCount = useMemo(
    () => records.filter((r) => !r.konum?.zoneId).length,
    [records]
  );

  const selectedZoneId =
    manualZoneId ||
    highlightedProduct?.konum?.zoneId ||
    searchMatches[0]?.konum?.zoneId ||
    zones[0]?.id ||
    null;

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) || null,
    [zones, selectedZoneId]
  );

  const selectedZoneRecords = useMemo(
    () => (selectedZone ? recordsByZone.get(selectedZone.id) || [] : []),
    [selectedZone, recordsByZone]
  );

  const effectiveViewMode = editMode ? "2d" : viewMode;

  const startDrag = (
    e: React.PointerEvent,
    zone: StorageZone,
    mode: "move" | "resize"
  ) => {
    if (!editMode || !isAdmin) return;
    if (isDemoMode && onDemoBlocked) {
      onDemoBlocked("Depo haritasını sürükleyip düzenlemek için ücretsiz hesabınızı oluşturun.");
      return;
    }
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setManualZoneId(zone.id);
    setDragState({
      zoneId: zone.id,
      mode,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: zone.x,
      origY: zone.y,
      origW: zone.w,
      origH: zone.h,
      curX: zone.x,
      curY: zone.y,
      curW: zone.w,
      curH: zone.h,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState || !gridRef.current) return;
    const rect = gridRef.current.getBoundingClientRect();
    const cellW = rect.width / gridCols;
    const cellH = rect.height / gridRows;
    const dx = Math.round((e.clientX - dragState.startClientX) / cellW);
    const dy = Math.round((e.clientY - dragState.startClientY) / cellH);

    if (dragState.mode === "move") {
      const nextX = Math.max(0, Math.min(gridCols - dragState.origW, dragState.origX + dx));
      const nextY = Math.max(0, Math.min(gridRows - dragState.origH, dragState.origY + dy));
      if (nextX !== dragState.curX || nextY !== dragState.curY) {
        setDragState((prev) => (prev ? { ...prev, curX: nextX, curY: nextY } : null));
      }
    } else {
      const nextW = Math.max(1, Math.min(8, Math.min(gridCols - dragState.origX, dragState.origW + dx)));
      const nextH = Math.max(1, Math.min(6, Math.min(gridRows - dragState.origY, dragState.origH + dy)));
      if (nextW !== dragState.curW || nextH !== dragState.curH) {
        setDragState((prev) => (prev ? { ...prev, curW: nextW, curH: nextH } : null));
      }
    }
  };

  const handlePointerUp = () => {
    if (!dragState) return;
    const target = zones.find((z) => z.id === dragState.zoneId);
    if (
      target &&
      (target.x !== dragState.curX ||
        target.y !== dragState.curY ||
        target.w !== dragState.curW ||
        target.h !== dragState.curH)
    ) {
      onUpdateZone({
        ...target,
        x: dragState.curX,
        y: dragState.curY,
        w: dragState.curW,
        h: dragState.curH,
      });
    }
    setDragState(null);
  };

  const updateSelectedZone = (patch: Partial<StorageZone>) => {
    if (!selectedZone) return;
    if (isDemoMode && onDemoBlocked) {
      onDemoBlocked("Depo alanlarını düzenlemek için ücretsiz hesabınızı oluşturun.");
      return;
    }
    const nextW = Math.max(1, Math.min(8, patch.w ?? selectedZone.w));
    const nextH = Math.max(1, Math.min(6, patch.h ?? selectedZone.h));
    const nextX = Math.max(0, patch.x ?? selectedZone.x);
    const nextY = Math.max(0, patch.y ?? selectedZone.y);
    onUpdateZone({ ...selectedZone, ...patch, x: nextX, y: nextY, w: nextW, h: nextH });
  };

  const handleDuplicateSelectedZone = () => {
    if (!selectedZone) return;
    if (isDemoMode && onDemoBlocked) {
      onDemoBlocked("Reyon / alan çoğaltmak için ücretsiz hesabınızı oluşturun.");
      return;
    }
    const spot = findFreeSpot(zones, selectedZone.w, selectedZone.h);
    const nextKod = suggestNextCode(zones, selectedZone.tip);
    const clone: StorageZone = {
      ...selectedZone,
      id: `zone_${Date.now()}`,
      kod: nextKod,
      ad: `${selectedZone.ad} (${nextKod})`,
      x: spot.x,
      y: spot.y,
    };
    onAddZone(clone);
    setManualZoneId(clone.id);
  };

  const handleAddZoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemoMode && onDemoBlocked) {
      onDemoBlocked("Depo / reyon haritasına yeni alan eklemek için ücretsiz hesabınızı oluşturun.");
      return;
    }
    if (!newAd.trim()) return;
    const preset = SIZE_PRESETS.find((s) => s.id === newSizeId) || SIZE_PRESETS[1];
    const spot = findFreeSpot(zones, preset.w, preset.h);
    const autoKod = suggestNextCode(zones, newTip);
    const zone: StorageZone = {
      id: `zone_${Date.now()}`,
      kod: autoKod,
      ad: newAd.trim(),
      tip: newTip,
      x: spot.x,
      y: spot.y,
      w: preset.w,
      h: preset.h,
      rafSayisi: Math.max(1, Math.min(6, newRaf)),
      bolmeSayisi: Math.max(1, Math.min(8, newBolme)),
      renk: newRenk,
    };
    onAddZone(zone);
    setManualZoneId(zone.id);
    setNewAd("");
  };

  return (
    <div className="flex flex-col gap-3 pb-24">
      <BarcodeScannerModal
        open={scannerOpen}
        title="Barkod Okut & Haritada Bul"
        onDetected={(code) => {
          setSearchQuery(code);
          const matched = records.find((r) => r.barkod === code);
          if (matched?.konum?.zoneId) {
            setManualZoneId(matched.konum.zoneId);
          }
        }}
        onClose={() => setScannerOpen(false)}
      />

      {/* Top Sub-navigation: Harita | Kritik Stok | Hareketler */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-2 grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setSubView("map")}
          className={`h-10 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            subView === "map"
              ? "bg-[#1e4b75] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <MapPin className="w-4 h-4" />
          2D/3D Harita
        </button>

        <button
          type="button"
          onClick={() => setSubView("critical")}
          className={`h-10 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            subView === "critical"
              ? "bg-red-600 text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          Kritik ({criticalRecords.length})
        </button>

        <button
          type="button"
          onClick={() => setSubView("movements")}
          className={`h-10 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            subView === "movements"
              ? "bg-[#1e4b75] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <History className="w-4 h-4" />
          Hareket ({movements.length})
        </button>
      </div>

      {/* =====================================================================
          SUBVIEW 1: INTERACTIVE 2D / 3D SPATIAL WAREHOUSE & STORE MAP
          ===================================================================== */}
      {subView === "map" && (
        <>
          {/* Pinpoint Product Search Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-3 flex flex-col gap-2.5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Barkod, marka, ürün, reyon bul..."
                  className="w-full h-10 pl-9 pr-7 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Temizle"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                title="Barkod Okut & Haritada Bul"
                aria-label="Barkod Okut & Haritada Bul"
                className="h-10 px-2.5 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs font-bold inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer active:scale-95 transition-all"
              >
                <ScanBarcode className="w-4 h-4" />
              </button>

              {/* 2D / 3D View Switcher */}
              <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode("2d")}
                  className={`px-2.5 h-9 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-all ${
                    effectiveViewMode === "2d"
                      ? "bg-[#1e4b75] text-white shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  2D
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditMode(false);
                    setViewMode("3d");
                  }}
                  className={`px-2.5 h-9 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-all ${
                    effectiveViewMode === "3d"
                      ? "bg-[#1e4b75] text-white shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  3D
                </button>
              </div>
            </div>

            {highlightedProduct && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-amber-950 truncate">
                    📍 {highlightedProduct.marka} {highlightedProduct.urunAdi}
                  </div>
                  <div className="text-amber-800 font-semibold">
                    {highlightedProduct.konum
                      ? `${formatLocationLabel(highlightedProduct.konum)} · Stok: ${highlightedProduct.stok}`
                      : "Bu ürüne henüz konum atanmamış"}
                  </div>
                </div>
                {onClearHighlight && (
                  <button
                    type="button"
                    onClick={onClearHighlight}
                    className="p-1 rounded-lg hover:bg-amber-200/60 text-amber-900 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {searchMatches.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1 border-t border-slate-100">
                {searchMatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.konum?.zoneId) setManualZoneId(item.konum.zoneId);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl bg-slate-50 hover:bg-[#eef5fc] border border-slate-200/80 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {item.marka} {item.urunAdi}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Stok: <strong>{item.stok}</strong> · Giriş:{" "}
                        {(item.sonStokGirisTarihi || item.olusturmaTarihi).slice(0, 10)}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                        item.konum ? "bg-[#1e4b75] text-white" : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {item.konum ? formatLocationLabel(item.konum) : "Konumsuz"}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Interactive 2D / 3D Isometric Spatial Canvas */}
          <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-3.5 flex flex-col gap-3 overflow-hidden">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[#1e4b75] flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  {editMode
                    ? "Sürükle-Bırak Plan Düzenleyici"
                    : effectiveViewMode === "3d"
                      ? "3D İzometrik Depo & Reyon Planı"
                      : "2D Kuşbakışı Alan Planı"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {editMode
                    ? "Alanları parmağınızla sürükleyip taşıyın, sağ alt köşeden büyütün"
                    : `${zones.length} alan · ${records.length - unlocatedCount} konumlu ürün${
                        unlocatedCount > 0 ? ` · ${unlocatedCount} konumsuz` : ""
                      }`}
                </p>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setEditMode((v) => !v)}
                  className={`h-8 px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                    editMode
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  {editMode ? "Bitir ✓" : "Planı Düzenle"}
                </button>
              )}
            </div>

            {/* 2D / 3D Floor Viewport (Proportional Horizontal + Vertical Expansion) */}
            <div
              className={`relative w-full rounded-2xl border border-slate-200 bg-slate-100/80 dark:bg-slate-900/90 overflow-x-auto transition-all duration-300 ${
                effectiveViewMode === "3d" ? "py-10 px-3" : "p-2.5"
              }`}
              style={{
                backgroundImage: editMode
                  ? "linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)"
                  : "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.3) 1px, transparent 0)",
                backgroundSize: editMode
                  ? `calc(100% / ${gridCols}) calc(100% / ${gridRows})`
                  : "16px 16px",
              }}
            >
              <div
                ref={gridRef}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative mx-auto transition-transform duration-500 ease-out select-none"
                style={{
                  width: gridCols > BASE_GRID_COLS ? `${Math.round((gridCols / BASE_GRID_COLS) * 100)}%` : "100%",
                  minWidth: `${gridCols * 34}px`,
                  maxWidth: gridCols > BASE_GRID_COLS ? `${gridCols * 44}px` : "480px",
                  aspectRatio: `${gridCols} / ${gridRows}`,
                  touchAction: editMode ? "none" : "auto",
                  transform:
                    effectiveViewMode === "3d"
                      ? "perspective(950px) rotateX(48deg) rotateZ(-26deg) scale(0.84)"
                      : "none",
                  transformStyle: "preserve-3d",
                }}
              >
                {zones.map((zone) => {
                  const isDraggingThis = dragState?.zoneId === zone.id;
                  const gx = isDraggingThis ? dragState.curX : zone.x;
                  const gy = isDraggingThis ? dragState.curY : zone.y;
                  const gw = isDraggingThis ? dragState.curW : zone.w;
                  const gh = isDraggingThis ? dragState.curH : zone.h;

                  const zoneItems = recordsByZone.get(zone.id) || [];
                  const totalUnits = zoneItems.reduce((acc, r) => acc + r.stok, 0);
                  const hasCritical = zoneItems.some(
                    (r) =>
                      r.stok === 0 ||
                      (r.minStok !== undefined && r.minStok > 0 && r.stok <= r.minStok)
                  );
                  const isSelected = selectedZone?.id === zone.id;
                  const isPinpointed =
                    highlightedProduct?.konum?.zoneId === zone.id ||
                    searchMatches.some((m) => m.konum?.zoneId === zone.id);

                  const depthPx = effectiveViewMode === "3d" ? 8 + zone.rafSayisi * 4 : 0;

                  return (
                    <div
                      key={zone.id}
                      onClick={() => setManualZoneId(zone.id)}
                      onPointerDown={(e) => {
                        if (editMode) startDrag(e, zone, "move");
                      }}
                      style={{
                        position: "absolute",
                        left: `${(gx / gridCols) * 100}%`,
                        top: `${(gy / gridRows) * 100}%`,
                        width: `${(gw / gridCols) * 100}%`,
                        height: `${(gh / gridRows) * 100}%`,
                        padding: "3px",
                        zIndex: isDraggingThis ? 30 : isSelected ? 20 : 10,
                      }}
                      className={`text-left group ${
                        editMode ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
                      }`}
                    >
                      <div
                        style={{
                          backgroundColor: zone.renk,
                          boxShadow:
                            effectiveViewMode === "3d"
                              ? `${depthPx * 0.55}px ${depthPx * 0.75}px 0px rgba(15, 23, 42, 0.35)`
                              : undefined,
                          transform:
                            effectiveViewMode === "3d" && isSelected
                              ? "translateZ(14px) translate(-2px, -2px)"
                              : undefined,
                        }}
                        className={`relative w-full h-full rounded-xl p-1.5 sm:p-2 text-white flex flex-col justify-between transition-all ${
                          isSelected
                            ? "ring-3 ring-amber-400 shadow-lg"
                            : "opacity-92 hover:opacity-100"
                        } ${isDraggingThis ? "scale-[1.03] opacity-95" : ""}`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className="font-mono font-extrabold text-[10px] sm:text-xs bg-black/25 px-1.5 py-0.5 rounded inline-flex items-center gap-1">
                            {editMode && <Move className="w-2.5 h-2.5 opacity-80" />}
                            {zone.kod}
                          </span>
                          <div className="flex items-center gap-1">
                            {hasCritical && (
                              <span
                                title="Kritik stok var"
                                className="w-2.5 h-2.5 rounded-full bg-red-400 ring-2 ring-white animate-pulse"
                              />
                            )}
                            {isPinpointed && (
                              <span className="px-1 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black animate-bounce">
                                📍
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="min-w-0">
                          <div className="text-[9px] sm:text-[11px] font-bold leading-tight truncate">
                            {zone.ad}
                          </div>
                          <div className="text-[8px] sm:text-[10px] text-white/80 font-medium truncate">
                            {zone.rafSayisi} Raf · {zoneItems.length} Çeşit ({totalUnits})
                          </div>
                        </div>

                        {/* Corner Resize Handle in Edit Mode */}
                        {editMode && isSelected && (
                          <div
                            onPointerDown={(e) => startDrag(e, zone, "resize")}
                            title="Köşeden tutup boyutlandır"
                            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-amber-400 text-slate-950 shadow-md flex items-center justify-center cursor-nwse-resize"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile-Friendly Selected Zone Quick Controls + Presets + Zero-Coordinate Add Form */}
            {editMode && isAdmin && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex flex-col gap-3.5">
                {/* Selected Zone Flexible Controls (Inline Rename + Duplicate + Rotate + Fine Size + Arrows) */}
                {selectedZone && (
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#1e4b75]">
                        Seçili Alanı Düzenle ({selectedZone.kod})
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleDuplicateSelectedZone}
                          className="px-2.5 py-1 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-[11px] font-bold text-emerald-800 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" /> Çoğalt
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateSelectedZone({ w: selectedZone.h, h: selectedZone.w })
                          }
                          className="px-2.5 py-1 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCw className="w-3 h-3" /> Döndür
                        </button>
                      </div>
                    </div>

                    {/* Inline Name, Code & Type Edit */}
                    <div className="grid grid-cols-12 gap-1.5">
                      <input
                        type="text"
                        value={selectedZone.kod}
                        onChange={(e) =>
                          updateSelectedZone({ kod: e.target.value.toUpperCase() })
                        }
                        placeholder="Kod"
                        className="col-span-3 h-9 px-2 rounded-lg border border-slate-300 bg-white text-xs font-mono font-bold"
                      />
                      <input
                        type="text"
                        value={selectedZone.ad}
                        onChange={(e) => updateSelectedZone({ ad: e.target.value })}
                        placeholder="Alan adı"
                        className="col-span-5 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs"
                      />
                      <select
                        value={selectedZone.tip}
                        onChange={(e) =>
                          updateSelectedZone({ tip: e.target.value as StorageZoneType })
                        }
                        className="col-span-4 h-9 px-2 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        {Object.entries(ZONE_TYPE_LABELS).map(([k, label]) => (
                          <option key={k} value={k}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Fine En/Boy & Raf/Göz Steppers */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
                      <div className="flex items-center justify-between px-2 h-8 rounded-lg border border-slate-200 bg-slate-50">
                        <span>Genişlik</span>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateSelectedZone({ w: selectedZone.w - 1 })}
                            className="w-5 h-5 rounded bg-white border border-slate-300 font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold w-4 text-center">
                            {selectedZone.w}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateSelectedZone({ w: selectedZone.w + 1 })}
                            className="w-5 h-5 rounded bg-white border border-slate-300 font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between px-2 h-8 rounded-lg border border-slate-200 bg-slate-50">
                        <span>Derinlik</span>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateSelectedZone({ h: selectedZone.h - 1 })}
                            className="w-5 h-5 rounded bg-white border border-slate-300 font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold w-4 text-center">
                            {selectedZone.h}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateSelectedZone({ h: selectedZone.h + 1 })}
                            className="w-5 h-5 rounded bg-white border border-slate-300 font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between px-2 h-8 rounded-lg border border-slate-200 bg-slate-50">
                        <span>Raf Katı</span>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedZone({
                                rafSayisi: Math.max(1, selectedZone.rafSayisi - 1),
                              })
                            }
                            className="w-5 h-5 rounded bg-white border border-slate-300 font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold w-4 text-center">
                            {selectedZone.rafSayisi}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedZone({
                                rafSayisi: Math.min(6, selectedZone.rafSayisi + 1),
                              })
                            }
                            className="w-5 h-5 rounded bg-white border border-slate-300 font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between px-2 h-8 rounded-lg border border-slate-200 bg-slate-50">
                        <span>Bölme</span>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedZone({
                                bolmeSayisi: Math.max(1, selectedZone.bolmeSayisi - 1),
                              })
                            }
                            className="w-5 h-5 rounded bg-white border border-slate-300 font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold w-4 text-center">
                            {selectedZone.bolmeSayisi}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateSelectedZone({
                                bolmeSayisi: Math.min(8, selectedZone.bolmeSayisi + 1),
                              })
                            }
                            className="w-5 h-5 rounded bg-white border border-slate-300 font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Quick Nudge Arrows + Color + Size Presets */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateSelectedZone({ x: selectedZone.x - 1 })}
                          aria-label="Sola taşı"
                          className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSelectedZone({ y: selectedZone.y - 1 })}
                          aria-label="Yukarı taşı"
                          className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSelectedZone({ y: selectedZone.y + 1 })}
                          aria-label="Aşağı taşı"
                          className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSelectedZone({ x: selectedZone.x + 1 })}
                          aria-label="Sağa taşı"
                          className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        {ZONE_COLORS.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateSelectedZone({ renk: c })}
                            style={{ backgroundColor: c }}
                            className={`w-5 h-5 rounded-full cursor-pointer ${
                              selectedZone.renk === c ? "ring-2 ring-offset-1 ring-slate-900" : ""
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {SIZE_PRESETS.map((sp) => {
                        const active = selectedZone.w === sp.w && selectedZone.h === sp.h;
                        return (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => updateSelectedZone({ w: sp.w, h: sp.h })}
                            className={`px-2.5 h-7 rounded-lg text-[11px] font-bold border cursor-pointer ${
                              active
                                ? "bg-[#1e4b75] border-[#1e4b75] text-white"
                                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {sp.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 1-Tap Floor Presets */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-slate-700 uppercase">
                    Hazır Şablonlar
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(FLOOR_PRESETS).map(([key, preset]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          if (isDemoMode && onDemoBlocked) {
                            onDemoBlocked(
                              "Hazır depo şablonlarını uygulamak için ücretsiz hesabınızı oluşturun."
                            );
                            return;
                          }
                          onApplyPreset(
                            preset.zones.map((z) => ({ ...z })),
                            preset.label
                          );
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-[#eef5fc] text-[11px] font-bold text-[#1e4b75] cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Zero-Coordinate Add Zone Form */}
                <form
                  onSubmit={handleAddZoneSubmit}
                  className="pt-2.5 border-t border-slate-200 flex flex-col gap-2.5"
                >
                  <div className="text-xs font-extrabold text-slate-800">
                    + Yeni Reyon / Depolama Alanı Ekle (Otomatik Yerleşir)
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={newAd}
                      onChange={(e) => setNewAd(e.target.value)}
                      placeholder="Alan Adı (ör. Tesisat Reyonu, Palet B)"
                      className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                    />
                    <select
                      value={newTip}
                      onChange={(e) => setNewTip(e.target.value as StorageZoneType)}
                      className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                    >
                      {Object.entries(ZONE_TYPE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          Tip: {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center justify-between px-3 h-9 rounded-xl border border-slate-300 bg-white text-xs">
                      <span className="text-slate-600 font-medium">Raf Katı</span>
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setNewRaf((r) => Math.max(1, r - 1))}
                          className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-mono font-bold w-4 text-center">{newRaf}</span>
                        <button
                          type="button"
                          onClick={() => setNewRaf((r) => Math.min(6, r + 1))}
                          className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-3 h-9 rounded-xl border border-slate-300 bg-white text-xs">
                      <span className="text-slate-600 font-medium">Bölme / Göz</span>
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setNewBolme((b) => Math.max(1, b - 1))}
                          className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-mono font-bold w-4 text-center">{newBolme}</span>
                        <button
                          type="button"
                          onClick={() => setNewBolme((b) => Math.min(8, b + 1))}
                          className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {SIZE_PRESETS.map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => setNewSizeId(sp.id)}
                          className={`px-2.5 h-8 rounded-lg text-[11px] font-bold border cursor-pointer ${
                            newSizeId === sp.id
                              ? "bg-[#1e4b75] border-[#1e4b75] text-white"
                              : "bg-white border-slate-300 text-slate-700"
                          }`}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {ZONE_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setNewRenk(c)}
                          style={{ backgroundColor: c }}
                          className={`w-5 h-5 rounded-full cursor-pointer ${
                            newRenk === c ? "ring-2 ring-offset-1 ring-slate-900" : ""
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-10 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Haritaya Ekle ({suggestNextCode(zones, newTip)})
                  </button>
                </form>
              </div>
            )}
          </section>

          {/* Selected Zone Shelf-by-Shelf Inspector */}
          {selectedZone && (
            <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    style={{ backgroundColor: selectedZone.renk }}
                    className="px-2.5 py-1 rounded-xl text-white font-mono text-xs font-extrabold shrink-0"
                  >
                    {selectedZone.kod}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-slate-900 truncate">{selectedZone.ad}</h3>
                    <div className="text-[11px] text-slate-500">
                      {ZONE_TYPE_LABELS[selectedZone.tip]} · {selectedZone.rafSayisi} Raf ×{" "}
                      {selectedZone.bolmeSayisi} Göz · {selectedZoneRecords.length} Ürün
                    </div>
                  </div>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isDemoMode && onDemoBlocked) {
                        onDemoBlocked("Depo alanlarını silmek için ücretsiz hesabınızı oluşturun.");
                        return;
                      }
                      onDeleteZone(selectedZone.id);
                      setManualZoneId(null);
                    }}
                    title="Alanı Sil"
                    className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Stacked Shelf Levels */}
              <div className="flex flex-col gap-2">
                {Array.from(
                  { length: selectedZone.rafSayisi },
                  (_, i) => selectedZone.rafSayisi - i
                ).map((rafNo) => {
                  const shelfItems = selectedZoneRecords.filter(
                    (r) => (r.konum?.rafNo || 1) === rafNo
                  );
                  const isTargetShelf =
                    highlightedProduct?.konum?.zoneId === selectedZone.id &&
                    highlightedProduct?.konum?.rafNo === rafNo;

                  return (
                    <div
                      key={rafNo}
                      className={`rounded-xl border p-3 flex flex-col gap-2 ${
                        isTargetShelf
                          ? "bg-amber-50 dark:bg-amber-950/50 border-amber-400 dark:border-amber-500/70"
                          : "bg-slate-50 dark:bg-[#172236] border-slate-200 dark:border-slate-700/80"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-[#1e4b75] dark:text-sky-400" />
                          {rafNo}. Raf / Kat
                          {isTargetShelf && (
                            <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px]">
                              Aranan Ürün Burada
                            </span>
                          )}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 font-semibold">
                          {shelfItems.length} ürün
                        </span>
                      </div>

                      {shelfItems.length === 0 ? (
                        <div className="text-xs text-slate-500 dark:text-slate-400 italic pl-1">
                          Bu rafta kayıtlı ürün yok.
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1.5">
                          {shelfItems.map((item) => {
                            const isLow =
                              item.stok === 0 ||
                              (item.minStok !== undefined &&
                                item.minStok > 0 &&
                                item.stok <= item.minStok);
                            return (
                              <div
                                key={item.id}
                                className="bg-white dark:bg-[#0f172a] rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-bold text-xs text-slate-900">
                                      {item.marka} {item.urunAdi}
                                    </span>
                                    {item.konum?.bolmeNo && (
                                      <span className="px-1.5 py-0.5 rounded bg-[#eef5fc] text-[#1e4b75] font-mono text-[10px] font-bold">
                                        Göz {item.konum.bolmeNo}
                                      </span>
                                    )}
                                    {isLow && (
                                      <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold">
                                        Kritik
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                                    <span className="font-mono">{item.barkod}</span>
                                    <span className="inline-flex items-center gap-0.5">
                                      <Calendar className="w-3 h-3" />
                                      {item.sonStokGirisTarihi || item.olusturmaTarihi}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onQuickAdjustStock(item, -1, "Haritadan hızlı çıkış")
                                    }
                                    disabled={item.stok <= 0}
                                    className="w-7 h-7 rounded-lg border border-slate-300 bg-white hover:bg-red-50 hover:text-red-600 flex items-center justify-center cursor-pointer disabled:opacity-35"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="w-8 text-center font-mono text-xs font-extrabold text-slate-900">
                                    {item.stok}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onQuickAdjustStock(item, 1, "Haritadan hızlı giriş")
                                    }
                                    className="w-7 h-7 rounded-lg border border-slate-300 bg-white hover:bg-emerald-50 hover:text-emerald-700 flex items-center justify-center cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onEditRecord(item)}
                                    title="Ürünü düzenle"
                                    className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-amber-600 flex items-center justify-center cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      {/* =====================================================================
          SUBVIEW 2: CRITICAL STOCK ALERTS & QUICK RESTOCK
          ===================================================================== */}
      {subView === "critical" && (
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
          <h2 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            Kritik & Tükenen Stoklar ({criticalRecords.length})
          </h2>

          {criticalRecords.length === 0 ? (
            <div className="py-8 text-center flex flex-col items-center gap-2 text-slate-500">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              <p className="text-xs font-medium">
                Kritik seviyede ürün bulunmuyor. Tüm stoklar sağlıklı!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {criticalRecords.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-red-200 bg-red-50/50 p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                      {item.marka} {item.urunAdi}
                    </div>
                    <div className="text-[11px] text-red-700 font-semibold mt-0.5">
                      Mevcut: {item.stok} · Kritik Eşik: {item.minStok ?? 0}
                      {item.konum ? ` · 📍 ${formatLocationLabel(item.konum)}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onQuickAdjustStock(item, 5, "Kritik stok hızlı takviye (+5)")}
                      className="h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      +5
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onQuickAdjustStock(item, 10, "Kritik stok hızlı takviye (+10)")
                      }
                      className="h-8 px-2.5 rounded-lg bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs font-bold cursor-pointer"
                    >
                      +10
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          SUBVIEW 3: STOCK MOVEMENT AUDIT TRAIL
          ===================================================================== */}
      {subView === "movements" && (
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#1e4b75]" />
              Canlı Stok Hareketleri
            </h2>
            <span className="text-[11px] text-slate-500">Son {movements.length} işlem</span>
          </div>

          {movements.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Henüz stok hareketi kaydedilmedi. Ürün eklediğinizde veya stok güncellediğinizde
              burada görünür.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {movements.slice(0, 40).map((m) => (
                <div key={m.id} className="py-2.5 flex items-start justify-between gap-2 text-xs">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold text-[10px] uppercase ${
                          m.tip === "giris"
                            ? "bg-emerald-100 text-emerald-700"
                            : m.tip === "cikis"
                              ? "bg-red-100 text-red-700"
                              : m.tip === "transfer"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {m.tip}
                      </span>
                      <strong className="text-slate-900 truncate">{m.urunBaslik}</strong>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {m.oncekiStok} → <strong>{m.yeniStok}</strong>
                      {m.konumMetni ? ` · 📍 ${m.konumMetni}` : ""}
                      {m.aciklama ? ` · ${m.aciklama}` : ""}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {m.kullanici} · {m.tarih}
                    </div>
                  </div>
                  <span
                    className={`font-mono font-extrabold text-xs shrink-0 ${
                      m.miktar > 0
                        ? "text-emerald-600"
                        : m.miktar < 0
                          ? "text-red-600"
                          : "text-slate-500"
                    }`}
                  >
                    {m.miktar > 0 ? `+${m.miktar}` : m.miktar}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
