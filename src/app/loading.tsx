import { LoadingSkeleton } from "@/components/ui/StateVisualizer";

export default function Loading() {
  return (
    <main className="min-h-dvh bg-[#000000]">
      <LoadingSkeleton />
    </main>
  );
}
