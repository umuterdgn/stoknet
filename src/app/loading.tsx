import React from "react";
import { LoadingSkeleton } from "@/components/ui/StateVisualizer";

export default function Loading() {
  return (
    <div className="min-h-dvh bg-black text-white">
      <LoadingSkeleton />
    </div>
  );
}
