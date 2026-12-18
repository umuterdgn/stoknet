import CameraScannerModal from '@/components/CameraScannerModal';

export default function Page() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-between gap-8 bg-[#000000] p-8 text-white sm:p-24">
      <h1 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
        StokNet Kasa POS ve Katalog Otomasyonu
      </h1>
      <CameraScannerModal />
    </main>
  );
}
