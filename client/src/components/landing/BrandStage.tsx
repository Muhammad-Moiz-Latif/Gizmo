import { useEffect, useMemo, useRef, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useSelector } from "react-redux"
import { ArrowLeft, ArrowUpRight, Check, Plus } from "lucide-react"
import type { RootState } from "@/state/store"
import { useCartWishlist } from "@/hooks/useCartWishlist"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "./DeviceImage"
import "./landing.css"

type Device = RootState["device"]["devices"][number]

/** How many brands the hero features. The rest stay one click away in the shop. */
const FEATURED = 8

interface BrandGroup {
  brand: string
  devices: Device[]
}

const money = (value: number) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

const pad = (n: number) => String(n).padStart(2, "0")

const inertWhen = (condition: boolean) => (condition ? { inert: "" } : {}) as Record<string, string>

/**
 * The hero's working part: a handful of featured brands set as big bars either side of one
 * large product. At rest it walks through the brands by itself (the lit bar and the product
 * move together, which is the explanation); pointing at a bar takes over and fans out that
 * brand's other photos behind the product. Click, tap or Enter opens the brand's shelf in
 * place, so the hero never grows however many brands the catalogue holds.
 */
export function BrandStage() {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
  const devices = useSelector((state: RootState) => state.device.devices)
  const devicesLoading = useSelector((state: RootState) => state.device.isLoading)
  const devicesFetched = useSelector((state: RootState) => state.device.hasFetched)
  const { addToCart, cartQuantity } = useCartWishlist()

  const wide = useMediaQuery("(min-width: 1024px)")
  const [hover, setHover] = useState<string | null>(null)
  const [cycle, setCycle] = useState(0)
  const [openBrand, setOpenBrand] = useState<string | null>(null)
  const [bad, setBad] = useState<Set<string>>(new Set())
  const triggers = useRef(new Map<string, HTMLButtonElement>())
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnFocusTo = useRef<string | null>(null)

  // Deepest shelves first; ties alphabetical. Only the first FEATURED are cherry-picked for the hero.
  const featured = useMemo<BrandGroup[]>(() => {
    const byBrand = new Map<string, Device[]>()
    for (const device of Array.isArray(devices) ? devices : []) {
      const list = byBrand.get(device.Brand) ?? []
      list.push(device)
      byBrand.set(device.Brand, list)
    }
    return [...byBrand.entries()]
      .map(([brand, list]) => ({ brand, devices: list }))
      .sort((a, b) => b.devices.length - a.devices.length || a.brand.localeCompare(b.brand))
      .slice(0, FEATURED)
  }, [devices])

  // Third-party photos sometimes die; probe the featured ones so the stage never shows a hole.
  useEffect(() => {
    featured.forEach((group) =>
      group.devices.forEach((device) => {
        const src = optimizeImage(device.Images?.[0], 120)
        if (!src) return
        const probe = new Image()
        probe.onerror = () => setBad((prev) => new Set(prev).add(device.DeviceId))
        probe.src = src
      })
    )
  }, [featured])

  const goodDevices = (group: BrandGroup) => group.devices.filter((d) => !bad.has(d.DeviceId) && d.Images?.[0])

  // Brands with at least one live photo are the ones the cycle can land on.
  const cyclable = useMemo(() => featured.filter((g) => goodDevices(g).length > 0), [featured, bad]) // eslint-disable-line react-hooks/exhaustive-deps

  const steering = hover !== null || openBrand !== null
  useEffect(() => {
    if (steering || cyclable.length < 2) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => setCycle((n) => (n + 1) % cyclable.length), 4200)
    return () => window.clearInterval(timer)
  }, [steering, cyclable.length])

  const restBrand = cyclable.length > 0 ? cyclable[cycle % cyclable.length].brand : null
  const activeBrand = openBrand ?? hover ?? restBrand
  const activeGroup = featured.find((g) => g.brand === activeBrand) ?? null
  const shelf = featured.find((g) => g.brand === openBrand) ?? null

  const stageDevices = activeGroup ? goodDevices(activeGroup) : []
  const main = stageDevices[0] ?? activeGroup?.devices[0] ?? null
  const fan = stageDevices.slice(1, 4)

  // Escape leaves a shelf; focus moves into it on open and back to its bar on close.
  useEffect(() => {
    if (!shelf) return
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenBrand(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [shelf])

  useEffect(() => {
    if (shelf || !returnFocusTo.current) return
    triggers.current.get(returnFocusTo.current)?.focus({ preventScroll: true })
    returnFocusTo.current = null
  }, [shelf])

  const openShelf = (brand: string) => {
    returnFocusTo.current = brand
    setOpenBrand(brand)
  }

  const half = Math.ceil(featured.length / 2)
  const left = featured.slice(0, half)
  const right = featured.slice(half)

  /* ---------------------------------------------------------------- loading */
  if (!devicesFetched || devicesLoading) {
    return (
      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[1fr_1.3fr_1fr] lg:gap-12" aria-busy="true" aria-label="Loading the catalogue">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`animate-pulse rounded-[1.75rem] bg-black/[0.05] ${i !== 1 ? "hidden lg:block" : ""}`}
            style={{ animationDelay: `${i * 90}ms` }}
          />
        ))}
      </div>
    )
  }

  if (featured.length === 0) {
    return (
      <div className="flex flex-1 flex-col justify-center border-t border-black/15">
        <p className="font-display text-3xl font-semibold tracking-[-0.035em]">The shelf is empty right now.</p>
        <p className="mt-2 text-black/60">New devices are added regularly. Check back soon.</p>
      </div>
    )
  }

  const bar = (group: BrandGroup, index: number, side: "left" | "right") => {
    const lit = group.brand === activeBrand
    return (
      <li
        key={group.brand}
        className="bs-row relative min-h-0 flex-1 border-t border-black/15 last:border-b"
        data-enter="true"
        style={{ "--i": index } as React.CSSProperties}
        onMouseEnter={() => setHover(group.brand)}
        onMouseLeave={() => setHover(null)}
        onFocus={() => setHover(group.brand)}
        onBlur={() => setHover(null)}
      >
        <button
          type="button"
          data-trigger
          data-lit={lit}
          data-side={side}
          ref={(node) => {
            if (node) triggers.current.set(group.brand, node)
            else triggers.current.delete(group.brand)
          }}
          onClick={() => openShelf(group.brand)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
            event.preventDefault()
            const row = event.currentTarget.closest("li")
            const sibling = event.key === "ArrowDown" ? row?.nextElementSibling : row?.previousElementSibling
            sibling?.querySelector<HTMLButtonElement>("button[data-trigger]")?.focus()
          }}
          className="bs-bar flex h-full w-full items-center justify-between gap-3 text-left"
        >
          <span className="bs-name font-display font-semibold leading-none tracking-[-0.04em]">{group.brand}</span>
          <span className="flex items-center gap-2.5">
            <span className="font-display text-[clamp(0.9rem,1.1vw,1.1rem)] tabular-nums text-black/60">
              {pad(group.devices.length)}
            </span>
            <Plus className="h-5 w-5 text-black/60" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </button>
      </li>
    )
  }

  return (
    <>
      {/* ---------------------------------------------------------------- stage */}
      <div
        className={`${shelf ? "hidden" : "grid"} min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[1fr_1.3fr_1fr] lg:gap-14`}
        {...inertWhen(shelf !== null)}
      >
        {wide ? (
          <ul className="bs-list flex min-h-0 flex-col">{left.map((g, i) => bar(g, i, "left"))}</ul>
        ) : (
          <ul className="bs-list grid min-h-0 grid-cols-2 gap-x-6" style={{ gridTemplateRows: `repeat(${half}, minmax(0, 1fr))`, gridAutoFlow: "column" }}>
            {featured.map((g, i) => bar(g, i, i < half ? "left" : "right"))}
          </ul>
        )}

        {/* centre: one large product, the other photos of the same brand fan out behind it */}
        <div className={`bs-wrap relative min-h-0 ${wide ? "block" : "hidden"}`} data-fan={hover !== null}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 select-none text-center font-display text-[clamp(8rem,17vw,17rem)] font-semibold leading-none tracking-[-0.06em] text-black/[0.04]"
          >
            GIZMO
          </div>

          {fan.map((device, k) => (
            <div key={device.DeviceId} className="bs-fan" data-k={k} aria-hidden="true">
              <DeviceImage
                src={optimizeImage(device.Images?.[0], 360)}
                alt=""
                label={device.DeviceName}
                className="h-full w-full object-cover"
              />
            </div>
          ))}

          {main && (
            <Link
              to={`${base}/Device/${main.DeviceId}`}
              aria-label={`${main.Brand} ${main.DeviceName}, ${money(main.Price)}. View product`}
              className="group absolute inset-0 isolate z-[1] block overflow-hidden rounded-[2rem] bg-black text-white"
            >
              <div key={main.DeviceId} className="bs-in absolute inset-0 -z-10">
                <DeviceImage
                  src={optimizeImage(main.Images?.[0], 900, { resize: true })}
                  alt=""
                  label={main.DeviceName}
                  eager
                  fallbackClassName="bg-gradient-to-br from-neutral-700 to-neutral-900 text-white/25"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out-strong [@media(hover:hover)]:group-hover:scale-[1.04]"
                />
              </div>
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/30 to-black/0" />

              <div key={`${main.DeviceId}-caption`} className="bs-in absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                <div className="min-w-0">
                  <p className="text-sm text-white/75">
                    {main.Brand} · {main.Condition}
                  </p>
                  <h2 className="truncate text-[clamp(1.3rem,2vw,2rem)] font-semibold leading-tight tracking-[-0.03em]">
                    {main.DeviceName}
                  </h2>
                  <p className="mt-0.5 text-lg font-medium">{money(main.Price)}</p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-black transition-[background-color,transform] duration-200 ease-out-strong group-active:scale-95 [@media(hover:hover)]:group-hover:bg-signal">
                  <ArrowUpRight className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                </span>
              </div>
            </Link>
          )}
        </div>

        {wide && <ul className="bs-list flex min-h-0 flex-col">{right.map((g, i) => bar(g, left.length + i, "right"))}</ul>}
      </div>

      {/* --------------------------------------------------------------- shelf */}
      {shelf && (
        <section className="bs-shelf flex min-h-0 flex-1 flex-col" aria-label={`${shelf.brand} devices`}>
          <div className="flex items-center justify-between gap-4 border-t border-black/15 pt-3">
            <div className="flex items-baseline gap-4">
              <h2 className="font-display text-[clamp(2rem,4.4vw,3.75rem)] font-semibold leading-none tracking-[-0.04em]">
                <span className="box-decoration-clone rounded-lg bg-signal px-2">{shelf.brand}</span>
              </h2>
              <span className="text-sm tabular-nums text-black/60">
                {shelf.devices.length} {shelf.devices.length === 1 ? "device" : "devices"}
              </span>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpenBrand(null)}
              className="flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 ring-inset ring-black/15 transition-[transform,background-color,color,box-shadow] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              All brands
            </button>
          </div>

          <ul className="grid min-h-0 flex-1 grid-cols-2 content-start gap-x-4 gap-y-5 overflow-y-auto pt-4 sm:grid-cols-3 lg:grid-cols-5 lg:overflow-visible">
            {shelf.devices.map((device) => {
              const inBag = cartQuantity(device.DeviceId)
              const lowStock = device.Quantity > 0 && device.Quantity <= 5
              const soldOut = device.Quantity <= 0
              const path = `${base}/Device/${device.DeviceId}`
              return (
                <li key={device.DeviceId} className="flex flex-col">
                  <Link
                    to={path}
                    className="group block aspect-[5/4] overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06] lg:aspect-[4/3]"
                  >
                    <DeviceImage
                      src={optimizeImage(device.Images?.[0], 560)}
                      alt={device.DeviceName}
                      label={device.DeviceName}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out-strong [@media(hover:hover)]:group-hover:scale-[1.05]"
                    />
                  </Link>
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <Link to={path} className="text-[15px] font-semibold leading-snug tracking-[-0.01em] hover:text-signal-ink">
                      {device.DeviceName}
                    </Link>
                    <span className="shrink-0 text-[15px] font-medium">{money(device.Price)}</span>
                  </div>
                  <p className="mt-0.5 text-[13px] text-black/60">
                    {device.Condition}
                    {lowStock && <span className="text-signal-ink"> · {device.Quantity} left</span>}
                    {soldOut && <span> · Sold out</span>}
                  </p>
                  <button
                    type="button"
                    disabled={soldOut}
                    onClick={() => addToCart(device.DeviceId)}
                    className={`mt-3 flex h-11 items-center justify-center gap-2 rounded-full text-[13px] font-semibold transition-[transform,background-color,color,box-shadow] duration-150 ease-out-strong active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 ${
                      inBag > 0
                        ? "bg-signal-wash text-signal-ink ring-1 ring-inset ring-signal-ink/40 hover:bg-white"
                        : "bg-black text-white [@media(hover:hover)]:hover:bg-signal [@media(hover:hover)]:hover:text-black"
                    }`}
                  >
                    {inBag > 0 ? (
                      <>
                        <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                        In bag{inBag > 1 ? ` · ${inBag}` : ""}
                      </>
                    ) : (
                      "Add to bag"
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </>
  )
}
