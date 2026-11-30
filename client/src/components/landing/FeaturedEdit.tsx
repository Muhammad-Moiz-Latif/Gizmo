import { useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useSelector } from "react-redux"
import { ArrowUpRight, Check, Heart, Star } from "lucide-react"
import type { RootState } from "@/state/store"
import { useCartWishlist } from "@/hooks/useCartWishlist"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "./DeviceImage"
import { pickDealDevice } from "./dealDevice"
import { SectionHeading } from "./SectionHeading"

type Device = RootState["device"]["devices"][number]

const money = (value: number) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

/** Details + actions for the featured device, shared by the desktop panel and the mobile card. */
function FeaturedActions({ device, tone }: { device: Device; tone: "light" | "dark" }) {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
  const { addToCart, cartQuantity } = useCartWishlist()
  const inBag = cartQuantity(device.DeviceId)
  const onDark = tone === "dark"

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => addToCart(device.DeviceId)}
        className={`flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] ${
          inBag > 0
            ? onDark
              ? "bg-white/15 text-white ring-1 ring-inset ring-white/30"
              : "bg-signal-wash text-signal-ink ring-1 ring-inset ring-signal-ink/40"
            : onDark
              ? "bg-white text-black [@media(hover:hover)]:hover:bg-signal"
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
      <Link
        to={`${base}/Device/${device.DeviceId}`}
        className={`flex h-12 items-center gap-1.5 px-2 text-sm font-semibold transition-colors duration-150 ${
          onDark ? "text-white/80 hover:text-signal" : "text-black/70 hover:text-signal-ink"
        }`}
      >
        View product
        <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
      </Link>
    </div>
  )
}

function WishlistButton({ deviceId, name }: { deviceId: string; name: string }) {
  const { isWishlisted, toggleWishlist } = useCartWishlist()
  const saved = isWishlisted(deviceId)
  return (
    <button
      type="button"
      onClick={() => toggleWishlist(deviceId)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-black transition-[transform,background-color] duration-150 ease-out-strong active:scale-95 [@media(hover:hover)]:hover:bg-white"
    >
      <Heart
        className={`h-[18px] w-[18px] transition-colors duration-150 ${saved ? "fill-black text-black" : ""}`}
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </button>
  )
}

/**
 * "The edit": one featured device per brand (up to five). On wide screens the panels form
 * an accordion where the chosen one opens; on small screens they scroll sideways.
 */
export function FeaturedEdit() {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
  const devices = useSelector((state: RootState) => state.device.devices)
  const loading = useSelector((state: RootState) => state.device.isLoading)
  const fetched = useSelector((state: RootState) => state.device.hasFetched)
  const wide = useMediaQuery("(min-width: 768px)")
  const [active, setActive] = useState(0)

  const featured = useMemo(() => {
    const seen = new Set<string>()
    const picks: Device[] = []
    // The deal already has its own section, so the edit never repeats that device.
    const dealId = pickDealDevice(devices)?.DeviceId
    for (const device of Array.isArray(devices) ? devices : []) {
      if (picks.length >= 5) break
      if (device.DeviceId === dealId) continue
      if (!seen.has(device.Brand)) {
        seen.add(device.Brand)
        picks.push(device)
      }
    }
    return picks
  }, [devices])

  const showSkeleton = loading || !fetched

  return (
    <section className="flex h-[100svh] min-h-[36rem] flex-col bg-white pb-4 pt-[5.5rem] font-display text-[var(--ink)] sm:pb-6 sm:pt-[6rem]">
      <div className="mx-auto flex min-h-0 w-full max-w-[1500px] flex-1 flex-col px-4 sm:px-8 lg:px-12">
        <SectionHeading
          title="The edit."
          italic="Selected for you."
          action={
            <Link
              to={`${base}/Category/all`}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 ring-inset ring-black/15 transition-[transform,background-color,box-shadow] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-signal [@media(hover:hover)]:hover:ring-signal"
            >
              Shop all
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          }
        >
          A considered collection of standout technology, chosen for people who appreciate the little details.
        </SectionHeading>

        {showSkeleton ? (
          <div className="mt-4 flex min-h-0 flex-1 gap-3 sm:mt-6" aria-busy="true">
            {[5, 1, 1, 1, 1].map((grow, i) => (
              <div
                key={i}
                className="animate-pulse rounded-[1.75rem] bg-black/[0.06]"
                style={{ flexGrow: grow, flexBasis: 0, animationDelay: `${i * 90}ms` }}
              />
            ))}
          </div>
        ) : featured.length === 0 ? null : wide ? (
          <div className="mt-4 flex min-h-0 flex-1 gap-3 sm:mt-6">
            {featured.map((device, index) => {
              const open = index === active
              return (
                <article
                  key={device.DeviceId}
                  aria-label={device.DeviceName}
                  className="group relative isolate min-w-0 overflow-hidden rounded-[1.75rem] bg-black text-white"
                  style={{
                    flex: `${open ? 5 : 1} 1 0%`,
                    transition: "flex-grow 480ms var(--ease-out)",
                  }}
                >
                  <DeviceImage
                    src={optimizeImage(device.Images?.[0], 1100, { resize: true })}
                    alt=""
                    label={device.DeviceName}
                    fallbackClassName="bg-gradient-to-br from-neutral-700 to-neutral-900 text-white/25"
                    className={`absolute inset-0 -z-10 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out-strong ${
                      open
                        ? "scale-100 opacity-100 [@media(hover:hover)]:group-hover:scale-[1.06]"
                        : "scale-[1.06] opacity-55 [@media(hover:hover)]:group-hover:scale-[1.12] [@media(hover:hover)]:group-hover:opacity-90"
                    }`}
                  />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/15 to-black/0" />

                  {open ? (
                    <div className="flex h-full flex-col justify-between p-6 sm:p-8">
                      <div className="flex items-start justify-between gap-4">
                        <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2 text-xs font-semibold text-black">
                          <Star className="h-3.5 w-3.5 fill-black" strokeWidth={0} aria-hidden="true" />
                          Editor rated
                        </span>
                        <WishlistButton deviceId={device.DeviceId} name={device.DeviceName} />
                      </div>
                      <div>
                        <p className="text-sm text-white/70">{device.Brand}</p>
                        <h3 className="mt-1 max-w-[14ch] text-balance text-[clamp(2rem,3.6vw,3.5rem)] font-semibold leading-[1] tracking-[-0.035em]">
                          {device.DeviceName}
                        </h3>
                        <p className="mt-3 text-xl font-medium">{money(device.Price)}</p>
                        <div className="mt-6">
                          <FeaturedActions device={device} tone="dark" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActive(index)}
                      aria-label={`Show ${device.DeviceName}`}
                      className="flex h-full w-full flex-col items-start justify-between p-5 text-left"
                    >
                      <span
                        className="text-lg font-semibold tracking-[-0.02em] [writing-mode:vertical-rl]"
                        aria-hidden="true"
                      >
                        {device.Brand}
                      </span>
                      <span className="text-sm font-medium text-white/85">{money(device.Price)}</span>
                    </button>
                  )}
                </article>
              )
            })}
          </div>
        ) : (
          <ul className="-mx-4 mt-4 flex min-h-0 flex-1 snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 [scrollbar-width:none]">
            {featured.map((device) => (
              <li key={device.DeviceId} className="flex h-full w-[82%] shrink-0 snap-start flex-col">
                <div className="relative min-h-0 flex-1 overflow-hidden rounded-[1.5rem] bg-black/[0.05]">
                  <DeviceImage
                    src={optimizeImage(device.Images?.[0], 800, { resize: true })}
                    alt={device.DeviceName}
                    label={device.DeviceName}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute right-3 top-3">
                    <WishlistButton deviceId={device.DeviceId} name={device.DeviceName} />
                  </div>
                </div>
                <p className="mt-3 text-sm text-black/60">{device.Brand}</p>
                <h3 className="truncate text-xl font-semibold tracking-[-0.025em]">{device.DeviceName}</h3>
                <p className="mb-2 font-medium">{money(device.Price)}</p>
                <FeaturedActions device={device} tone="light" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
