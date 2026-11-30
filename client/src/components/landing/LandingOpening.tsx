import { useMemo } from "react"
import { Link, useParams } from "react-router-dom"
import { useSelector } from "react-redux"
import { ArrowUpRight } from "lucide-react"
import type { RootState } from "@/state/store"
import { BrandStage } from "./BrandStage"

/**
 * The hero: exactly one screen tall, navbar included. In the spirit of the original hero
 * (a centred headline over one big product) but the product is live: it follows the
 * featured brand bars either side of it. Says what Gizmo sells in the first line.
 */
export function LandingOpening() {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`

  const devices = useSelector((state: RootState) => state.device.devices)
  const fetched = useSelector((state: RootState) => state.device.hasFetched)
  const categoryCount = useSelector((state: RootState) =>
    Array.isArray(state.category.categories) ? state.category.categories.length : 0
  )
  const counts = useMemo(() => {
    const list = Array.isArray(devices) ? devices : []
    return { devices: list.length, brands: new Set(list.map((d) => d.Brand)).size }
  }, [devices])

  return (
    <section className="relative flex h-[100svh] min-h-[34rem] flex-col bg-[var(--paper)] pb-5 pt-[5.5rem] font-display text-[var(--ink)] sm:pt-[6rem]">
      <div className="mx-auto flex min-h-0 w-full max-w-[1500px] flex-1 flex-col px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col items-center gap-2.5 pb-4 text-center sm:gap-3 lg:pb-5">
          <h1 className="text-balance text-[clamp(1.6rem,5.4vw,2.6rem)] font-semibold leading-[1.04] tracking-[-0.04em] lg:text-[clamp(2rem,min(3.7vw,7svh),3.9rem)]">
            Shop curated tech{" "}
            <span className="font-normal italic text-black/50">from the brands you know.</span>
          </h1>
          <p className="hidden max-w-[90ch] text-[15px] leading-6 text-black/60 sm:block lg:text-base">
            {fetched && counts.devices > 0
              ? `${counts.devices} devices from ${counts.brands} brands${
                  categoryCount > 0 ? `, across ${categoryCount} categories` : ""
                }. Point at a brand to see what is on its shelf.`
              : "Phones, laptops, tablets, watches and headphones. Point at a brand to see what is on its shelf."}
          </p>
          <div className="flex items-center gap-3">
            <Link
              to={`${base}/Category/all`}
              className="group flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-signal px-6 text-sm font-semibold text-black transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
            >
              Shop all {fetched && counts.brands > 0 ? `${counts.brands} brands` : "brands"}
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link
              to={`${base}/contactus`}
              className="flex h-12 items-center justify-center px-3 text-sm font-semibold text-black/60 transition-colors duration-150 hover:text-signal-ink"
            >
              Contact us
            </Link>
          </div>
        </div>

        <BrandStage />
      </div>
    </section>
  )
}
