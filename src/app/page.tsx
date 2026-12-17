import CameraScannerModal from '@/components/CameraScannerModal';

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-4xl font-bold">StokNet Kasa POS ve Katalog Otomasyonu</h1>
      <CameraScannerModal />
    </main>
  );
}
