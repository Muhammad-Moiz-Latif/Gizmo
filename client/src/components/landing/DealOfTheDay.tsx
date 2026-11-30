import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useSelector } from "react-redux"
import { Check } from "lucide-react"
import type { RootState } from "@/state/store"
import { useCartWishlist } from "@/hooks/useCartWishlist"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "./DeviceImage"
import { pickDealDevice } from "./dealDevice"

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

const money = (value: number) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

const pad = (n: number) => String(n).padStart(2, "0")

function timeLeft(endTime: number): TimeLeft {
  const ms = Math.max(0, endTime - Date.now())
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor(ms / 3_600_000) % 24,
    minutes: Math.floor(ms / 60_000) % 60,
    seconds: Math.floor(ms / 1000) % 60,
  }
}

/**
 * Ticks once a second. Its own component so only these digits re-render each second.
 * The end time is created once per mount (24h from load), as the original deal did.
 */
function Countdown() {
  const [endTime] = useState(() => Date.now() + 24 * 60 * 60 * 1000)
  const [left, setLeft] = useState(() => timeLeft(endTime))

  useEffect(() => {
    const timer = window.setInterval(() => setLeft(timeLeft(endTime)), 1000)
    return () => window.clearInterval(timer)
  }, [endTime])

  const units: [keyof TimeLeft, string][] = [
    ["days", "days"],
    ["hours", "hrs"],
    ["minutes", "min"],
    ["seconds", "sec"],
  ]

  return (
    <div role="timer" aria-label="Time left on this offer" className="flex flex-wrap items-baseline gap-x-5 gap-y-2 sm:gap-x-7">
      {units.map(([key, label]) => (
        <div key={key} className="flex items-baseline gap-1.5">
          <span className="font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-none tabular-nums tracking-[-0.03em]">
            {pad(left[key])}
          </span>
          <span className="text-sm text-white/60">{label}</span>
        </div>
      ))}
    </div>
  )
}

export function DealOfTheDay() {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
  const devices = useSelector((state: RootState) => state.device.devices)
  const loading = useSelector((state: RootState) => state.device.isLoading)
  const fetched = useSelector((state: RootState) => state.device.hasFetched)
  const { addToCart, cartQuantity } = useCartWishlist()

  const deal = pickDealDevice(devices)

  if (!deal) {
    if (loading || !fetched) {
      return (
        <section className="on-dark bg-black px-4 py-24 sm:px-8 lg:px-12" aria-busy="true">
          <div className="mx-auto grid max-w-[1500px] gap-8 lg:grid-cols-2">
            <div className="aspect-[5/4] animate-pulse rounded-[2rem] bg-white/[0.06]" />
            <div className="space-y-4 self-center">
              <div className="h-16 w-3/4 animate-pulse rounded-2xl bg-white/[0.06]" />
              <div className="h-6 w-1/2 animate-pulse rounded-full bg-white/[0.06]" />
              <div className="h-14 w-full animate-pulse rounded-full bg-white/[0.06]" />
            </div>
          </div>
        </section>
      )
    }
    return null
  }

  const discounted = deal.Price * 0.8
  const inBag = cartQuantity(deal.DeviceId)

  return (
    <section className="on-dark bg-black py-20 font-display text-white sm:py-24 lg:py-32">
      <div className="mx-auto grid max-w-[1500px] items-center gap-10 px-4 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:px-12">
        <Link
          to={`${base}/Device/${deal.DeviceId}`}
          className="group relative block aspect-[5/4] overflow-hidden rounded-[2rem] bg-white/[0.05]"
        >
          <DeviceImage
            src={optimizeImage(deal.Images?.[0], 1100, { resize: true })}
            alt={deal.DeviceName}
            label={deal.DeviceName}
            eager
            className="h-full w-full object-cover transition-transform duration-500 ease-out-strong [@media(hover:hover)]:group-hover:scale-[1.03]"
          />
          <span className="absolute left-5 top-5 rounded-full bg-signal px-4 py-2 text-sm font-semibold text-black">
            20% off
          </span>
        </Link>

        <div className="min-w-0">
          <h2 className="text-balance text-[clamp(2.5rem,5.2vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.04em]">
            Deal of
            <br />
            <span className="font-normal italic text-white/50">the day.</span>
          </h2>
          <p className="mt-6 max-w-[40ch] text-base leading-7 text-white/55">
            One product. One special price. When the clock runs out, this deal disappears.
          </p>

          <div className="mt-10 border-t border-white/15 pt-8">
            <p className="text-sm text-white/60">{deal.Brand}</p>
            <h3 className="mt-1 text-2xl font-semibold tracking-[-0.025em]">{deal.DeviceName}</h3>
            <p className="mt-4 flex items-baseline gap-4">
              <span className="text-[clamp(2rem,3.4vw,3rem)] font-semibold tracking-[-0.03em] text-signal">
                {money(discounted)}
              </span>
              <span className="text-lg text-white/60 line-through">{money(deal.Price)}</span>
            </p>
          </div>

          <div className="mt-8">
            <p className="mb-3 text-sm text-white/60">Offer ends in</p>
            <Countdown />
          </div>

          <button
            type="button"
            onClick={() => addToCart(deal.DeviceId)}
            className={`mt-10 flex h-14 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] sm:w-auto sm:min-w-[18rem] ${
              inBag > 0
                ? "bg-white/10 text-white ring-1 ring-inset ring-white/25"
                : "bg-white text-black [@media(hover:hover)]:hover:bg-signal"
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
          <p className="mt-4 text-sm text-white/60">Limited availability</p>
        </div>
      </div>
    </section>
  )
}
