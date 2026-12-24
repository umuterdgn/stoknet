"use client";

import React, { useMemo, useState } from "react";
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
} from "lucide-react";
import {
  formatLocationLabel,
  type ProductRecord,
  type StockMovement,
  type StorageZone,
  type StorageZoneType,
} from "@/types/inventory";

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
  onDeleteZone,
  onApplyPreset,
  onQuickAdjustStock,
  onEditRecord,
}: WarehouseMapTabProps) {
  const [subView, setSubView] = useState<"map" | "critical" | "movements">("map");
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [searchQuery, setSearchQuery] = useState("");
  const [manualZoneId, setManualZoneId] = useState<string | null>(null);
  const [showBuilder, setShowBuilder] = useState(false);

  // Add zone form
  const [newKod, setNewKod] = useState("E-01");
  const [newAd, setNewAd] = useState("");
  const [newTip, setNewTip] = useState<StorageZoneType>("reyon");
  const [newX, setNewX] = useState(0);
  const [newY, setNewY] = useState(6);
  const [newW, setNewW] = useState(4);
  const [newH, setNewH] = useState(2);
  const [newRaf, setNewRaf] = useState(4);
  const [newBolme, setNewBolme] = useState(4);
  const [newRenk, setNewRenk] = useState(ZONE_COLORS[0]);

  const highlightedProduct = useMemo(
    () => (highlightProductId ? records.find((r) => r.id === highlightProductId) || null : null),
    [highlightProductId, records]
  );

  // Search matching products for pinpoint finder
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

  // Critical stock items (stok === 0 or stok <= minStok)
  const criticalRecords = useMemo(
    () =>
      records.filter(
        (r) => r.stok === 0 || (r.minStok !== undefined && r.minStok > 0 && r.stok <= r.minStok)
      ),
    [records]
  );

  // Group records by zoneId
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

  const handleAddZoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemoMode && onDemoBlocked) {
      onDemoBlocked("Depo / reyon haritasına yeni alan eklemek için ücretsiz hesabınızı oluşturun.");
      return;
    }
    if (!newKod.trim() || !newAd.trim()) return;
    const zone: StorageZone = {
      id: `zone_${Date.now()}`,
      kod: newKod.trim().toUpperCase(),
      ad: newAd.trim(),
      tip: newTip,
      x: Math.max(0, Math.min(11, newX)),
      y: Math.max(0, Math.min(7, newY)),
      w: Math.max(1, Math.min(12 - newX, newW)),
      h: Math.max(1, Math.min(8 - newY, newH)),
      rafSayisi: Math.max(1, Math.min(6, newRaf)),
      bolmeSayisi: Math.max(1, Math.min(8, newBolme)),
      renk: newRenk,
    };
    onAddZone(zone);
    setManualZoneId(zone.id);
    setNewAd("");
    setShowBuilder(false);
  };

  return (
    <div className="flex flex-col gap-3 pb-24">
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
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Nokta atışı ürün bul (barkod, marka, ürün, reyon)..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75]"
                />
              </div>

              {/* 2D / 3D View Switcher */}
              <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode("2d")}
                  className={`px-2.5 h-9 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-all ${
                    viewMode === "2d" ? "bg-[#1e4b75] text-white shadow-xs" : "text-slate-600"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  2D
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  className={`px-2.5 h-9 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-all ${
                    viewMode === "3d" ? "bg-[#1e4b75] text-white shadow-xs" : "text-slate-600"
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  3D
                </button>
              </div>
            </div>

            {/* Highlighted Product Banner (when jumped from RecordsTab) */}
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

            {/* Pinpoint Search Results Dropdown */}
            {searchMatches.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1 border-t border-slate-100">
                {searchMatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.konum?.zoneId) {
                        setManualZoneId(item.konum.zoneId);
                      }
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
                        item.konum
                          ? "bg-[#1e4b75] text-white"
                          : "bg-slate-200 text-slate-600"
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
                  {viewMode === "3d" ? "3D İzometrik Depo & Reyon Planı" : "2D Kuşbakışı Alan Planı"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {zones.length} alan · {records.length - unlocatedCount} konumlu ürün
                  {unlocatedCount > 0 ? ` · ${unlocatedCount} konumsuz` : ""}
                </p>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowBuilder((v) => !v)}
                  className={`h-8 px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                    showBuilder
                      ? "bg-[#1e4b75] border-[#1e4b75] text-white"
                      : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Planı Düzenle
                </button>
              )}
            </div>

            {/* 2D / 3D Floor Viewport */}
            <div
              className={`relative w-full rounded-2xl border border-slate-200 bg-slate-100/80 overflow-hidden transition-all duration-300 ${
                viewMode === "3d" ? "py-10 px-3" : "p-3"
              }`}
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.35) 1px, transparent 0)",
                backgroundSize: "16px 16px",
              }}
            >
              <div
                className="relative mx-auto transition-transform duration-500 ease-out"
                style={{
                  width: "100%",
                  maxWidth: "480px",
                  aspectRatio: "12 / 7",
                  transform:
                    viewMode === "3d"
                      ? "perspective(950px) rotateX(48deg) rotateZ(-26deg) scale(0.86)"
                      : "none",
                  transformStyle: "preserve-3d",
                }}
              >
                {zones.map((zone) => {
                  const zoneItems = recordsByZone.get(zone.id) || [];
                  const totalUnits = zoneItems.reduce((acc, r) => acc + r.stok, 0);
                  const hasCritical = zoneItems.some(
                    (r) => r.stok === 0 || (r.minStok !== undefined && r.minStok > 0 && r.stok <= r.minStok)
                  );
                  const isSelected = selectedZone?.id === zone.id;
                  const isPinpointed =
                    highlightedProduct?.konum?.zoneId === zone.id ||
                    searchMatches.some((m) => m.konum?.zoneId === zone.id);

                  // Extrusion height in 3D proportional to shelf count (rafSayisi)
                  const depthPx = viewMode === "3d" ? 8 + zone.rafSayisi * 4 : 0;

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setManualZoneId(zone.id)}
                      style={{
                        position: "absolute",
                        left: `${(zone.x / 12) * 100}%`,
                        top: `${(zone.y / 7) * 100}%`,
                        width: `${(zone.w / 12) * 100}%`,
                        height: `${(zone.h / 7) * 100}%`,
                        padding: "3px",
                      }}
                      className="text-left group cursor-pointer focus:outline-none"
                    >
                      <div
                        style={{
                          backgroundColor: zone.renk,
                          boxShadow:
                            viewMode === "3d"
                              ? `${depthPx * 0.55}px ${depthPx * 0.75}px 0px rgba(15, 23, 42, 0.35)`
                              : undefined,
                          transform:
                            viewMode === "3d" && isSelected
                              ? "translateZ(14px) translate(-2px, -2px)"
                              : undefined,
                        }}
                        className={`relative w-full h-full rounded-xl p-1.5 sm:p-2 text-white flex flex-col justify-between transition-all ${
                          isSelected
                            ? "ring-3 ring-amber-400 shadow-lg"
                            : "opacity-92 hover:opacity-100"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className="font-mono font-extrabold text-[10px] sm:text-xs bg-black/25 px-1.5 py-0.5 rounded">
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
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layout Builder Panel (Admin Only) */}
            {showBuilder && isAdmin && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-800 uppercase">
                    Hazır Şablon Yükle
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

                <form
                  onSubmit={handleAddZoneSubmit}
                  className="pt-2 border-t border-slate-200 flex flex-col gap-2.5"
                >
                  <div className="text-xs font-extrabold text-slate-800">
                    Yeni Depolama Alanı / Reyon Ekle
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      value={newKod}
                      onChange={(e) => setNewKod(e.target.value)}
                      placeholder="Kod (E-01)"
                      className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-mono font-bold"
                    />
                    <input
                      type="text"
                      required
                      value={newAd}
                      onChange={(e) => setNewAd(e.target.value)}
                      placeholder="Alan Adı (ör. Tesisat Reyonu)"
                      className="col-span-2 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={newTip}
                      onChange={(e) => setNewTip(e.target.value as StorageZoneType)}
                      className="h-9 px-2 rounded-lg border border-slate-300 bg-white text-xs"
                    >
                      {Object.entries(ZONE_TYPE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center justify-between px-2 h-9 rounded-lg border border-slate-300 bg-white text-[11px]">
                      <span>Raf</span>
                      <input
                        type="number"
                        min={1}
                        max={6}
                        value={newRaf}
                        onChange={(e) => setNewRaf(Number(e.target.value) || 1)}
                        className="w-10 text-right font-mono font-bold focus:outline-none"
                      />
                    </label>
                    <label className="flex items-center justify-between px-2 h-9 rounded-lg border border-slate-300 bg-white text-[11px]">
                      <span>Göz</span>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={newBolme}
                        onChange={(e) => setNewBolme(Number(e.target.value) || 1)}
                        className="w-10 text-right font-mono font-bold focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-[11px]">
                    <label className="flex items-center justify-between px-2 h-8 rounded-lg border border-slate-300 bg-white">
                      <span>X</span>
                      <input
                        type="number"
                        min={0}
                        max={11}
                        value={newX}
                        onChange={(e) => setNewX(Number(e.target.value) || 0)}
                        className="w-9 text-right font-mono font-bold focus:outline-none"
                      />
                    </label>
                    <label className="flex items-center justify-between px-2 h-8 rounded-lg border border-slate-300 bg-white">
                      <span>Y</span>
                      <input
                        type="number"
                        min={0}
                        max={6}
                        value={newY}
                        onChange={(e) => setNewY(Number(e.target.value) || 0)}
                        className="w-9 text-right font-mono font-bold focus:outline-none"
                      />
                    </label>
                    <label className="flex items-center justify-between px-2 h-8 rounded-lg border border-slate-300 bg-white">
                      <span>En</span>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={newW}
                        onChange={(e) => setNewW(Number(e.target.value) || 2)}
                        className="w-9 text-right font-mono font-bold focus:outline-none"
                      />
                    </label>
                    <label className="flex items-center justify-between px-2 h-8 rounded-lg border border-slate-300 bg-white">
                      <span>Boy</span>
                      <input
                        type="number"
                        min={1}
                        max={4}
                        value={newH}
                        onChange={(e) => setNewH(Number(e.target.value) || 2)}
                        className="w-9 text-right font-mono font-bold focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {ZONE_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setNewRenk(c)}
                          style={{ backgroundColor: c }}
                          className={`w-6 h-6 rounded-full cursor-pointer ${
                            newRenk === c ? "ring-2 ring-offset-1 ring-slate-900" : ""
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="submit"
                      className="h-9 px-4 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Alan Ekle
                    </button>
                  </div>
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

              {/* Stacked Shelf Levels (Top shelf down to Floor shelf) */}
              <div className="flex flex-col gap-2">
                {Array.from({ length: selectedZone.rafSayisi }, (_, i) => selectedZone.rafSayisi - i).map(
                  (rafNo) => {
                    const shelfItems = selectedZoneRecords.filter(
                      (r) => (r.konum?.rafNo || 1) === rafNo
                    );
                    const isTargetShelf =
                      highlightedProduct?.konum?.zoneId === selectedZone.id &&
                      highlightedProduct?.konum?.rafNo === rafNo;

                    return (
                      <div
                        key={rafNo}
                        className={`rounded-xl border p-2.5 flex flex-col gap-2 ${
                          isTargetShelf
                            ? "bg-amber-50/90 border-amber-400"
                            : "bg-slate-50/70 border-slate-200/80"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5 text-[#1e4b75]" />
                            {rafNo}. Raf / Kat
                            {isTargetShelf && (
                              <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px]">
                                Aranan Ürün Burada
                              </span>
                            )}
                          </span>
                          <span>{shelfItems.length} ürün</span>
                        </div>

                        {shelfItems.length === 0 ? (
                          <div className="text-[11px] text-slate-400 italic pl-1">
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
                                  className="bg-white rounded-xl border border-slate-200 p-2.5 flex items-center justify-between gap-2"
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

                                  {/* Quick Stock Control (-1 / count / +1 / edit) */}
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
                  }
                )}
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
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              Kritik & Tükenen Stoklar ({criticalRecords.length})
            </h2>
          </div>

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
