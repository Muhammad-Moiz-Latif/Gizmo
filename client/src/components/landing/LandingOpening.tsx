import { useEffect, useRef, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowUpRight, Search, X } from "lucide-react"
import { BrandIndex } from "./BrandIndex"

/**
 * The hero: exactly one screen tall, navbar included. The owner's headline and a search
 * field sit above the catalogue itself, set as ruled bars of brand names.
 */
export function LandingOpening() {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
  const [query, setQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  // "/" jumps to search from anywhere on the page (no animation: it is a keyboard action).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return
      event.preventDefault()
      inputRef.current?.focus()
      inputRef.current?.select()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <section className="bi-hero relative flex min-h-[100svh] flex-col bg-[var(--paper)] pb-5 pt-[5.75rem] font-display text-[var(--ink)] sm:pt-[6.25rem]">
      <div className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 pb-4 xl:flex-row xl:items-end xl:justify-between xl:gap-8 xl:pb-5">
          <div>
            <h1 className="text-[clamp(1.6rem,2.7vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.035em] xl:whitespace-nowrap">
              Experience media <span className="font-normal italic text-black/50">like never before.</span>
            </h1>
            <p className="mt-2 hidden max-w-[78ch] text-[15px] leading-6 text-black/60 sm:block">
              Buy and sell the latest gadgets with ease. Discover technology worth experiencing.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="relative block min-w-0 flex-1 xl:flex-none">
              <span className="sr-only">Search brands and devices</span>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-black/60"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setQuery("")
                    event.currentTarget.blur()
                  }
                }}
                placeholder="Find a brand or device"
                autoComplete="off"
                spellCheck={false}
                className="h-12 w-full rounded-full border-0 bg-white pl-11 pr-14 text-[15px] ring-1 ring-black/10 transition-shadow duration-150 ease-out-strong placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-signal-ink xl:w-[300px] [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("")
                    inputRef.current?.focus()
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-black/60 transition-colors duration-150 hover:bg-black/[0.06] hover:text-black"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="absolute right-3.5 top-1/2 hidden h-6 min-w-6 -translate-y-1/2 items-center justify-center rounded-md bg-black/[0.06] px-1.5 font-display text-xs font-medium text-black/60 lg:inline-flex"
                >
                  /
                </kbd>
              )}
            </label>

            <Link
              to={`${base}/Category/all`}
              className="group flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-signal px-5 text-sm font-semibold text-black transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] sm:px-6 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
            >
              Shop<span className="max-[399px]:hidden">&nbsp;collection</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link
              to={`${base}/contactus`}
              className="hidden h-12 items-center justify-center px-2 text-sm font-semibold text-black/60 transition-colors duration-150 hover:text-signal-ink sm:flex"
            >
              Contact us
            </Link>
          </div>
        </div>

        <BrandIndex query={query} />
      </div>
    </section>
  )
}
