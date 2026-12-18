import { LoadingSkeleton } from "@/components/ui/StateVisualizer";

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#000000] flex items-start justify-center">
      <div className="w-full max-w-xl">
        <LoadingSkeleton />
      </div>
    </div>
  );
}
