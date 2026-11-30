import { useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties, KeyboardEvent } from "react"
import { Link, useParams } from "react-router-dom"
import { useSelector } from "react-redux"
import { ArrowLeft, Check, Plus } from "lucide-react"
import type { RootState } from "@/state/store"
import { useCartWishlist } from "@/hooks/useCartWishlist"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "./DeviceImage"
import "./landing.css"

type Device = RootState["device"]["devices"][number]

interface BrandGroup {
  brand: string
  /** Every device the brand has on the shelf. */
  devices: Device[]
  /** The devices to show right now (all of them, or only the ones matching the search). */
  shown: Device[]
}

const money = (value: number) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

const pad = (n: number) => String(n).padStart(2, "0")

/** React 18 does not type `inert`; this takes the hidden bars out of the tab order and a11y tree. */
const inertWhen = (condition: boolean) =>
  (condition ? { inert: "" } : {}) as Record<string, string>

/** Fan cards stack leftwards from the + at the bar's right end: later cards sit nearer the + and on top. */
function fanStyle(index: number, count: number): CSSProperties {
  const mid = (count - 1) / 2
  return {
    "--i": index,
    "--n": index - (count - 1),
    "--ay": Math.abs(index - mid),
    "--r": `${(index - mid) * 6}deg`,
    zIndex: index + 1,
  } as CSSProperties
}

interface BrandIndexProps {
  /** Live filter from the search field above. */
  query: string
}

