import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, ArrowRight, Check, Heart, Minus, Plus } from "lucide-react"
import type { AppDispatch, RootState } from "../state/store"
import { updateCartAsync } from "../state/features/cartSlice"
import { updateLocalCart, updateLocalCartItem } from "@/state/features/localcartSlice"
import { useCartWishlist } from "@/hooks/useCartWishlist"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "../components/landing/DeviceImage"
import { ProductDetailSkeleton } from "../components/ProductDetailSkeleton"

const money = (value: number) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

const specValue = (value: unknown): string => {
  if (Array.isArray(value)) return value.join(", ")
  if (value !== null && typeof value === "object") return JSON.stringify(value)
  return String(value ?? "")
}

/** One ruled row: label on the left, value on the right. */
function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="break-inside-avoid flex items-baseline justify-between gap-6 border-t border-black/15 py-3.5 last:border-b">
      <dt className="text-[15px] text-black/60">{label}</dt>
      <dd className="min-w-0 text-right text-[15px] font-medium">{children}</dd>
    </div>
  )
}

export const ProductPage: React.FC = () => {
  const { DeviceId, UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
  const dispatch = useDispatch<AppDispatch>()

  const devices = useSelector((state: RootState) => state.device.devices)
  const devicesLoading = useSelector((state: RootState) => state.device.isLoading)
  const devicesFetched = useSelector((state: RootState) => state.device.hasFetched)
  const categories = useSelector((state: RootState) => state.category.categories)
  const cart = useSelector((state: RootState) => state.cart.list)
  const localCart = useSelector((state: RootState) => state.localCart.list)
  const { isWishlisted, toggleWishlist, addToCart, cartQuantity } = useCartWishlist()

  const device = (Array.isArray(devices) ? devices : []).find((d) => d.DeviceId === DeviceId)
  const [index, setIndex] = useState(0)
  const [activeSpec, setActiveSpec] = useState<string | null>(null)

  useEffect(() => {
    window.scroll(0, 0)
    setIndex(0)
    setActiveSpec(null)
  }, [DeviceId])

  const groupedSpecs = useMemo(() => {
    const out: Record<string, { key: string; value: unknown }[]> = {}
    for (const [key, value] of Object.entries((device?.Specifications ?? {}) as Record<string, unknown>)) {
      const group = key.includes("_") ? key.split("_")[0] : "General"
      ;(out[group] ??= []).push({ key, value })
    }
    return out
  }, [device])

  if (!device) {
    if (devicesLoading || !devicesFetched) return <ProductDetailSkeleton />
    return (
      <div className="bg-[var(--paper)] px-4 pb-24 pt-[7rem] font-display text-[var(--ink)] sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1500px]">
          <h1 className="text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
            Device not found <span className="font-normal italic text-black/50">on this shelf.</span>
          </h1>
          <p className="mt-4 text-black/60">This listing may have been removed, or the link is incorrect.</p>
          <Link
            to={`${base}/Category/all`}
            className="mt-6 flex h-12 w-fit items-center rounded-full bg-signal px-6 text-sm font-semibold text-black"
          >
            Back to the shop
          </Link>
        </div>
      </div>
    )
  }

  const images = device.Images?.length ? device.Images : []
  const many = images.length > 1
  const go = (step: number) => setIndex((i) => (i + step + images.length) % images.length)

  const categoryId = (device as { categoryid?: string }).categoryid
  const category = (Array.isArray(categories) ? categories : []).find(
    (c) => (c as { CategoryId?: string }).CategoryId === categoryId
  ) as { CategoryId: string; CategoryName: string } | undefined

  const quantity = cartQuantity(device.DeviceId)
  const saved = isWishlisted(device.DeviceId)
  const soldOut = device.Quantity <= 0
  const lowStock = device.Quantity > 0 && device.Quantity <= 5

  /** Moves the quantity of this device already in the bag up or down by one. */
  const changeQuantity = (delta: 1 | -1) => {
    if (UserId === undefined) {
      const item = localCart.find((entry) => entry.deviceId === device.DeviceId)
      if (!item) return
      dispatch(updateLocalCartItem({ deviceId: device.DeviceId, quantity: item.quantity + delta }))
      dispatch(updateLocalCart())
    } else {
      const item = cart.find((entry) => entry.DeviceId === device.DeviceId)
      if (!item) return
      dispatch(updateCartAsync({ UserId, Quantity: item.Quantity + delta, DeviceId: device.DeviceId }))
    }
  }

  const round =
    "flex h-12 w-12 items-center justify-center rounded-full ring-1 ring-inset ring-black/15 transition-[transform,background-color,color,box-shadow] duration-150 ease-out-strong active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white disabled:[@media(hover:hover)]:hover:bg-transparent disabled:[@media(hover:hover)]:hover:text-black"

  const specPill = (active: boolean) =>
    `flex h-11 shrink-0 items-center rounded-full px-5 text-sm font-semibold transition-[transform,background-color,color,box-shadow] duration-150 ease-out-strong active:scale-[0.97] ${
      active
        ? "bg-signal text-black"
        : "text-black/70 ring-1 ring-inset ring-black/15 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white [@media(hover:hover)]:hover:ring-black"
    }`

  return (
    <div className="bg-[var(--paper)] pb-24 pt-[6.5rem] font-display text-[var(--ink)] sm:pt-[7rem]">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12">
        {/* ------------------------------------------------------- breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-black/60">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li>
              <Link to={`${base}/Category/all`} className="underline-offset-4 hover:text-black hover:underline">
                Shop
              </Link>
            </li>
            {category && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    to={`${base}/Category/${category.CategoryId}`}
                    className="underline-offset-4 hover:text-black hover:underline"
                  >
                    {category.CategoryName}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-black">
              {device.DeviceName}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          {/* ---------------------------------------------------------- gallery */}
          <div
            onKeyDown={(event) => {
              if (!many) return
              if (event.key === "ArrowRight") go(1)
              if (event.key === "ArrowLeft") go(-1)
            }}
          >
            <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-white ring-1 ring-black/[0.06]">
              {images.length > 0 ? (
                <motion.div
                  key={`${device.DeviceId}-${index}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                  className="absolute inset-0"
                >
                  <DeviceImage
                    src={optimizeImage(images[index], 1100, { resize: true })}
                    alt={device.DeviceName}
                    label={device.DeviceName}
                    eager
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              ) : (
                <DeviceImage alt={device.DeviceName} label={device.DeviceName} className="h-full w-full" />
              )}

              {many && (
                <>
                  <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${round} absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 ring-0`}>
                    <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${round} absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 ring-0`}>
                    <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <p className="absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium tabular-nums">
                    {index + 1} / {images.length}
                  </p>
                </>
              )}
            </div>

            {many && (
              <ul className="mt-4 flex gap-3 overflow-x-auto py-1">
                {images.map((src, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Show photo ${i + 1}`}
                      aria-current={i === index}
                      className={`block h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-2xl bg-white transition-[opacity,box-shadow] duration-200 ease-out-strong ${
                        i === index
                          ? "ring-2 ring-black ring-offset-2 ring-offset-[var(--paper)]"
                          : "opacity-60 ring-1 ring-black/10 [@media(hover:hover)]:hover:opacity-100"
                      }`}
                    >
                      <DeviceImage
                        src={optimizeImage(src, 200, { resize: true })}
                        alt=""
                        label={device.DeviceName}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* ------------------------------------------------------- purchase */}
          <div className="min-w-0">
            <p className="text-[15px] text-black/60">{device.Brand}</p>
            <h1 className="mt-1 text-balance text-[clamp(2.2rem,4.6vw,4rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
              {device.DeviceName}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <p className="text-[clamp(2rem,3.4vw,2.75rem)] font-semibold leading-none tracking-[-0.035em]">
                {money(device.Price)}
              </p>
              <p className="flex items-center gap-2 text-[15px] font-medium">
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full ring-1 ring-black/20 ${soldOut ? "bg-transparent" : "bg-signal"}`}
                />
                {soldOut ? "Sold out" : lowStock ? `Only ${device.Quantity} left` : "In stock"}
              </p>
            </div>

            <p className="mt-5 max-w-[60ch] text-[15px] leading-7 text-black/70">{device.Description}</p>

            <dl className="mt-6">
              <Fact label="Condition">{device.Condition}</Fact>
              <Fact label="Model">{device.Model}</Fact>
              <Fact label="Delivery">
                <Link to={`${base}/shipping&returns`} className="marker-link">
                  Fast delivery
                </Link>
              </Fact>
              <Fact label="Warranty">1 year warranty</Fact>
              {device.Price > 1000 && <Fact label="Shipping">Free shipping</Fact>}
            </dl>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={soldOut}
                onClick={() => addToCart(device.DeviceId)}
                className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-black text-base font-semibold text-white transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 [@media(hover:hover)]:hover:bg-signal [@media(hover:hover)]:hover:text-black disabled:[@media(hover:hover)]:hover:bg-black disabled:[@media(hover:hover)]:hover:text-white"
              >
                {soldOut ? "Sold out" : quantity > 0 ? "Add another" : "Add to bag"}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(device.DeviceId)}
                aria-pressed={saved}
                aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-black/15 transition-[transform,background-color] duration-150 ease-out-strong active:scale-95 [@media(hover:hover)]:hover:bg-black/[0.05]"
              >
                <Heart className={`h-5 w-5 transition-colors duration-150 ${saved ? "fill-black" : ""}`} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* in the bag: the stepper only appears once there is something to change */}
            {quantity > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="mt-4 flex items-center justify-between gap-4 rounded-full bg-signal-wash px-3 py-2 ring-1 ring-inset ring-signal-ink/30"
              >
                <p className="flex items-center gap-2 pl-3 text-[15px] font-semibold text-signal-ink">
                  <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                  In your bag
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => changeQuantity(-1)}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className={`${round} h-11 w-11 bg-white`}
                  >
                    <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <span className="min-w-6 text-center text-lg font-semibold tabular-nums" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeQuantity(1)}
                    aria-label="Increase quantity"
                    className={`${round} h-11 w-11 bg-white`}
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* ---------------------------------------------------- specifications */}
        {Object.keys(groupedSpecs).length > 0 && (
          <section className="mt-20 sm:mt-24" aria-labelledby="specs">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="specs" className="text-balance text-[clamp(2rem,4.4vw,3.75rem)] font-semibold leading-[1] tracking-[-0.04em]">
                Full <span className="font-normal italic text-black/50">specifications.</span>
              </h2>
              {Object.keys(groupedSpecs).length > 1 && (
                <ul className="flex flex-wrap gap-2">
                  {Object.keys(groupedSpecs).map((group) => (
                    <li key={group}>
                      <button
                        type="button"
                        aria-pressed={activeSpec === group}
                        onClick={() => setActiveSpec(activeSpec === group ? null : group)}
                        className={specPill(activeSpec === group)}
                      >
                        {group}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {Object.entries(groupedSpecs).map(([group, specs]) => (
                <div
                  key={group}
                  className={`transition-opacity duration-200 ease-out-strong ${Object.keys(groupedSpecs).length === 1 ? "md:col-span-2 lg:col-span-3" : ""} ${activeSpec && activeSpec !== group ? "opacity-30" : ""}`}
                >
                  <h3 className="mb-1 text-lg font-semibold tracking-[-0.02em]">{group}</h3>
                  <dl className={Object.keys(groupedSpecs).length === 1 ? "md:columns-2 md:gap-x-12" : undefined}>
                    {specs.map(({ key, value }) => (
                      <Fact key={key} label={(key.replace(/_/g, " ").replace(group, "").trim() || group).replace(/^./, (ch) => ch.toUpperCase())}>
                        <span className="break-words">{specValue(value)}</span>
                      </Fact>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
