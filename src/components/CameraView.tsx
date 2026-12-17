import React from 'react';

interface CameraViewProps {
  onCapture: () => void;
}

export const CameraView: React.FC<CameraViewProps> = ({ onCapture }) => {
  return (
    <div className="flex flex-col items-center justify-center p-4 bg-[#0A0A0C] border border-zinc-800 rounded-xl">
      <div className="w-full h-64 bg-black rounded-lg mb-4 flex items-center justify-center border border-zinc-900">
        <span className="text-zinc-400 text-sm font-medium">Kamera Önizleme Aktif</span>
      </div>
      <button
        onClick={onCapture}
        className="min-w-[160px] min-h-[44px] px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg transition-colors flex items-center justify-center shadow-lg active:scale-95"
        aria-label="Barkod veya Ürün Tara"
      >
        Kamera ile Tara
      </button>
    </div>
  );
};