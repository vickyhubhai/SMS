"use client";

import { cn } from "@/lib/utils";

interface ShimmerLoaderProps {
  className?: string;
  lines?: number;
  circle?: boolean;
}

export function ShimmerLoader({ className, lines = 3, circle }: ShimmerLoaderProps) {
  if (circle) {
    return (
      <div className={cn("shimmer rounded-full h-12 w-12", className)} />
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="shimmer h-4 rounded-md"
          style={{ width: `${100 - i * 15}%` }}
        />
      ))}
    </div>
  );
}

export function CardShimmer({ className }: { className?: string }) {
  return (
    <div className={cn("glass-card p-6 space-y-4", className)}>
      <div className="flex items-center gap-4">
        <ShimmerLoader circle className="h-10 w-10" />
        <div className="flex-1 space-y-2">
          <div className="shimmer h-4 w-3/4 rounded" />
          <div className="shimmer h-3 w-1/2 rounded" />
        </div>
      </div>
      <ShimmerLoader lines={3} />
    </div>
  );
}

export function TableShimmer({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      <div className="shimmer h-10 w-full rounded-md" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="shimmer h-14 w-full rounded-md" />
      ))}
    </div>
  );
}

export function StatsShimmer() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <CardShimmer key={i} />
      ))}
    </div>
  );
}
