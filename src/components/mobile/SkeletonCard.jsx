import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonCard() {
  return (
    <div className="bg-white border-b border-gray-100 p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="w-14 h-14 rounded-full flex-shrink-0" />
        
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-24" />
          <div className="flex gap-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-12 rounded-full" />
          </div>
        </div>

        <Skeleton className="w-5 h-5 flex-shrink-0" />
      </div>
    </div>
  );
}