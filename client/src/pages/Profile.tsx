import { useEffect, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { Link, useNavigate, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowUpRight, Check, Heart, LogOut } from "lucide-react"
import toast from "react-hot-toast"
import { api } from "@/utils/api"
import { optimizeImage } from "@/utils/image"
import { useCartWishlist } from "@/hooks/useCartWishlist"
import type { RootState } from "../state/store"
import { getAvatarUrl, handleAvatarError } from "../utils/avatar"
import { DeviceImage } from "../components/landing/DeviceImage"

interface Transaction {
  TransactionId: string
  price: number
  paymentStatus: string
  createdAt: string
  sessionId: string
}

interface UserInfo {
  username: string
  identifier: string
  authType: string
  img: string
  createdAt: string
  transactions?: Transaction[]
  WishListDevices?: string[]
}

type TabId = "overview" | "transactions" | "wishlist" | "settings"

const money = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount)

const longDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })

const shortDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })

const rise = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.28, ease: [0.23, 1, 0.32, 1] as [number, number, number, number] },
}

/** One ruled row: a label on the left, its value on the right. */
function LedgerRow({ label, value, large = false }: { label: string; value: string; large?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-t border-black/15 py-4 last:border-b sm:py-5">
      <dt className="text-[15px] text-black/60">{label}</dt>
      <dd
        className={`min-w-0 truncate text-right font-semibold ${
          large ? "text-[clamp(1.75rem,3.4vw,2.75rem)] leading-none tracking-[-0.035em]" : "text-[15px]"
        }`}
      >
        {value}
      </dd>
    </div>
  )
}

const COLUMNS = "sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.9fr)]"
const COLUMNS_WIDE = "sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]"

