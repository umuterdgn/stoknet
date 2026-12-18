import { LoadingSkeleton } from "@/components/ui/StateVisualizer";

export default function Loading() {
  return (
    <main className="min-h-dvh bg-[#000000] text-white flex items-center justify-center p-4">
      <LoadingSkeleton rows={3} label="StokNet yükleniyor..." />
    </main>
  );
}
