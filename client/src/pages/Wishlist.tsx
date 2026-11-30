import type React from "react"
import { useEffect } from "react"
import { useSelector } from "react-redux"
import { Link, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { Check, Heart } from "lucide-react"
import toast from "react-hot-toast"
import type { RootState } from "../state/store"
import { useCartWishlist } from "@/hooks/useCartWishlist"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "../components/landing/DeviceImage"
import { ProductCardSkeleton } from "../components/ProductCardSkeleton"

const money = (value: number) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

/** The saved-devices page: the shop's photo cards, with the heart removing instead of adding. */
export const WishlistPage: React.FC = () => {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`

  const allDevices = useSelector((state: RootState) => state.device.devices)
  const devicesLoading = useSelector((state: RootState) => state.device.isLoading)
  const devicesFetched = useSelector((state: RootState) => state.device.hasFetched)
  const wishlist = useSelector((state: RootState) => state.wishList.list)
  const localWishList = useSelector((state: RootState) => state.localWishList.list)
  const { toggleWishlist, addToCart, cartQuantity } = useCartWishlist()

  const ids = UserId ? wishlist : localWishList
  const items = (Array.isArray(allDevices) ? allDevices : []).filter((device) => ids.includes(device.DeviceId))
  const loading = !devicesFetched || devicesLoading

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const outline =
    "flex h-12 w-fit items-center rounded-full px-6 text-sm font-semibold ring-1 ring-inset ring-black/15 transition-[transform,background-color,color,box-shadow] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"

  return (
    <div className="bg-[var(--paper)] pb-24 pt-[6.5rem] font-display text-[var(--ink)] sm:pt-[7rem]">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12">
        <header className="flex flex-col gap-6 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-balance text-[clamp(2.6rem,6.2vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
              Your wishlist{" "}
              <span className="font-normal italic text-black/50">{loading ? "…" : `${items.length} saved.`}</span>
            </h1>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-6 text-black/60 sm:text-base">
              Save items you love and find them here anytime.
            </p>
          </div>
          <Link to={`${base}/Category/all`} className={outline}>
            Continue shopping
          </Link>
        </header>

        <div className="border-t border-black/15 pt-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
              {Array.from({ length: 4 }).map((_, index) => (
                <ProductCardSkeleton key={index} index={index} />
              ))}
            </div>
          ) : items.length > 0 ? (
            <motion.ul
              initial="hidden"
              animate="shown"
              variants={{ shown: { transition: { staggerChildren: 0.04 } } }}
              className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {items.map((device) => {
                const id = device.DeviceId
                const path = `${base}/Device/${id}`
                const inBag = cartQuantity(id)
                const soldOut = device.Quantity <= 0
                const lowStock = device.Quantity > 0 && device.Quantity <= 5
                const second = device.Images?.[1]
                return (
                  <motion.li
                    key={id}
                    variants={{ hidden: { opacity: 0, y: 8 }, shown: { opacity: 1, y: 0 } }}
                    transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
                    className="group flex h-full flex-col"
                  >
                    <div className="relative">
                      <Link
                        to={path}
                        aria-label={`${device.DeviceName}, ${money(device.Price)}`}
                        className="relative block aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-black/[0.06]"
                      >
                        <DeviceImage
                          src={optimizeImage(device.Images?.[0], 700, { resize: true })}
                          alt=""
                          label={device.DeviceName}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out-strong [@media(hover:hover)]:group-hover:scale-[1.05]"
                        />
                        {second ? (
                          <img
                            src={optimizeImage(second, 700, { resize: true })}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-[opacity,transform] duration-500 ease-out-strong [@media(hover:hover)]:group-hover:scale-[1.05] [@media(hover:hover)]:group-hover:opacity-100"
                          />
                        ) : null}
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          toggleWishlist(id)
                          toast.success("Item removed from wishlist")
                        }}
                        aria-label={`Remove ${device.DeviceName} from wishlist`}
                        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-black transition-[transform,background-color] duration-150 ease-out-strong active:scale-95 [@media(hover:hover)]:hover:bg-white"
                      >
                        <Heart className="h-[18px] w-[18px] fill-black" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm text-black/60">{device.Brand}</p>
                        <h2
                          className="mt-0.5 line-clamp-2 min-h-[3.1rem] text-lg font-semibold leading-snug tracking-[-0.02em]"
                          title={device.DeviceName}
                        >
                          <Link to={path} className="[@media(hover:hover)]:hover:text-signal-ink">
                            {device.DeviceName}
                          </Link>
                        </h2>
                      </div>
                      <p className="shrink-0 text-lg font-semibold tracking-[-0.02em]">{money(device.Price)}</p>
                    </div>
                    <p className="mb-4 mt-1 text-[13px] text-black/60">
                      {device.Condition}
                      {lowStock && <span className="text-signal-ink"> · {device.Quantity} left</span>}
                      {soldOut && <span> · Sold out</span>}
                    </p>
                    <button
                      type="button"
                      disabled={soldOut}
                      onClick={() => addToCart(id)}
                      className={`mt-auto flex h-12 shrink-0 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-[transform,background-color,color,box-shadow] duration-150 ease-out-strong active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 ${
                        inBag > 0
                          ? "bg-signal-wash text-signal-ink ring-1 ring-inset ring-signal-ink/40"
                          : "bg-black text-white [@media(hover:hover)]:hover:bg-signal [@media(hover:hover)]:hover:text-black"
                      }`}
                    >
                      {inBag > 0 ? (
                        <>
                          <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                          In bag{inBag > 1 ? ` · ${inBag}` : ""}. Add another
                        </>
                      ) : (
                        "Add to bag"
                      )}
                    </button>
                  </motion.li>
                )
              })}
            </motion.ul>
          ) : (
            <div className="py-10">
              <p className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-[1] tracking-[-0.04em]">Your wishlist is empty.</p>
              <p className="mt-3 max-w-[40ch] text-black/60">Tap the heart on any device and it will wait for you here.</p>
              <Link
                to={`${base}/Category/all`}
                className="mt-6 flex h-12 w-fit items-center rounded-full bg-signal px-6 text-sm font-semibold text-black transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
              >
                Browse devices
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
