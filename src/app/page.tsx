'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';

// Next/dynamic ile ağır tab ve modalları tembel (lazy) yüklüyoruz
const RecordsTab = dynamic(() => import('@/components/RecordsTab'), {
  loading: () => <div className="p-8 text-center text-sm text-[#0A84FF]">Kayıtlar yükleniyor...</div>,
  ssr: false,
});

const SystemTab = dynamic(() => import('@/components/SystemTab'), {
  loading: () => <div className="p-8 text-center text-sm text-[#0A84FF]">Sistem modülü yükleniyor...</div>,
  ssr: false,
});

const CameraScannerModal = dynamic(() => import('@/components/CameraScannerModal'), {
  ssr: false,
});

export default function StokNetDashboard() {
  const [activeTab, setActiveTab] = useState<'records' | 'system'>('records');
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
    <main className="min-h-screen p-4 md:p-8 bg-[var(--background)] text-[var(--foreground)]">
      <header className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold tracking-tight">StokNet <span className="text-[#0A84FF]">Nexa Core</span></h1>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsCameraOpen(true)}
            className="px-4 py-2 bg-[#0A84FF] text-white rounded-lg font-medium min-h-[44px] min-w-[44px] hover:opacity-90 transition-opacity"
          >
            Kamera / Barkod Tara
          </button>
        </div>
      </header>

      <nav className="flex border-b border-gray-300 dark:border-gray-800 mb-6">
        <button
          onClick={() => setActiveTab('records')}
          className={`px-6 py-3 font-medium min-h-[44px] ${activeTab === 'records' ? 'border-b-2 border-[#0A84FF] text-[#0A84FF]' : 'opacity-70'}`}
        >
          Kayıtlar & Excel
        </button>
        <button
          onClick={() => setActiveTab('system')}
          className={`px-6 py-3 font-medium min-h-[44px] ${activeTab === 'system' ? 'border-b-2 border-[#0A84FF] text-[#0A84FF]' : 'opacity-70'}`}
        >
          Sistem & OCR
        </button>
      </nav>

      <section className="transition-all">
        {activeTab === 'records' ? <RecordsTab /> : <SystemTab />}
      </section>

      {isCameraOpen && (
        <CameraScannerModal onClose={() => setIsCameraOpen(false)} />
      )}
    </main>
  );
}