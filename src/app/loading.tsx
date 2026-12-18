import { LoadingSkeleton } from "@/components/ui/StateVisualizer";

export default function Loading() {
  return (
    <main className="min-h-dvh w-full bg-[#000000] p-4 sm:p-6">
      <LoadingSkeleton />
    </main>
  );
}
