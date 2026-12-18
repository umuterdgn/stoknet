import { LoadingSkeleton } from "@/components/StateVisualizer";

export default function Loading() {
  return (
    <main className="min-h-dvh bg-[var(--background)] flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <LoadingSkeleton />
      </div>
    </main>
  );
}
