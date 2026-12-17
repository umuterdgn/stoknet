import CameraScannerModal from '@/components/CameraScannerModal';

import { useEffect, useState } from 'react';

export default function Home() {
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    // Scanner modalini mount ettiginde kamera izinleri ve komponent yuklenmesi
    const initScanner = async () => {
      try {
        const { CameraScannerModal } = await import('@/components/CameraScannerModal');
        console.log('CameraScannerModal imported successfully');
      } catch (err) {
        console.error('Failed to import CameraScannerModal:', err);
      }
    };
    initScanner();
  }, []);

  return (
    <div className="min-h-screen bg-background p-4 flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-6">StokNet</h1>
      <button
        onClick={() => setShowScanner(true)}
        className="bg-primary text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity"
      >
        Kamera Tarayici Ac
      </button>
      {showScanner && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <CameraScannerModal onClose={() => setShowScanner(false)} />
        </div>
      )}
    </div>
  );
}
