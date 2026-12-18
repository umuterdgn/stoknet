"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Check, X, Globe } from "lucide-react";

interface QrCodeBlockProps {
  url: string;
}

export function QrCodeBlock({ url }: QrCodeBlockProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!url) return;
    QRCode.toDataURL(url, {
      width: 240,
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [url]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start gap-2 text-sm text-white/80 leading-snug">
        <Globe className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <div className="text-[var(--muted)] text-xs mb-1">Uygulama Erişim Bağlantısı:</div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] underline font-medium break-all text-sm"
            >
              {url}
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/80 text-xs font-medium active:scale-95 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#30D158]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Kopyalandı" : "Kopyala"}
            </button>
          </div>
        </div>
      </div>

      {qrDataUrl && (
        <div className="flex flex-col items-center py-2">
          <div className="p-3 bg-white rounded-2xl border border-white/[0.08] shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="Bağlantı QR Kodu" className="w-48 h-48 block" />
          </div>
          <p className="text-xs text-[var(--muted)] text-center mt-2.5 max-w-xs">
            Personel bu QR kodu telefon kamerasıyla okutarak doğrudan sisteme bağlanabilir.
          </p>
        </div>
      )}
    </div>
  );
}

interface QrCodeModalProps {
  open: boolean;
  url: string;
  onClose: () => void;
}

export function QrCodeModal({ open, url, onClose }: QrCodeModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 no-print">
      <div className="w-full max-w-sm bg-[var(--surface)] rounded-2xl shadow-2xl border border-white/[0.08] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-[var(--accent)] text-white">
          <span className="font-semibold text-sm">Bağlantı & QR Kod</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15 transition-colors"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4">
          <QrCodeBlock url={url} />
        </div>
      </div>
    </div>
  );
}

