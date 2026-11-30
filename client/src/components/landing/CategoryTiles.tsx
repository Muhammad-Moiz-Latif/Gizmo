import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import { ArrowUpRight } from "lucide-react"
import type { RootState } from "@/state/store"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "./DeviceImage"
import { SectionHeading } from "./SectionHeading"

// The category slice is loosely typed; this is the shape the API actually returns.
interface CategoryItem {
  CategoryId: string
  CategoryName: string
  Image: string
  Description?: string
  ProductCount?: number
}

/**
 * Shop by category, exactly one screen: the heading row, then the tiles share the remaining
 * height. The first category leads at double size. Links are relative so they work for
 * guests and signed-in users.
 */
export function CategoryTiles() {
  const raw = useSelector((state: RootState) => state.category.categories)
  const loading = useSelector((state: RootState) => state.category.isLoading)
  const fetched = useSelector((state: RootState) => state.category.hasFetched)
  const categories = (Array.isArray(raw) ? raw : []) as unknown as CategoryItem[]

  const showSkeleton = loading || !fetched

  return (
    <section className="flex h-[100svh] min-h-[34rem] flex-col bg-[var(--paper)] pb-4 pt-[5.5rem] font-display text-[var(--ink)] sm:pb-6 sm:pt-[6rem]">
      <div className="mx-auto flex min-h-0 w-full max-w-[1500px] flex-1 flex-col px-4 sm:px-8 lg:px-12">
        <SectionHeading title="Find your" italic="next obsession.">
          Explore our collection of technology, entertainment and everyday essentials.
        </SectionHeading>

        <div className="mt-4 grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-2.5 sm:mt-6 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2">
          {showSkeleton ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className={`animate-pulse rounded-[1.5rem] bg-black/[0.06] ${i === 0 ? "col-span-2 lg:row-span-2" : ""}`}
                style={{ animationDelay: `${i * 90}ms` }}
              />
            ))
          ) : categories.length === 0 ? (
            <p className="col-span-full row-span-full rounded-[1.5rem] bg-white p-10 text-black/60 ring-1 ring-black/[0.06]">
              Categories will appear here as soon as they are added.
            </p>
          ) : (
            categories.map((category, index) => {
              const lead = index === 0
              return (
                <Link
                  key={category.CategoryId}
                  to={`Category/${category.CategoryId}`}
                  className={`group relative isolate min-h-0 overflow-hidden rounded-[1.5rem] bg-black text-white ${
                    lead ? "col-span-2 lg:row-span-2" : ""
                  }`}
                >
                  <DeviceImage
                    src={optimizeImage(category.Image, lead ? 1100 : 700, { resize: true })}
                    alt=""
                    label={category.CategoryName}
                    fallbackClassName="bg-gradient-to-br from-neutral-700 to-neutral-900 text-white/25"
                    className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 ease-out-strong [@media(hover:hover)]:group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/10 to-black/0" />

                  <div className="flex h-full min-h-0 flex-col justify-between p-4 sm:p-6">
                    <span className="ml-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-black transition-[background-color,transform] duration-200 ease-out-strong group-active:scale-95 [@media(hover:hover)]:group-hover:bg-signal">
                      <ArrowUpRight className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                    </span>

                    <div>
                      <h3
                        className={`font-semibold leading-none tracking-[-0.035em] ${
                          lead ? "text-[clamp(2rem,4.4vw,4rem)]" : "text-[clamp(1.2rem,2.2vw,2rem)]"
                        }`}
                      >
                        {category.CategoryName}
                      </h3>
                      <p className="mt-1.5 text-sm tabular-nums text-white/75">
                        {category.ProductCount ?? 0} {category.ProductCount === 1 ? "product" : "products"}
                        {lead && category.Description ? (
                          <span className="hidden sm:inline"> · {category.Description}</span>
                        ) : null}
                      </p>
                    </div>
                  </div>
                </Link>
              )
            })
          )}
        </div>
      </div>
    </section>
  )
}
