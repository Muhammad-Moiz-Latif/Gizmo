import { useEffect, useMemo, useRef, useState } from "react"
import { useSelector } from "react-redux"
import type { RootState } from "@/state/store"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "./DeviceImage"
import { SectionHeading } from "./SectionHeading"

/** The same brand list in a different starting place, so the three rows never line up. */
const rotate = <T,>(list: T[], by: number) => (list.length === 0 ? list : [...list.slice(by % list.length), ...list.slice(0, by % list.length)])

/**
 * "Good company": the actual brands on the shelf, set huge and drifting past in three
 * ruled rows, so the claim is shown with real names rather than asserted. Pointing at a row
 * stops it and a name lights up as a highlighter band; reduced-motion users get static rows.
 * NOTE: the trust figures below the wall are the owner's original copy; none is backed by data.
 */
export function BrandWall() {
  const devices = useSelector((state: RootState) => state.device.devices)

  const brands = useMemo(() => {
    const counts = new Map<string, number>()
    for (const device of Array.isArray(devices) ? devices : []) {
      counts.set(device.Brand, (counts.get(device.Brand) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name]) => name)
  }, [devices])

  // A device to show when a brand is pointed at.
  const showcase = useMemo(() => {
    const map = new Map<string, RootState["device"]["devices"][number]>()
    for (const device of Array.isArray(devices) ? devices : []) {
      if (!map.has(device.Brand) && device.Images?.[0]) map.set(device.Brand, device)
    }
    return map
  }, [devices])

  // The photo follows the pointer with a little lag (transform only, one rAF loop while hovering).
  const [peek, setPeek] = useState<string | null>(null)
  const peekRef = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })
  const frame = useRef(0)
  useEffect(() => {
    if (!peek) return
    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * 0.16
      current.current.y += (target.current.y - current.current.y) * 0.16
      if (peekRef.current) {
        peekRef.current.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0)`
      }
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [peek])
  const peekDevice = peek ? showcase.get(peek) : undefined

  // Two rows in two registers (bold, then light italic), drifting in opposite directions.
  const rows = [
    { list: brands, dir: 0, style: "font-semibold text-[var(--ink)]", dur: 90 },
    { list: rotate(brands, 6), dir: 1, style: "font-normal italic text-black/50", dur: 110 },
  ]

  return (
    <section className="flex h-[100svh] min-h-[36rem] flex-col bg-[var(--paper)] pb-4 pt-[5.5rem] font-display text-[var(--ink)] sm:pb-6 sm:pt-[6rem]">
      <div className="mx-auto flex min-h-0 w-full max-w-[1500px] flex-1 flex-col px-4 sm:px-8 lg:px-12">
        <SectionHeading title="Good company." italic="Great technology.">
          We work with the brands shaping the future of technology, and bring their best products together in one place.
        </SectionHeading>

        {brands.length > 0 ? (
          <>
            <p className="sr-only">Brands on our shelves: {brands.join(", ")}.</p>
            <div
              aria-hidden="true"
              className="mt-4 flex min-h-0 flex-1 flex-col sm:mt-6 [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)]"
              onPointerMove={(event) => {
                if (event.pointerType !== "mouse") return
                target.current = { x: event.clientX + 28, y: event.clientY - 110 }
                const name = (event.target as HTMLElement).closest<HTMLElement>("[data-brand]")?.dataset.brand ?? null
                if (name !== peek) {
                  if (name && !peek) current.current = { ...target.current }
                  setPeek(name)
                }
              }}
              onPointerLeave={() => setPeek(null)}
            >
              {rows.map((row, i) => (
                <div
                  key={i}
                  className="bw-row flex min-h-0 flex-1 items-center overflow-hidden border-t border-black/15 last:border-b"
                  data-dir={row.dir}
                  style={{ "--bw-dur": `${row.dur}s` } as React.CSSProperties}
                >
                  <div className="bw-track">
                    {[0, 1].map((copy) =>
                      row.list.map((name) => (
                        <span key={`${copy}-${name}`} className="flex shrink-0 items-center text-[clamp(3.5rem,min(17svh,11vw),12rem)] leading-[1.05] tracking-[-0.045em]">
                          <span
                            data-brand={name}
                            className={`bw-item whitespace-nowrap rounded-[0.16em] px-[0.1em] ${row.style}`}
                          >
                            {name}
                          </span>
                          {/* the default accent: a solid volt dot between every pair of names */}
                          <span aria-hidden="true" className="mx-[0.32em] h-[0.2em] w-[0.2em] shrink-0 rounded-full bg-signal ring-1 ring-black/10" />
                        </span>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-6 flex-1 animate-pulse rounded-[1.5rem] bg-black/[0.05]" aria-hidden="true" />
        )}

        {/* a photo of the pointed-at brand rides along with the cursor */}
        <div
          ref={peekRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-40 hidden w-52 lg:block"
          style={{ transform: "translate3d(-999px, -999px, 0)" }}
        >
          <div
            className="overflow-hidden rounded-2xl bg-white shadow-[0_24px_48px_-16px_rgba(10,10,10,0.4)] ring-1 ring-black/10 transition-[opacity,scale] duration-200 ease-out-strong"
            style={{ opacity: peekDevice ? 1 : 0, scale: peekDevice ? 1 : 0.92 }}
          >
            <div className="aspect-[4/3]">
              {peekDevice ? (
                <DeviceImage
                  src={optimizeImage(peekDevice.Images?.[0], 420)}
                  alt=""
                  label={peekDevice.DeviceName}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
            <div className="px-3 py-2">
              <p className="truncate text-sm font-semibold tracking-[-0.01em]">{peekDevice?.DeviceName}</p>
              <p className="text-[13px] text-black/60">
                {peekDevice ? Number(peekDevice.Price).toLocaleString("en-US", { style: "currency", currency: "USD" }) : ""}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-4 max-w-[62ch] text-[clamp(1.05rem,1.9vw,1.75rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-black/50 sm:mt-5">
          Rated <mark className="rounded-md bg-signal px-1.5 text-black">4.9 / 5</mark> across{" "}
          <mark className="rounded-md bg-signal px-1.5 text-black">10k+ verified reviews</mark>. Named{" "}
          <span className="text-black">Best Tech Retailer</span> in 2025. Home to a{" "}
          <mark className="rounded-md bg-signal px-1.5 text-black">500k+</mark> community, and still growing.
        </p>
      </div>
    </section>
  )
}
