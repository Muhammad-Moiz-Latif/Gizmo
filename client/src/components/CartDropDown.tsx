import React, { useEffect, useMemo, useRef } from "react"
import { useSelector, useDispatch } from "react-redux"
import { Link, useNavigate, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowRight, Minus, Plus, X } from "lucide-react"
import { loadStripe } from "@stripe/stripe-js"
import toast from "react-hot-toast"
import type { AppDispatch, RootState } from "../state/store"
import { clearCartAsync, RemoveFromCartAsync, updateCartAsync } from "../state/features/cartSlice"
import {
  clearLocalCart,
  removeCartItemfromLocalStorage,
  updateLocalCart,
  updateLocalCartItem,
} from "../state/features/localcartSlice"
import { api } from "@/utils/api"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "./landing/DeviceImage"

const money = (value: number) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

type Device = RootState["device"]["devices"][number]

interface CartDropDownProps {
  onClose: () => void
}

/** The shopping bag: a sidebar that slides in from the right over a dimmed page. */
export const CartDropDown: React.FC<CartDropDownProps> = ({ onClose }) => {
  const navigate = useNavigate()
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
  const dispatch = useDispatch<AppDispatch>()
  const panelRef = useRef<HTMLElement>(null)

  const Cart = useSelector((state: RootState) => state.cart.list)
  const localCart = useSelector((state: RootState) => state.localCart.list)
  const Devices = useSelector((state: RootState) => state.device.devices)

  // Join cart lines to devices through a Map, only when the inputs change.
  const lines = useMemo(() => {
    const byId = new Map<string, Device>((Array.isArray(Devices) ? Devices : []).map((device) => [device.DeviceId, device]))
    const raw: { deviceId: string; quantity: number }[] =
      UserId === undefined
        ? localCart.map((item) => ({ deviceId: item.deviceId, quantity: item.quantity }))
        : Cart.map((item) => ({ deviceId: item.DeviceId, quantity: item.Quantity }))
    return raw.flatMap(({ deviceId, quantity }) => {
      const device = byId.get(deviceId)
      return device ? [{ ...device, quantity }] : []
    })
  }, [Devices, Cart, localCart, UserId])

  const totalPrice = lines.reduce((total, item) => total + (item?.Price || 0) * (item?.quantity || 0), 0)
  const totalItems = lines.reduce((total, item) => total + (item?.quantity || 0), 0)

  // Escape closes; the page behind does not scroll while the bag is open; focus moves into the bag.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    panelRef.current?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  function changeQuantity(deviceId: string, delta: 1 | -1) {
    if (UserId === undefined) {
      const item = localCart.find((entry) => entry.deviceId === deviceId)
      if (item) {
        dispatch(updateLocalCartItem({ deviceId, quantity: item.quantity + delta }))
        dispatch(updateLocalCart())
      }
    } else {
      const item = Cart.find((entry) => entry.DeviceId === deviceId)
      if (item) {
        dispatch(updateCartAsync({ UserId, Quantity: item.Quantity + delta, DeviceId: deviceId }))
      }
    }
  }

  async function handlePayment() {
    const payDevices = (Array.isArray(Devices) ? Devices : [])
      .filter((device) => Cart.some((item) => item.DeviceId === device.DeviceId))
      .map((device) => {
        const item = Cart.find((entry) => entry.DeviceId === device.DeviceId)
        return { ...device, Quantity: item?.Quantity }
      })

    if (UserId === undefined) {
      onClose()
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

  function handleRemoval(DeviceId: string) {
    if (UserId === undefined) {
      dispatch(removeCartItemfromLocalStorage({ deviceId: DeviceId }))
    } else {
      dispatch(RemoveFromCartAsync({ DeviceId, UserId }))
    }
    toast.success("Item removed from cart")
  }

  function handleClear() {
    if (UserId === undefined) {
      dispatch(clearLocalCart())
    } else {
      dispatch(clearCartAsync({ UserId }))
    }
    toast.success("Cleared Cart")
  }

  const round =
    "flex h-9 w-9 items-center justify-center rounded-full bg-white ring-1 ring-inset ring-black/15 transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white disabled:[@media(hover:hover)]:hover:bg-white disabled:[@media(hover:hover)]:hover:text-black"

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      className="fixed inset-0 z-[100] bg-black/50"
      onClick={onClose}
    >
      <motion.aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        tabIndex={-1}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.34, ease: [0.23, 1, 0.32, 1] }}
        onClick={(event) => event.stopPropagation()}
        className="absolute right-0 top-0 flex h-full w-full flex-col bg-[var(--paper)] font-display text-[var(--ink)] shadow-2xl outline-none sm:w-[30rem]"
      >
        {/* header */}
        <header className="flex items-start justify-between gap-4 px-6 pb-4 pt-6">
          <div>
            <h2 className="text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-none tracking-[-0.045em]">
              Your bag{" "}
              <span className="font-normal italic text-black/50">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-black/15 transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-95 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        {lines.length > 0 ? (
          <>
            <ul className="min-h-0 flex-1 overflow-y-auto px-6">
              {lines.map((item) => (
                <li key={item.DeviceId} className="flex gap-4 border-t border-black/15 py-5 last:border-b">
                  <Link
                    to={`${base}/Device/${item.DeviceId}`}
                    onClick={onClose}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06]"
                    aria-label={item.DeviceName}
                  >
                    <DeviceImage
                      src={optimizeImage(item.Images?.[0], 240, { resize: true })}
                      alt=""
                      label={item.DeviceName}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm text-black/60">{item.Brand}</p>
                        <p className="truncate text-[17px] font-semibold leading-snug tracking-[-0.02em]">{item.DeviceName}</p>
                      </div>
                      <p className="shrink-0 text-[17px] font-semibold tracking-[-0.02em]">{money(item.Price * item.quantity)}</p>
                    </div>
                    <p className="text-[13px] text-black/60">{money(item.Price)} each</p>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.DeviceId, -1)}
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease quantity of ${item.DeviceName}`}
                          className={round}
                        >
                          <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                        <span className="min-w-5 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.DeviceId, 1)}
                          aria-label={`Increase quantity of ${item.DeviceName}`}
                          className={round}
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoval(item.DeviceId)}
                        className="text-sm font-semibold text-black/60 underline underline-offset-4 transition-colors duration-150 hover:text-black"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* summary */}
            <footer className="border-t border-black/15 bg-white px-6 pb-6 pt-5">
              <dl className="space-y-2 text-[15px]">
                <div className="flex justify-between">
                  <dt className="text-black/60">Subtotal</dt>
                  <dd className="font-medium">{money(totalPrice)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-black/60">Shipping</dt>
                  <dd className="text-black/60">Calculated at checkout</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-black/15 pt-3">
                  <dt className="text-lg font-semibold">Total</dt>
                  <dd className="text-[1.75rem] font-semibold leading-none tracking-[-0.035em]">
                    {money(totalPrice)} <span className="text-sm font-normal text-black/60">USD</span>
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={handlePayment}
                className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-signal text-base font-semibold text-black transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
              >
                Proceed to checkout
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <div className="mt-3 flex items-center justify-between">
                <Link
                  to={UserId === undefined ? "/Login" : `${base}/cart`}
                  onClick={onClose}
                  className="text-sm font-semibold text-black/70 underline underline-offset-4 transition-colors duration-150 hover:text-black"
                >
                  View full cart
                </Link>
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-sm font-semibold text-black/60 underline underline-offset-4 transition-colors duration-150 hover:text-black"
                >
                  Clear bag
                </button>
              </div>
            </footer>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-start justify-center px-6 pb-24">
            <p className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-[1] tracking-[-0.04em]">
              Your bag is empty.
            </p>
            <p className="mt-3 max-w-[30ch] text-black/60">Discover something worth adding.</p>
            <Link
              to={`${base}/Category/all`}
              onClick={onClose}
              className="mt-6 flex h-12 items-center gap-2 rounded-full bg-signal px-6 text-sm font-semibold text-black transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
            >
              Explore the collection
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        )}
      </motion.aside>
    </motion.div>
  )
}
