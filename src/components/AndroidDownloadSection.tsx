"use client";

import React, { useEffect, useState } from "react";
import { Download, Smartphone, ShieldCheck, ExternalLink, Sparkles } from "lucide-react";

interface AndroidReleaseInfo {
  available: boolean;
  version: string | null;
  releaseName?: string;
  tagName: string | null;
  publishedAt: string | null;
  downloadUrl: string;
  releasesPageUrl: string;
  sizeBytes: number | null;
  fileName: string;
}

function formatSizeMB(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string | null, isEn: boolean): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(isEn ? "en-US" : "tr-TR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

export function AndroidDownloadSection({ isEn }: { isEn: boolean }) {
  const [info, setInfo] = useState<AndroidReleaseInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/android-release")
      .then((r) => r.json())
      .then((data: AndroidReleaseInfo) => {
        if (active) setInfo(data);
      })
      .catch(() => {
        if (active) setInfo(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sizeLabel = formatSizeMB(info?.sizeBytes ?? null);
  const dateLabel = formatDate(info?.publishedAt ?? null, isEn);

  return (
    <section id="android-indir" className="py-6 sm:py-10">
      <div className="max-w-6xl mx-auto px-4">
        <div className="rounded-3xl bg-gradient-to-br from-[#0f1f38] via-[#153458] to-[#1e4b75] text-white p-6 sm:p-8 shadow-xl border border-white/10">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            {/* Left Info */}
            <div className="flex flex-col gap-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-300/35 text-emerald-200 text-xs font-extrabold">
                  <Smartphone className="w-3.5 h-3.5" />
                  {isEn ? "Android App · Direct APK" : "Android Uygulaması · Doğrudan APK"}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/35 text-amber-200 text-[11px] font-bold">
                  <Sparkles className="w-3 h-3" />
                  {isEn ? "Google Play review in progress" : "Google Play yayın sürecinde"}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                {isEn
                  ? "Download StokNet for Android Right Now"
                  : "StokNet Android Uygulamasını Hemen İndirin"}
              </h2>

              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                {isEn
                  ? "Until our Google Play Store listing goes live, every new Android build automatically appears here. Install directly on any Android phone and sync live with your StokNet workspace."
                  : "Google Play Store yayını tamamlanana kadar GitHub Actions'tan çıkan her yeni sürüm otomatik olarak burada yayınlanır. Android telefonunuza tek dokunuşla kurup canlı stok sisteminize bağlanın."}
              </p>

              {/* Version Meta Pills */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-semibold text-white/85">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                  {loading
                    ? isEn
                      ? "Checking latest build..."
                      : "Son sürüm kontrol ediliyor..."
                    : info?.available
                    ? `${isEn ? "Latest Version" : "Güncel Sürüm"}: ${info.version || "v1.0.0"}`
                    : isEn
                    ? "Auto-updates on every GitHub build"
                    : "Her yeni APK derlemesinde otomatik güncellenir"}
                </span>
                {sizeLabel && (
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                    {sizeLabel}
                  </span>
                )}
                {dateLabel && (
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                    {dateLabel}
                  </span>
                )}
              </div>
            </div>

            {/* Right Download Buttons */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch gap-3 w-full lg:w-auto shrink-0">
              {info?.available ? (
                <a
                  href={info.downloadUrl}
                  download={info.fileName}
                  className="h-13 px-6 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 shadow-lg transition-all active:scale-[0.98]"
                >
                  <Download className="w-5 h-5" />
                  {isEn
                    ? `Download Android APK (${info.version})`
                    : `Android APK İndir (${info.version})`}
                </a>
              ) : (
                <a
                  href={info?.releasesPageUrl || "https://github.com/umuterdgn/stoknet/releases"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-13 px-6 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 shadow-lg transition-all active:scale-[0.98]"
                >
                  <Download className="w-5 h-5" />
                  {isEn ? "Open Android Releases" : "Android Sürümlerini Aç"}
                </a>
              )}

              <a
                href={info?.releasesPageUrl || "https://github.com/umuterdgn/stoknet/releases"}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {isEn ? "All Releases & Changelog" : "Tüm Sürümler & Değişiklikler"}
              </a>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/12 text-[11px] sm:text-xs text-white/65">
            {isEn
              ? "Tip: After downloading the .apk file, allow 'Install unknown apps' once on your Android device to finish installation in 10 seconds."
              : "Kurulum İpucu: .apk dosyasını indirdikten sonra telefonunuzda bir kez 'Bilinmeyen uygulamalara izin ver' onayını vererek 10 saniyede kurulumu tamamlayabilirsiniz."}
          </div>
        </div>
      </div>
    </section>
  );
}
