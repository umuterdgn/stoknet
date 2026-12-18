import { DashboardSkeleton } from "@/components/ui/StateVisualizer";

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#000000] flex items-start justify-center p-3 sm:p-4">
      <div className="w-full max-w-6xl">
        <DashboardSkeleton />
      </div>
    </div>
  );
}
