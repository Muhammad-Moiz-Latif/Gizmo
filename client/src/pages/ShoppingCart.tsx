import { useEffect, useMemo, useState } from "react"
import { useSelector, useDispatch } from "react-redux"
import { Link, useNavigate, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowRight, Minus, Plus } from "lucide-react"
import { loadStripe } from "@stripe/stripe-js"
import toast from "react-hot-toast"
import type { AppDispatch, RootState } from "@/state/store"
import { updateCartAsync, addToCartAsync, RemoveFromCartAsync } from "@/state/features/cartSlice"
import { updateLocalCartItem, updateLocalCart, removeCartItemfromLocalStorage } from "@/state/features/localcartSlice"
import { api } from "@/utils/api"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "../components/landing/DeviceImage"

type Device = RootState["device"]["devices"][number]

const money = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount)

const specValue = (value: unknown): string => {
  if (Array.isArray(value)) return value.join(", ")
  if (value !== null && typeof value === "object") return JSON.stringify(value)
  return String(value ?? "")
}

export const ShoppingCart = () => {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()

  const Cart = useSelector((state: RootState) => state.cart.list)
  const localCart = useSelector((state: RootState) => state.localCart.list)
  const deviceData = useSelector((state: RootState) => state.device.devices)
  const devicesLoading = useSelector((state: RootState) => state.device.isLoading)
  const devicesFetched = useSelector((state: RootState) => state.device.hasFetched)
  const devices = useMemo(() => (Array.isArray(deviceData) ? deviceData : []), [deviceData])

  const [expandedItem, setExpandedItem] = useState<string | null>(null)
  const [promoCode, setPromoCode] = useState("")
  const [promoApplied, setPromoApplied] = useState(false)

  // Cart lines joined to real devices (a line whose device no longer exists is not shown or counted).
  const lines = useMemo(() => {
    const byId = new Map<string, Device>(devices.map((device) => [device.DeviceId, device]))
    const raw = UserId
      ? Cart.map((item) => ({ deviceId: item.DeviceId, quantity: item.Quantity }))
      : localCart.map((item) => ({ deviceId: item.deviceId, quantity: item.quantity }))
    return raw.flatMap(({ deviceId, quantity }) => {
      const device = byId.get(deviceId)
      return device ? [{ device, quantity }] : []
    })
  }, [devices, Cart, localCart, UserId])

  const subtotal = lines.reduce((total, { device, quantity }) => total + device.Price * quantity, 0)
  const discount = promoApplied ? subtotal * 0.1 : 0
  const total = subtotal - discount
  const loading = !devicesFetched || devicesLoading

  const suggestions = devices.filter((device) => !lines.some((line) => line.device.DeviceId === device.DeviceId)).slice(0, 2)

  useEffect(() => {
    window.scroll(0, 0)
  }, [])

  function changeQuantity(deviceId: string, delta: 1 | -1) {
    if (UserId === undefined) {
      const item = localCart.find((entry) => entry.deviceId === deviceId)
      if (!item || item.quantity + delta < 1) return
      dispatch(updateLocalCartItem({ deviceId, quantity: item.quantity + delta }))
      dispatch(updateLocalCart())
    } else {
      const item = Cart.find((entry) => entry.DeviceId === deviceId)
      if (!item || item.Quantity + delta < 1) return
      dispatch(updateCartAsync({ UserId, Quantity: item.Quantity + delta, DeviceId: deviceId }))
    }
    toast.success("Cart updated")
  }

  function handleRemoval(DeviceId: string) {
    if (UserId === undefined) {
      dispatch(removeCartItemfromLocalStorage({ deviceId: DeviceId }))
      dispatch(updateLocalCart())
    } else {
      dispatch(RemoveFromCartAsync({ DeviceId, UserId }))
    }
    toast.success("Item removed from cart")
  }

  function addItem(deviceId: string) {
    if (UserId === undefined) {
      navigate("/Login")
      return
    }
    const item = Cart.find((entry) => entry.DeviceId === deviceId)
    if (item) {
      dispatch(updateCartAsync({ UserId, Quantity: item.Quantity + 1, DeviceId: deviceId }))
      toast.success("Cart updated")
    } else {
      dispatch(addToCartAsync({ UserId, Quantity: 1, DeviceId: deviceId }))
      toast.success("Item added to Cart")
    }
  }

  const applyPromoCode = () => {
    if (promoCode.trim().toLowerCase() === "discount10") {
      setPromoApplied(true)
      toast.success("Promo code applied successfully!")
    } else {
      setPromoApplied(false)
      toast.error("Invalid promo code")
    }
  }

  const proceedToCheckout = async () => {
    const payDevices = devices
      .filter((device) => Cart.some((item) => item.DeviceId === device.DeviceId))
      .map((device) => {
        const item = Cart.find((entry) => entry.DeviceId === device.DeviceId)
        return { ...device, Quantity: item?.Quantity }
      })

    if (UserId === undefined) {
      navigate("/Login")
      return
    }

    const stripe = await loadStripe(
      "pk_test_51QlxBiRq46mJj6NwaS3TFwq9HbiC1lzMdaNwLP1Le6qRngqtreZkxaEzGEQkaufspjRKNiWvM0h6geJJZTvhf8ds00hjD7d4xT"
    )
    try {
      toast.success("Proceeding to checkout...")
      const response = await api.post(`/dashboard/${UserId}/create-checkout-session`, payDevices)
      const { id: sessionId } = response.data
      if (!stripe) {
        console.error("Stripe failed to initialize.")
        return
      }
      const result = await stripe.redirectToCheckout({ sessionId })
      if (result.error) {
        console.error("Stripe Checkout Error:", result.error.message)
      }
    } catch (error) {
      console.error("Payment error:", error)
    }
  }

  const round =
    "flex h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-inset ring-black/15 transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white disabled:[@media(hover:hover)]:hover:bg-white disabled:[@media(hover:hover)]:hover:text-black"
  const textButton =
    "text-sm font-semibold text-black/60 underline underline-offset-4 transition-colors duration-150 hover:text-black"

  return (
    <div className="bg-[var(--paper)] pb-24 pt-[6.5rem] font-display text-[var(--ink)] sm:pt-[7rem]">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12">
        <header className="flex flex-col gap-6 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-balance text-[clamp(2.6rem,6.2vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
              Your cart{" "}
              <span className="font-normal italic text-black/50">
                {loading ? "…" : `${lines.length} ${lines.length === 1 ? "item" : "items"}.`}
              </span>
            </h1>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-6 text-black/60 sm:text-base">
              Review what you&rsquo;ve picked, then head to checkout when you&rsquo;re ready.
            </p>
          </div>
          <Link
            to={`${base}/Category/all`}
            className="flex h-12 w-fit items-center rounded-full px-6 text-sm font-semibold ring-1 ring-inset ring-black/15 transition-[transform,background-color,color,box-shadow] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
          >
            Continue shopping
          </Link>
        </header>

        {loading ? (
          <div className="grid gap-12 border-t border-black/15 pt-8 lg:grid-cols-[1fr_26rem]" aria-busy="true">
            <div className="space-y-5">
              {[0, 1].map((i) => (
                <div key={i} className="h-36 animate-pulse rounded-[1.5rem] bg-black/[0.06]" />
              ))}
            </div>
            <div className="h-80 animate-pulse rounded-[1.75rem] bg-black/[0.06]" />
          </div>
        ) : lines.length === 0 ? (
          <div className="border-t border-black/15 py-12">
            <p className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-[1] tracking-[-0.04em]">Your cart is empty.</p>
            <p className="mt-3 text-black/60">Looks like you haven&rsquo;t added anything yet.</p>
            <Link
              to={`${base}/Category/all`}
              className="mt-6 flex h-12 w-fit items-center gap-2 rounded-full bg-signal px-6 text-sm font-semibold text-black transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
            >
              Start shopping
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_26rem] xl:gap-16">
            {/* ---------------------------------------------------------- items */}
            <section aria-label="Items in your cart">
              <ul>
                {lines.map(({ device, quantity }) => {
                  const id = device.DeviceId
                  const open = expandedItem === id
                  return (
                    <li key={id} className="border-t border-black/15 py-6 first:border-t-0 first:pt-0 last:border-b">
                      <div className="flex gap-5">
                        <Link
                          to={`${base}/Device/${id}`}
                          aria-label={device.DeviceName}
                          className="h-28 w-28 shrink-0 overflow-hidden rounded-[1.25rem] bg-white ring-1 ring-black/[0.06] sm:h-36 sm:w-36"
                        >
                          <DeviceImage
                            src={optimizeImage(device.Images?.[0], 400, { resize: true })}
                            alt=""
                            label={device.DeviceName}
                            className="h-full w-full object-cover"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="text-sm text-black/60">
                                {device.Brand} · {device.Model}
                              </p>
                              <h2 className="text-[19px] font-semibold leading-snug tracking-[-0.02em]">
                                <Link to={`${base}/Device/${id}`} className="[@media(hover:hover)]:hover:text-signal-ink">
                                  {device.DeviceName}
                                </Link>
                              </h2>
                              <p className="mt-1 text-[13px] text-black/60">
                                {device.Condition} · {device.Quantity} in stock
                              </p>
                              <button
                                type="button"
                                aria-expanded={open}
                                onClick={() => setExpandedItem(open ? null : id)}
                                className={`${textButton} mt-2`}
                              >
                                {open ? "Hide details" : "View details"}
                              </button>
                            </div>
                            <p className="shrink-0 text-[19px] font-semibold tracking-[-0.02em]">{money(device.Price)}</p>
                          </div>

                          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-4">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => changeQuantity(id, -1)}
                                disabled={quantity <= 1}
                                aria-label={`Decrease quantity of ${device.DeviceName}`}
                                className={round}
                              >
                                <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                              </button>
                              <span className="min-w-6 text-center text-base font-semibold tabular-nums" aria-live="polite">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => changeQuantity(id, 1)}
                                aria-label={`Increase quantity of ${device.DeviceName}`}
                                className={round}
                              >
                                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                              </button>
                            </div>
                            <div className="flex items-center gap-5">
                              <p className="text-[15px] text-black/60">
                                Subtotal <span className="font-semibold text-black">{money(device.Price * quantity)}</span>
                              </p>
                              <button type="button" onClick={() => handleRemoval(id)} className={textButton}>
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {open && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                          className="mt-5"
                        >
                          <p className="max-w-[70ch] text-[15px] leading-7 text-black/70">{device.Description}</p>
                          <dl className="mt-4 grid gap-x-10 md:grid-cols-2">
                            {Object.entries((device.Specifications ?? {}) as Record<string, unknown>).map(([key, value]) => (
                              <div key={key} className="flex items-baseline justify-between gap-6 border-t border-black/15 py-2.5 text-[15px]">
                                <dt className="text-black/60">{key.replace(/_/g, " ")}</dt>
                                <dd className="text-right font-medium">{specValue(value)}</dd>
                              </div>
                            ))}
                          </dl>
                        </motion.div>
                      )}
                    </li>
                  )
                })}
              </ul>

              {suggestions.length > 0 && (
                <div className="mt-12">
                  <h2 className="mb-2 text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold tracking-[-0.035em]">
                    You might also <span className="font-normal italic text-black/50">like.</span>
                  </h2>
                  <ul>
                    {suggestions.map((device) => (
                      <li key={device.DeviceId} className="flex items-center gap-4 border-t border-black/15 py-4 last:border-b">
                        <Link
                          to={`${base}/Device/${device.DeviceId}`}
                          aria-label={device.DeviceName}
                          className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-black/[0.06]"
                        >
                          <DeviceImage
                            src={optimizeImage(device.Images?.[0], 200, { resize: true })}
                            alt=""
                            label={device.DeviceName}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[17px] font-semibold tracking-[-0.02em]">{device.DeviceName}</p>
                          <p className="text-[15px] text-black/60">{money(device.Price)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => addItem(device.DeviceId)}
                          className="flex h-11 shrink-0 items-center rounded-full bg-black px-6 text-sm font-semibold text-white transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-signal [@media(hover:hover)]:hover:text-black"
                        >
                          Add
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* --------------------------------------------------------- summary */}
            <aside className="rounded-[1.75rem] bg-white p-6 ring-1 ring-black/[0.06] sm:p-8 lg:sticky lg:top-28" aria-label="Order summary">
              <h2 className="text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold tracking-[-0.035em]">Order summary</h2>

              <dl className="mt-5 space-y-3 text-[15px]">
                <div className="flex justify-between">
                  <dt className="text-black/60">Subtotal</dt>
                  <dd className="font-medium">{money(subtotal)}</dd>
                </div>
                {promoApplied && (
                  <div className="flex justify-between">
                    <dt className="text-black/60">Discount (10%)</dt>
                    <dd className="font-medium">
                      <mark className="rounded-md bg-signal px-1.5 text-black">-{money(discount)}</mark>
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-black/15 pt-4">
                  <dt className="text-lg font-semibold">Total</dt>
                  <dd className="text-[1.75rem] font-semibold leading-none tracking-[-0.035em]">{money(total)}</dd>
                </div>
              </dl>
              <p className="mt-2 text-[13px] text-black/60">Final price calculated at checkout</p>

              <form
                className="mt-6"
                onSubmit={(event) => {
                  event.preventDefault()
                  applyPromoCode()
                }}
              >
                <label htmlFor="promo" className="mb-2 block text-sm text-black/60">
                  Promo code
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo"
                    type="text"
                    value={promoCode}
                    onChange={(event) => setPromoCode(event.target.value)}
                    placeholder="Enter code"
                    disabled={promoApplied}
                    autoComplete="off"
                    className="h-12 min-w-0 flex-1 rounded-full border-0 bg-[var(--paper)] px-5 text-[15px] ring-1 ring-black/10 transition-shadow duration-150 ease-out-strong placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-signal-ink disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={promoApplied || !promoCode}
                    className="h-12 shrink-0 rounded-full px-5 text-sm font-semibold ring-1 ring-inset ring-black/15 transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white disabled:[@media(hover:hover)]:hover:bg-transparent disabled:[@media(hover:hover)]:hover:text-black"
                  >
                    {promoApplied ? "Applied" : "Apply"}
                  </button>
                </div>
              </form>

              <button
                type="button"
                onClick={proceedToCheckout}
                className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-signal text-base font-semibold text-black transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
              >
                Proceed to checkout
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <p className="mt-4 text-center text-[13px] text-black/60">
                Questions about delivery or returns?{" "}
                <Link to={`${base}/shipping&returns`} className="marker-link font-medium text-black">
                  Shipping &amp; Returns
                </Link>
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}

export default ShoppingCart
