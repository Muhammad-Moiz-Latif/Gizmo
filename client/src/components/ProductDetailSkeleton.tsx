import type React from "react"

/** Loading placeholder shaped like the product page: photo on the left, purchase column on the right. */
export const ProductDetailSkeleton: React.FC = () => (
  <div className="bg-[var(--paper)] px-4 pb-24 pt-[7rem] sm:px-8 lg:px-12" aria-busy="true" aria-label="Loading device">
    <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
      <div className="aspect-[5/4] animate-pulse rounded-[2rem] bg-black/[0.06]" />
      <div className="space-y-4 py-2">
        <div className="h-4 w-20 animate-pulse rounded-full bg-black/[0.06]" />
        <div className="h-14 w-4/5 animate-pulse rounded-2xl bg-black/[0.06]" />
        <div className="h-10 w-40 animate-pulse rounded-full bg-black/[0.06]" />
        <div className="h-20 w-full animate-pulse rounded-2xl bg-black/[0.06]" />
        <div className="h-40 w-full animate-pulse rounded-2xl bg-black/[0.06]" />
        <div className="h-14 w-full animate-pulse rounded-full bg-black/[0.06]" />
      </div>
    </div>
  </div>
)
