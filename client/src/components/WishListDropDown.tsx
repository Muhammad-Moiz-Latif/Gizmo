import { useSelector } from "react-redux"
import { Link, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import type { RootState } from "../state/store"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "./landing/DeviceImage"

const money = (value: number) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

interface WishListDropDownProps {
  /** Called when a link inside is followed, so the navbar can close the panel. */
  onNavigate?: () => void
}

/** The hover panel under the heart: saved devices as photo rows, then a link to the full wishlist. */
export const WishListDropDown = ({ onNavigate }: WishListDropDownProps) => {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
  const wishList = useSelector((state: RootState) => state.wishList.list)
  const localWishList = useSelector((state: RootState) => state.localWishList.list)
  const devices = useSelector((state: RootState) => state.device.devices)

  const ids = UserId === undefined ? localWishList : wishList
  const saved = (Array.isArray(devices) ? devices : []).filter((device) => ids.includes(device.DeviceId))

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
      className="absolute right-0 top-full z-[60] w-[min(22rem,calc(100vw-1.5rem))] pt-3"
    >
      <div className="overflow-hidden rounded-[1.5rem] bg-[var(--paper)] shadow-[0_24px_60px_-12px_rgba(10,10,10,0.28)] ring-1 ring-black/10">
        <div className="flex items-baseline justify-between gap-4 px-4 pb-2 pt-4">
          <h3 className="text-lg font-semibold tracking-[-0.025em]">Your wishlist</h3>
          <p className="text-sm tabular-nums text-black/60">
            {saved.length} {saved.length === 1 ? "device" : "devices"}
          </p>
        </div>

        {saved.length > 0 ? (
          <>
            <ul className="max-h-[20rem] overflow-y-auto px-2">
              {saved.map((item) => (
                <li key={item.DeviceId}>
                  <Link
                    to={`${base}/Device/${item.DeviceId}`}
                    onClick={onNavigate}
                    className="group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors duration-150 ease-out-strong [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
                  >
                    <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-black/[0.06]">
                      <DeviceImage
                        src={optimizeImage(item.Images?.[0], 140, { resize: true })}
                        alt=""
                        label={item.DeviceName}
                        className="h-full w-full object-cover"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold tracking-[-0.01em]">{item.DeviceName}</span>
                      <span className="block truncate text-[13px] opacity-60">{item.Brand}</span>
                      <span className="block text-[15px] font-medium">{money(item.Price)}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-70" strokeWidth={2} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="p-3">
              <Link
                to={`${base}/wishlist`}
                onClick={onNavigate}
                className="flex h-11 items-center justify-center gap-2 rounded-full bg-black text-sm font-semibold text-white transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-signal [@media(hover:hover)]:hover:text-black"
              >
                View wishlist
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </>
        ) : (
          <div className="px-4 pb-5 pt-1">
            <p className="text-[15px] text-black/60">Nothing saved yet. Tap the heart on any device to keep it here.</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}
