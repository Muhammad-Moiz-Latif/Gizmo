import type React from "react"

/** Loading placeholder shaped like a shop product: photo, caption lines, add-to-bag. */
export const ProductCardSkeleton: React.FC<{ index?: number }> = ({ index = 0 }) => (
  <div aria-hidden="true">
    <div
      className="aspect-[4/3] animate-pulse rounded-[1.5rem] bg-black/[0.06]"
      style={{ animationDelay: `${index * 70}ms` }}
    />
    <div className="mt-4 space-y-2.5">
      <div className="h-3.5 w-1/4 animate-pulse rounded-full bg-black/[0.06]" />
      <div className="h-5 w-3/4 animate-pulse rounded-full bg-black/[0.06]" />
      <div className="h-4 w-1/3 animate-pulse rounded-full bg-black/[0.06]" />
      <div className="h-11 w-full animate-pulse rounded-full bg-black/[0.06]" />
    </div>
  </div>
)
