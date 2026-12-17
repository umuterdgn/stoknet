'use client';

import { useState } from 'react';

export default function CameraScannerModal() {
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/[50] backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Kamera Tarayici"
    >
      <div
        className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-white/[0.08]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold text-[#0A0A0C] mb-4">Kamera Tarayici</h2>
        <div className="aspect-video bg-[#0A0A0C] rounded-xl overflow-hidden mb-4 relative">
          <video
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="w-full px-4 py-2 bg-[#0A84FF] text-white rounded-xl font-medium hover:bg-[#0070D4] transition"
        >
          Kapat
        </button>
      </div>
    </div>
  );
}