export function BrandIndex({ query }: BrandIndexProps) {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`

  const devices = useSelector((state: RootState) => state.device.devices)
  const devicesLoading = useSelector((state: RootState) => state.device.isLoading)
  const devicesFetched = useSelector((state: RootState) => state.device.hasFetched)
  const { addToCart, cartQuantity } = useCartWishlist()

  // Two columns on wide screens, and on short ones where 13 single-column bars could not fit.
  const twoColumns = useMediaQuery("(min-width: 640px), (max-height: 740px)")
  const [openBrand, setOpenBrand] = useState<string | null>(null)
  const [settled, setSettled] = useState(false)
  const triggers = useRef(new Map<string, HTMLButtonElement>())
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnFocusTo = useRef<string | null>(null)

  // Brands ordered by how much they stock; ties alphabetical.
  const groups = useMemo<BrandGroup[]>(() => {
    const byBrand = new Map<string, Device[]>()
    for (const device of Array.isArray(devices) ? devices : []) {
      const list = byBrand.get(device.Brand) ?? []
      list.push(device)
      byBrand.set(device.Brand, list)
    }
    return [...byBrand.entries()]
      .map(([brand, list]) => ({ brand, devices: list, shown: list }))
      .sort((a, b) => b.devices.length - a.devices.length || a.brand.localeCompare(b.brand))
  }, [devices])

  const needle = query.trim().toLowerCase()
  const visible = useMemo<BrandGroup[]>(() => {
    if (!needle) return groups
    return groups.flatMap((group) => {
      if (group.brand.toLowerCase().includes(needle)) return [group]
      const shown = group.devices.filter((d) => d.DeviceName.toLowerCase().includes(needle))
      return shown.length > 0 ? [{ ...group, shown }] : []
    })
  }, [groups, needle])

  const shelf = visible.find((group) => group.brand === openBrand) ?? null

  // The entrance plays once; later renders just appear.
  useEffect(() => {
    if (!devicesFetched) return
    const timer = window.setTimeout(() => setSettled(true), 1500)
    return () => window.clearTimeout(timer)
  }, [devicesFetched])

  // Escape leaves a shelf; focus moves into it on open and back to its bar on close.
  useEffect(() => {
    if (!shelf) return
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (event: globalThis.KeyboardEvent) => {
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

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    const row = event.currentTarget.closest("li")
    const sibling = event.key === "ArrowDown" ? row?.nextElementSibling : row?.previousElementSibling
    sibling?.querySelector<HTMLButtonElement>("button[data-trigger]")?.focus()
  }

  const cols = twoColumns ? 2 : 1
  const rows = Math.max(1, Math.ceil(visible.length / cols))
  // Row height is fixed to a number of slots, so a short filtered list does not stretch its bars.
  const slots = Math.max(rows, twoColumns ? 7 : 13)
  const gridStyle = { "--cols": cols, "--rows": rows, "--slots": slots } as CSSProperties
  const totalShown = visible.reduce((sum, group) => sum + group.shown.length, 0)

  /* ---------------------------------------------------------------- loading */
  if (!devicesFetched || devicesLoading) {
    const skeletonStyle = {
      "--cols": cols,
      "--rows": Math.ceil(13 / cols),
      "--slots": twoColumns ? 7 : 13,
    } as CSSProperties
    return (
      <div aria-busy="true" aria-label="Loading the catalogue">
        <div className="pb-3 text-sm text-transparent" aria-hidden="true">
          .
        </div>
        <div className="bi-grid" style={skeletonStyle}>
          {[62, 48, 54, 40, 58, 44, 50, 66, 42, 56, 46, 60, 38].map((width, i) => (
            <div key={i} className="flex items-center border-t border-black/15">
              <div
                className="h-[55%] animate-pulse rounded-full bg-black/[0.06]"
                style={{ width: `${width}%`, animationDelay: `${i * 70}ms` }}
              />
            </div>
          ))}
        </div>
      </div>
    )
  }

  /* ----------------------------------------------------------------- empty */
  if (groups.length === 0) {
    return (
      <div className="border-t border-black/15 py-16">
        <p className="font-display text-3xl font-semibold tracking-[-0.035em]">The shelf is empty right now.</p>
        <p className="mt-2 text-black/60">New devices are added regularly. Check back soon.</p>
      </div>
    )
  }

  /* ------------------------------------------------------------- no matches */
  if (visible.length === 0) {
    return (
      <div className="border-t border-black/15 py-16" role="status">
        <p className="font-display text-3xl font-semibold tracking-[-0.035em]">
          Nothing on the shelf matches &ldquo;{query.trim()}&rdquo;.
        </p>
        <p className="mt-2 text-black/60">Try a brand like Apple or Sony, or a device name.</p>
      </div>
    )
  }

  return (
    <>
      {/* ---------------------------------------------------------------- bars */}
      <div className={shelf ? "hidden" : "bi-index-return"} {...inertWhen(shelf !== null)}>
        <div className="flex items-baseline justify-between pb-3 text-sm text-black/60">
          <span>Brand</span>
          <span className="tabular-nums" aria-live="polite">
            {totalShown} {totalShown === 1 ? "device" : "devices"}
            {needle ? ` · ${visible.length} ${visible.length === 1 ? "brand" : "brands"}` : ` · ${groups.length} brands`}
          </span>
        </div>

        <ul className="bi-grid" style={gridStyle}>
          {visible.map((group, index) => {
            const columnEnd = index % rows === rows - 1 || index === visible.length - 1
            const fan = group.shown.slice(0, 4)

            return (
              <li
                key={group.brand}
                className="bi-row relative border-t border-black/15 data-[end=true]:border-b"
                data-end={columnEnd}
                data-enter={!settled && index < 14}
                style={{ "--i": index } as CSSProperties}
              >
                <button
                  type="button"
                  data-trigger
                  ref={(node) => {
                    if (node) triggers.current.set(group.brand, node)
                    else triggers.current.delete(group.brand)
                  }}
                  onClick={() => openShelf(group.brand)}
                  onKeyDown={onTriggerKeyDown}
                  className="flex h-full w-full items-center justify-between gap-4 text-left"
                >
                  <span className="bi-name font-display font-semibold leading-none tracking-[-0.04em]">
                    {group.brand}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="bi-count font-display text-[clamp(0.95rem,1.3vw,1.25rem)] tabular-nums text-black/60">
                      {pad(group.shown.length)}
                    </span>
                    <Plus className="bi-plus h-5 w-5 text-black/60 sm:h-6 sm:w-6" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                </button>

                {/* Hover preview: a pointer-only flourish by the +; the shelf is the real interaction. */}
                <div className="bi-fan" aria-hidden="true">
                  {fan.map((device, i) => (
                    <div key={device.DeviceId} className="bi-fan-card" style={fanStyle(i, fan.length)}>
                      <DeviceImage
                        src={optimizeImage(device.Images?.[0], 300)}
                        alt=""
                        label={device.DeviceName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      {/* --------------------------------------------------------------- shelf */}
      {shelf && (
        <section className="bi-shelf" aria-label={`${shelf.brand} devices`}>
          <div className="flex items-center justify-between gap-4 border-t border-black/15 pt-3">
            <div className="flex items-baseline gap-4">
              <h2 className="font-display text-[clamp(2.25rem,5.2vw,4.5rem)] font-semibold leading-none tracking-[-0.04em] text-signal">
                {shelf.brand}
              </h2>
              <span className="text-sm tabular-nums text-black/60">
                {shelf.shown.length} {shelf.shown.length === 1 ? "device" : "devices"}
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

          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 pt-5 sm:grid-cols-3 lg:grid-cols-5">
            {shelf.shown.map((device) => {
              const inBag = cartQuantity(device.DeviceId)
              const lowStock = device.Quantity > 0 && device.Quantity <= 5
              const soldOut = device.Quantity <= 0
              const path = `${base}/Device/${device.DeviceId}`

              return (
                <li key={device.DeviceId} className="flex flex-col">
                  <Link
                    to={path}
                    className="block aspect-[5/4] overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06]"
                  >
                    <DeviceImage
                      src={optimizeImage(device.Images?.[0], 560)}
                      alt={device.DeviceName}
                      label={device.DeviceName}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="mt-3 flex items-start justify-between gap-3">
                    <Link
                      to={path}
                      className="text-[15px] font-semibold leading-snug tracking-[-0.01em] hover:text-signal-ink"
                    >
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
                        ? "bg-signal-wash text-signal-ink ring-1 ring-inset ring-signal/40 hover:bg-white"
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