function TransactionRows({ items, wide = false }: { items: Transaction[]; wide?: boolean }) {
  const columns = wide ? COLUMNS_WIDE : COLUMNS
  return (
    <div className={wide ? undefined : "max-w-4xl"}>
      {/* column labels (the rows stack on phones, where they are not needed) */}
      <div
        aria-hidden="true"
        className={`hidden gap-x-8 border-t border-black/15 pb-3 pt-4 text-sm text-black/60 sm:grid ${columns}`}
      >
        <span>Transaction</span>
        <span>Date</span>
        <span>Status</span>
        <span className={wide ? "text-right" : undefined}>Amount</span>
      </div>
      <ul>
        {items.map((t) => (
          <li
            key={t.TransactionId}
            className={`grid grid-cols-[1fr_auto] items-center gap-x-8 gap-y-1 border-t border-black/15 py-4 last:border-b sm:py-5 ${columns}`}
          >
            <p className="text-[17px] font-semibold tracking-[-0.02em]">
              <span className="text-black/60">#</span>
              {t.TransactionId.slice(0, 8)}
            </p>
            <p className="order-3 text-[15px] text-black/70 sm:order-none">{shortDate(t.createdAt)}</p>
            <p className="order-2 flex items-center gap-2 text-[15px] font-medium sm:order-none">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ring-1 ring-black/20 ${t.paymentStatus === "COMPLETED" ? "bg-signal" : "bg-transparent"}`}
              />
              {{ COMPLETED: "Paid", PENDING: "Pending", FAILED: "Failed" }[t.paymentStatus] ?? t.paymentStatus}
            </p>
            <p className={`text-[17px] font-semibold tracking-[-0.02em] ${wide ? "sm:text-right" : "sm:text-left"}`}>{money(t.price)}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function UserProfile() {
  const { UserId } = useParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState<TabId>("overview")
  const [user, setUser] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<"ALL" | "COMPLETED" | "PENDING" | "FAILED">("ALL")
  const [minAmount, setMinAmount] = useState("")
  const [maxAmount, setMaxAmount] = useState("")

  const devices = useSelector((state: RootState) => state.device.devices)
  const wishlistIds = useSelector((state: RootState) => state.wishList.list)
  const { toggleWishlist, addToCart, cartQuantity } = useCartWishlist()

  useEffect(() => {
    window.scroll(0, 0)
    let cancelled = false
    async function getData() {
      try {
        setLoading(true)
        const response = await api.get(`/UserDashboard/${UserId}`)
        if (!cancelled && response?.data) setUser(response.data.UserInfo)
      } catch (error) {
        console.error("Error fetching user data:", error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (UserId) getData()
    else setLoading(false)
    return () => {
      cancelled = true
    }
  }, [UserId])

  const transactions = useMemo(
    () => [...(user?.transactions ?? [])].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
    [user]
  )
  const filtered = useMemo(() => {
    const min = minAmount.trim() === "" ? -Infinity : Number(minAmount)
    const max = maxAmount.trim() === "" ? Infinity : Number(maxAmount)
    return transactions.filter(
      (t) => (statusFilter === "ALL" || t.paymentStatus === statusFilter) && t.price >= min && t.price <= max
    )
  }, [transactions, statusFilter, minAmount, maxAmount])
  const filtersOn = statusFilter !== "ALL" || minAmount.trim() !== "" || maxAmount.trim() !== ""
  const countStatus = (status: string) => transactions.filter((t) => t.paymentStatus === status).length
  const totalSpent = transactions.reduce((sum, t) => sum + t.price, 0)
  const average = transactions.length > 0 ? totalSpent / transactions.length : 0

  // Saved devices as real devices (live list from the store, so removing one updates here at once).
  const saved = useMemo(() => {
    const catalogue = Array.isArray(devices) ? devices : []
    return wishlistIds
      .map((id) => catalogue.find((d) => d.DeviceId === id))
      .filter((d): d is (typeof catalogue)[number] => Boolean(d))
  }, [devices, wishlistIds])

  function handleSignOut() {
    toast.success("Signed out successfully")
    localStorage.removeItem("Cart")
    localStorage.removeItem("WishList")
    setTimeout(() => {
      navigate("/dashboard", { replace: true })
      window.location.reload()
    }, 1000)
  }

  const base = `/dashboard/${UserId}`
  const pill = (active: boolean) =>
    `flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-[transform,background-color,color,box-shadow] duration-150 ease-out-strong active:scale-[0.97] ${
      active
        ? "bg-signal text-black"
        : "text-black/70 ring-1 ring-inset ring-black/15 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white [@media(hover:hover)]:hover:ring-black"
    }`

  const shell = "bg-[var(--paper)] pb-24 pt-[6.5rem] font-display text-[var(--ink)] sm:pt-[7rem]"
  const wrap = "mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12"

  if (loading) {
    return (
      <div className={`${shell} min-h-[80vh]`} aria-busy="true">
        <div className={wrap}>
          <div className="flex items-center gap-6">
            <div className="h-28 w-28 animate-pulse rounded-full bg-black/[0.06]" />
            <div className="space-y-3">
              <div className="h-12 w-72 animate-pulse rounded-full bg-black/[0.06]" />
              <div className="h-4 w-56 animate-pulse rounded-full bg-black/[0.06]" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className={`${shell} min-h-[80vh]`}>
        <div className={wrap}>
          <h1 className="text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
            User not found{" "}
            <span className="font-normal italic text-black/50">on this shelf.</span>
          </h1>
          <p className="mt-4 text-black/60">The requested profile could not be found.</p>
          <Link to="/dashboard" className={`${pill(true)} mt-6 w-fit`}>
            Back to the shop
          </Link>
        </div>
      </div>
    )
  }

  const isGoogle = user.authType === "GOOGLEID"
  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "transactions", label: "Transactions", count: transactions.length },
    { id: "wishlist", label: "Wishlist", count: wishlistIds.length },
    { id: "settings", label: "Settings" },
  ]

  return (
    <div className={shell}>
      <div className={wrap}>
        {/* ------------------------------------------------------------ header */}
        <header className="flex flex-col gap-6 pb-6 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
          <div className="flex min-w-0 items-center gap-5 sm:gap-7">
            <img
              src={getAvatarUrl(user.img)}
              onError={handleAvatarError}
              referrerPolicy="no-referrer"
              alt={`${user.username}'s profile picture`}
              className="h-24 w-24 shrink-0 rounded-full bg-black/[0.06] object-cover ring-1 ring-black/10 sm:h-32 sm:w-32"
            />
            <div className="min-w-0">
              <h1 className="text-balance text-[clamp(2.2rem,5.6vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
                <span className="break-words">{user.username}</span>
              </h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-black/60">
                <span className="truncate">{user.identifier}</span>
                <span aria-hidden="true">·</span>
                <span>Member since {longDate(user.createdAt)}</span>
                <span aria-hidden="true">·</span>
                <span>{isGoogle ? "Signed in with Google" : "Signed in with email"}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="flex h-12 shrink-0 items-center gap-2 self-start rounded-full px-6 text-sm font-semibold ring-1 ring-inset ring-black/15 transition-[transform,background-color,color,box-shadow] duration-150 ease-out-strong active:scale-[0.97] sm:self-auto [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
          >
            <LogOut className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            Sign out
          </button>
        </header>

        {/* -------------------------------------------------------------- tabs */}
        <nav aria-label="Account sections" className="-mx-4 mb-10 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
          <ul className="flex gap-2 border-t border-black/15 pt-4">
            {tabs.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  aria-current={tab === t.id ? "page" : undefined}
                  onClick={() => setTab(t.id)}
                  className={pill(tab === t.id)}
                >
                  {t.label}
                  {t.count !== undefined ? <span className="text-xs tabular-nums opacity-60">{t.count}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* ---------------------------------------------------------- overview */}
        {tab === "overview" && (
          <motion.div key="overview" {...rise} className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <section aria-labelledby="totals">
              <h2 id="totals" className="mb-4 text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold tracking-[-0.035em]">
                Your totals
              </h2>
              <dl>
                <LedgerRow label="Transactions" value={String(transactions.length)} large />
                <LedgerRow label="Total spent" value={money(totalSpent)} large />
                <LedgerRow label="Average transaction" value={money(average)} large />
              </dl>

              <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-[1.75rem] bg-black p-7 text-white sm:flex-row sm:items-center">
                <div>
                  <p className="flex items-center gap-2.5 text-2xl font-semibold tracking-[-0.03em]">
                    <Heart className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    {wishlistIds.length} {wishlistIds.length === 1 ? "device" : "devices"} saved
                  </p>
                  <p className="mt-1.5 text-sm text-white/60">Devices you have saved for later, in one place.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("wishlist")}
                  className="group flex h-12 shrink-0 items-center gap-2 rounded-full bg-signal px-6 text-sm font-semibold text-black transition-[transform,background-color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-white"
                >
                  View saved
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </section>

            <section aria-labelledby="recent">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 id="recent" className="text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold tracking-[-0.035em]">
                  Recent transactions
                </h2>
                {transactions.length > 3 && (
                  <button
                    type="button"
                    onClick={() => setTab("transactions")}
                    className="text-sm font-semibold text-black/60 underline underline-offset-4 transition-colors duration-150 hover:text-black"
                  >
                    View all {transactions.length}
                  </button>
                )}
              </div>
              {transactions.length > 0 ? (
                <TransactionRows items={transactions.slice(0, 3)} />
              ) : (
                <div className="border-t border-b border-black/15 py-12">
                  <p className="text-xl font-semibold tracking-[-0.03em]">No transactions yet.</p>
                  <p className="mt-1 text-black/60">Your purchases will be listed here.</p>
                  <Link to={`${base}/Category/all`} className={`${pill(true)} mt-5 w-fit`}>
                    Start shopping
                  </Link>
                </div>
              )}
            </section>
          </motion.div>
        )}

        {/* ------------------------------------------------------ transactions */}
        {tab === "transactions" && (
          <motion.section key="transactions" {...rise} aria-labelledby="ledger">
            <h2 id="ledger" className="mb-4 text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold tracking-[-0.035em]">
              Transaction history
            </h2>
            {transactions.length > 0 ? (
              <>
                {/* filters: status and amount */}
                <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <ul className="flex flex-wrap gap-2" aria-label="Filter by status">
                    {([
                      ["ALL", "All", transactions.length],
                      ["COMPLETED", "Paid", countStatus("COMPLETED")],
                      ["PENDING", "Pending", countStatus("PENDING")],
                      ["FAILED", "Failed", countStatus("FAILED")],
                    ] as const).map(([value, label, count]) => (
                      <li key={value}>
                        <button
                          type="button"
                          aria-pressed={statusFilter === value}
                          onClick={() => setStatusFilter(value)}
                          className={pill(statusFilter === value)}
                        >
                          {label}
                          <span className="text-xs tabular-nums opacity-60">{count}</span>
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm text-black/60">Amount</span>
                    {([["Min", minAmount, setMinAmount], ["Max", maxAmount, setMaxAmount]] as const).map(([label, value, set]) => (
                      <label key={label} className="relative block">
                        <span className="sr-only">{label} amount in dollars</span>
                        <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-black/60">
                          {label} $
                        </span>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          value={value}
                          onChange={(event) => set(event.target.value)}
                          className="h-11 w-36 rounded-full border-0 bg-white pl-[4.25rem] pr-4 text-[15px] ring-1 ring-black/15 transition-shadow duration-150 ease-out-strong focus:outline-none focus:ring-2 focus:ring-signal-ink [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </label>
                    ))}
                    {filtersOn && (
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter("ALL")
                          setMinAmount("")
                          setMaxAmount("")
                        }}
                        className="text-sm font-semibold text-black/60 underline underline-offset-4 transition-colors duration-150 hover:text-black"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                </div>

                {filtered.length > 0 ? (
                  <>
                    <TransactionRows items={filtered} wide />
                    {filtersOn && (
                      <p className="mt-4 text-sm text-black/60" aria-live="polite">
                        Showing {filtered.length} of {transactions.length} transactions
                      </p>
                    )}
                  </>
                ) : (
                  <div className="border-t border-b border-black/15 py-12" aria-live="polite">
                    <p className="text-xl font-semibold tracking-[-0.03em]">No transactions match.</p>
                    <p className="mt-1 text-black/60">Try a different status or amount range.</p>
                  </div>
                )}
              </>
            ) : (
              <div className="border-t border-b border-black/15 py-12">
                <p className="text-xl font-semibold tracking-[-0.03em]">No transactions yet.</p>
                <p className="mt-1 text-black/60">When you buy something, it will appear here.</p>
                <Link to={`${base}/Category/all`} className={`${pill(true)} mt-5 w-fit`}>
                  Start shopping
                </Link>
              </div>
            )}
          </motion.section>
        )}

        {/* ---------------------------------------------------------- wishlist */}
        {tab === "wishlist" && (
          <motion.section key="wishlist" {...rise} aria-labelledby="saved">
            <h2 id="saved" className="mb-6 text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold tracking-[-0.035em]">
              Saved devices
            </h2>
            {saved.length > 0 ? (
              <ul className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {saved.map((device) => {
                  const inBag = cartQuantity(device.DeviceId)
                  const soldOut = device.Quantity <= 0
                  const path = `${base}/Device/${device.DeviceId}`
                  return (
                    <li key={device.DeviceId} className="group flex h-full flex-col">
                      <div className="relative">
                        <Link
                          to={path}
                          aria-label={`${device.DeviceName}, ${money(device.Price)}`}
                          className="block aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-black/[0.06]"
                        >
                          <DeviceImage
                            src={optimizeImage(device.Images?.[0], 700, { resize: true })}
                            alt=""
                            label={device.DeviceName}
                            className="h-full w-full object-cover transition-transform duration-700 ease-out-strong [@media(hover:hover)]:group-hover:scale-[1.05]"
                          />
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(device.DeviceId)}
                          aria-label={`Remove ${device.DeviceName} from saved devices`}
                          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-black transition-[transform,background-color] duration-150 ease-out-strong active:scale-95 [@media(hover:hover)]:hover:bg-white"
                        >
                          <Heart className="h-[18px] w-[18px] fill-black" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-4 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm text-black/60">{device.Brand}</p>
                          <h3
                            className="mt-0.5 line-clamp-2 min-h-[3.1rem] text-lg font-semibold leading-snug tracking-[-0.02em]"
                            title={device.DeviceName}
                          >
                            <Link to={path} className="[@media(hover:hover)]:hover:text-signal-ink">
                              {device.DeviceName}
                            </Link>
                          </h3>
                        </div>
                        <p className="shrink-0 text-lg font-semibold tracking-[-0.02em]">{money(device.Price)}</p>
                      </div>
                      <p className="mb-4 mt-1 text-[13px] text-black/60">
                        {device.Condition}
                        {soldOut && <span> · Sold out</span>}
                      </p>
                      <button
                        type="button"
                        disabled={soldOut}
                        onClick={() => addToCart(device.DeviceId)}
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
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="border-t border-b border-black/15 py-12">
                <p className="text-xl font-semibold tracking-[-0.03em]">Nothing saved yet.</p>
                <p className="mt-1 text-black/60">Tap the heart on any device to keep it here.</p>
                <Link to={`${base}/Category/all`} className={`${pill(true)} mt-5 w-fit`}>
                  Browse devices
                </Link>
              </div>
            )}
          </motion.section>
        )}

        {/* ---------------------------------------------------------- settings */}
        {tab === "settings" && (
          <motion.section key="settings" {...rise} aria-labelledby="details" className="max-w-3xl">
            <h2 id="details" className="mb-4 text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold tracking-[-0.035em]">
              Account details
            </h2>
            <dl>
              <LedgerRow label="Username" value={user.username} />
              <LedgerRow label="Email" value={user.identifier} />
              <LedgerRow label="Sign-in method" value={isGoogle ? "Google" : "Email and password"} />
              <LedgerRow label="Member since" value={longDate(user.createdAt)} />
            </dl>
          </motion.section>
        )}
      </div>
    </div>
  )
}
