import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Link, NavLink, useLocation, useNavigate, useParams } from "react-router-dom"
import { useSelector } from "react-redux"
import { ArrowUpRight, ChevronDown, Heart, Menu, Search, ShoppingBag, X } from "lucide-react"
import toast from "react-hot-toast"
import type { RootState } from "../state/store"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import { optimizeImage } from "@/utils/image"
import { getAvatarUrl, handleAvatarError } from "../utils/avatar"
import logo from "../assets/blockchain (1).png"
import { DeviceImage } from "./landing/DeviceImage"
import { WishListDropDown } from "./WishListDropDown"
import { CartDropDown } from "./CartDropDown"

interface UserNavbarProps {
  ImageURl: string
}

type Panel = "categories" | "help" | "search" | "wishlist" | "profile" | null

// Support pages live under one Help menu so the bar stays short. Legal pages stay in the footer.
const helpLinks = [
  { to: "faq", label: "FAQ", note: "Quick answers" },
  { to: "shipping&returns", label: "Shipping & Returns", note: "Delivery, refunds, exchanges" },
  { to: "contactus", label: "Contact", note: "Talk to a real person" },
]

interface CategoryItem {
  CategoryId: string
  CategoryName: string
  Image?: string
}

const money = (value: number) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

// Shared pieces of the panel and control styling, so the navbar reads as one system.
const panelClass =
  "absolute top-full z-[60] mt-3 overflow-hidden rounded-[1.5rem] bg-[var(--paper)] p-2 shadow-[0_24px_60px_-12px_rgba(10,10,10,0.28)] ring-1 ring-black/10"
const iconButton =
  "relative flex h-10 w-10 items-center justify-center rounded-full text-black/70 transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-95 [@media(hover:hover)]:hover:bg-black/[0.06] [@media(hover:hover)]:hover:text-black"
const badge =
  "absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-signal px-1 text-[11px] font-bold leading-none text-black ring-2 ring-[var(--paper)]"

export const UserNavbar: React.FC<UserNavbarProps> = ({ ImageURl }) => {
  const { UserId } = useParams()
  const navigate = useNavigate()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
  const { pathname } = useLocation()
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)")

  const [panel, setPanel] = useState<Panel>(null)
  const [isCart, setIsCart] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [query, setQuery] = useState("")
  const barRef = useRef<HTMLDivElement>(null)

  const wishList = useSelector((state: RootState) => state.wishList.list)
  const localWishList = useSelector((state: RootState) => state.localWishList.list)
  const cart = useSelector((state: RootState) => state.cart.list)
  const localCart = useSelector((state: RootState) => state.localCart.list)
  const devices = useSelector((state: RootState) => state.device.devices)
  const rawCategories = useSelector((state: RootState) => state.category.categories)
  const categories = (Array.isArray(rawCategories) ? rawCategories : []) as unknown as CategoryItem[]

  // Count only devices that still exist. Saved ids can outlive a deleted device, and a badge that
  // disagrees with the panel it opens is a bug. (Until the catalogue loads, fall back to the raw size.)
  const devicesFetched = useSelector((state: RootState) => state.device.hasFetched)
  const catalogue = useMemo(() => new Set((Array.isArray(devices) ? devices : []).map((d) => d.DeviceId)), [devices])
  const liveCount = (ids: string[]) => (devicesFetched ? ids.filter((id) => catalogue.has(id)).length : ids.length)
  const wishlistCount = liveCount(UserId === undefined ? localWishList : wishList)
  const cartCount = liveCount((UserId === undefined ? localCart.map((i) => i.deviceId) : cart.map((i) => i.DeviceId)))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Click outside or Escape closes whatever is open.
  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(event.target as Node)) setPanel(null)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPanel(null)
        setMobileOpen(false)
      }
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [])

  // Product search: the deferred query keeps typing responsive.
  const deferredQuery = useDeferredValue(query)
  const results = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    if (!q) return []
    return (Array.isArray(devices) ? devices : []).filter((d) => d.DeviceName?.toLowerCase().includes(q)).slice(0, 8)
  }, [deferredQuery, devices])

  function handleLogout() {
    if (UserId === undefined) {
      navigate("/Login")
      return
    }
    toast.success("Logout successful")
    localStorage.removeItem("Cart")
    localStorage.removeItem("WishList")
    setTimeout(() => {
      navigate("/dashboard", { replace: true })
      window.location.reload()
    }, 1000)
  }

  const closeAll = () => {
    setPanel(null)
    setMobileOpen(false)
  }

  // Hover opens on real pointers; touch and keyboard use the button.
  const hoverProps = (name: Exclude<Panel, "search" | null>) =>
    canHover
      ? { onMouseEnter: () => setPanel(name), onMouseLeave: () => setPanel((p) => (p === name ? null : p)) }
      : {}
  const toggle = (name: Exclude<Panel, null>) => setPanel((p) => (p === name ? null : name))

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex h-10 items-center rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.16em] transition-[background-color,color] duration-150 ease-out-strong ${
      isActive ? "bg-black text-white" : "text-black/65 [@media(hover:hover)]:hover:bg-black/[0.06] [@media(hover:hover)]:hover:text-black"
    }`

  const helpActive = /\/(faq|contactus|shipping(&|%26)returns)\/?$/i.test(pathname)

  const rowClass =
    "group flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-[15px] font-medium text-black/80 transition-[background-color,color] duration-150 ease-out-strong [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"

  return (
    <>
      <nav className="fixed left-0 top-0 z-50 w-full px-3 pt-3 font-display sm:px-5 lg:px-8 xl:px-12" aria-label="Main">
        <div ref={barRef} className="mx-auto max-w-[1500px]">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            className={`flex items-center justify-between rounded-full px-3 ring-1 backdrop-blur-xl transition-[height,background-color,box-shadow] duration-300 ease-out-strong sm:px-4 ${
              scrolled
                ? "h-[56px] bg-[rgb(247_247_245/0.97)] shadow-[0_10px_35px_rgba(0,0,0,0.09)] ring-black/10"
                : "h-[60px] bg-[rgb(247_247_245/0.82)] shadow-[0_6px_28px_rgba(0,0,0,0.045)] ring-black/[0.07]"
            }`}
          >
            {/* logo */}
            <Link to={base} onClick={closeAll} className="group flex shrink-0 items-center gap-2.5" aria-label="Gizmo home">
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-black transition-transform duration-300 ease-out-strong [@media(hover:hover)]:group-hover:scale-105">
                <img src={logo} alt="" className="w-[22px] object-contain brightness-0 invert" />
              </span>
              <span className="hidden text-[14px] font-semibold tracking-[0.15em] sm:block">GIZMO</span>
            </Link>

            {/* centre links (desktop) */}
            <div className="hidden items-center gap-1 lg:flex">
              <NavLink to={base} end className={linkClass} onClick={closeAll}>
                Home
              </NavLink>

              <div className="relative" {...hoverProps("categories")}>
                {/* The label goes to the shop (all devices); the arrow, or hovering, opens the category list. */}
                <div
                  className={`flex h-10 items-center rounded-full transition-[background-color,color] duration-150 ease-out-strong ${
                    pathname.includes("/Category/") ? "bg-black text-white" : panel === "categories" ? "bg-black/[0.06] text-black" : "text-black/65"
                  }`}
                >
                  <Link
                    to={`${base}/Category/all`}
                    onClick={closeAll}
                    className="flex h-10 items-center rounded-l-full pl-4 pr-1.5 text-[11px] font-semibold uppercase tracking-[0.16em]"
                  >
                    Categories
                  </Link>
                  <button
                    type="button"
                    aria-label="Show categories"
                    aria-expanded={panel === "categories"}
                    aria-haspopup="true"
                    onClick={() => toggle("categories")}
                    className="flex h-10 w-8 items-center justify-center rounded-r-full pr-1"
                  >
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ease-out-strong ${panel === "categories" ? "rotate-180" : ""}`}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <AnimatePresence>
                  {panel === "categories" && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className={`${panelClass} left-1/2 w-72 -translate-x-1/2`}
                    >
                      <p className="px-2.5 pb-1.5 pt-1.5 text-sm text-black/60">Browse collection</p>
                      <Link to={`${base}/Category/all`} onClick={closeAll} className={rowClass}>
                        <span className="font-semibold">All devices</span>
                        <ArrowUpRight className="h-4 w-4 opacity-0 transition-opacity duration-150 group-hover:opacity-70" strokeWidth={2} aria-hidden="true" />
                      </Link>
                      {categories.map((category) => (
                        <Link key={category.CategoryId} to={`${base}/Category/${category.CategoryId}`} onClick={closeAll} className={rowClass}>
                          <span className="flex min-w-0 items-center gap-3">
                            <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-black/[0.06]">
                              <DeviceImage
                                src={optimizeImage(category.Image, 96, { resize: true })}
                                alt=""
                                label={category.CategoryName}
                                className="h-full w-full object-cover"
                              />
                            </span>
                            <span className="truncate">{category.CategoryName}</span>
                          </span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-70" strokeWidth={2} aria-hidden="true" />
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <NavLink to={`${base}/aboutus`} className={linkClass} onClick={closeAll}>
                About
              </NavLink>

              <div className="relative" {...hoverProps("help")}>
                <button
                  type="button"
                  aria-expanded={panel === "help"}
                  aria-haspopup="true"
                  onClick={() => (canHover ? setPanel("help") : toggle("help"))}
                  className={`flex h-10 items-center gap-1.5 rounded-full pl-4 pr-3 text-[11px] font-semibold uppercase tracking-[0.16em] transition-[background-color,color] duration-150 ease-out-strong ${
                    helpActive ? "bg-black text-white" : panel === "help" ? "bg-black/[0.06] text-black" : "text-black/65"
                  }`}
                >
                  Help
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ease-out-strong ${panel === "help" ? "rotate-180" : ""}`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {panel === "help" && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className={`${panelClass} left-1/2 w-72 -translate-x-1/2`}
                    >
                      <p className="px-2.5 pb-1.5 pt-1.5 text-sm text-black/60">Help and support</p>
                      {helpLinks.map((link) => (
                        <Link key={link.to} to={`${base}/${link.to}`} onClick={closeAll} className={rowClass}>
                          <span className="min-w-0">
                            <span className="block font-semibold">{link.label}</span>
                            <span className="block text-[13px] opacity-60">{link.note}</span>
                          </span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-70" strokeWidth={2} aria-hidden="true" />
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* actions */}
            <div className="flex items-center gap-0.5 sm:gap-1">
              {/* search */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggle("search")}
                  aria-label="Search"
                  aria-expanded={panel === "search"}
                  className={iconButton}
                >
                  <Search className="h-[19px] w-[19px]" strokeWidth={1.75} aria-hidden="true" />
                </button>
                <AnimatePresence>
                  {panel === "search" && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className={`${panelClass} right-0 w-[min(22rem,calc(100vw-1.5rem))] p-3`}
                    >
                      <label className="relative block">
                        <span className="sr-only">Search devices</span>
                        <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-black/60" strokeWidth={1.75} aria-hidden="true" />
                        <input
                          type="search"
                          autoFocus
                          value={query}
                          onChange={(event) => setQuery(event.target.value)}
                          placeholder="Search for a device"
                          autoComplete="off"
                          className="h-12 w-full rounded-full border-0 bg-white pl-11 pr-4 text-[15px] ring-1 ring-black/10 transition-shadow duration-150 ease-out-strong placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-signal-ink [&::-webkit-search-cancel-button]:hidden"
                        />
                      </label>

                      {query.trim() !== "" && (
                        <div className="mt-2 max-h-72 overflow-y-auto" aria-live="polite">
                          {results.length > 0 ? (
                            results.map((device) => (
                              <Link
                                key={device.DeviceId}
                                to={`${base}/Device/${device.DeviceId}`}
                                onClick={() => {
                                  setPanel(null)
                                  setQuery("")
                                }}
                                className={`${rowClass} py-2`}
                              >
                                <span className="flex min-w-0 items-center gap-3">
                                  <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-black/[0.06]">
                                    <DeviceImage
                                      src={optimizeImage(device.Images?.[0], 112, { resize: true })}
                                      alt=""
                                      label={device.DeviceName}
                                      className="h-full w-full object-cover"
                                    />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block truncate font-semibold">{device.DeviceName}</span>
                                    <span className="block text-[13px] opacity-60">{money(device.Price)}</span>
                                  </span>
                                </span>
                                <ArrowUpRight className="h-4 w-4 shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-70" strokeWidth={2} aria-hidden="true" />
                              </Link>
                            ))
                          ) : (
                            <p className="px-2.5 py-4 text-[15px] text-black/60">Nothing matches &ldquo;{query.trim()}&rdquo;.</p>
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* wishlist */}
              <div className="relative" {...hoverProps("wishlist")}>
                <Link
                  to={`${base}/wishlist`}
                  onClick={closeAll}
                  aria-label={`Wishlist${wishlistCount > 0 ? `, ${wishlistCount} saved` : ""}`}
                  className={iconButton}
                >
                  <Heart className="h-[19px] w-[19px]" strokeWidth={1.75} aria-hidden="true" />
                  {wishlistCount > 0 && <span className={badge}>{wishlistCount}</span>}
                </Link>
                <AnimatePresence>{panel === "wishlist" && <WishListDropDown onNavigate={closeAll} />}</AnimatePresence>
              </div>

              {/* cart */}
              <button
                type="button"
                onClick={() => {
                  setIsCart(true)
                  closeAll()
                }}
                aria-label={`Shopping bag${cartCount > 0 ? `, ${cartCount} ${cartCount === 1 ? "item" : "items"}` : ""}`}
                className={iconButton}
              >
                <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.75} aria-hidden="true" />
                {cartCount > 0 && <span className={badge}>{cartCount}</span>}
              </button>

              {/* account */}
              <div className="relative ml-1" {...hoverProps("profile")}>
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-expanded={panel === "profile"}
                  aria-haspopup="true"
                  onClick={() => !canHover && toggle("profile")}
                  className="flex items-center gap-1 rounded-full p-0.5 transition-colors duration-150 ease-out-strong [@media(hover:hover)]:hover:bg-black/[0.05]"
                >
                  <img
                    src={getAvatarUrl(ImageURl)}
                    onError={handleAvatarError}
                    referrerPolicy="no-referrer"
                    alt=""
                    className="h-9 w-9 rounded-full bg-black/[0.06] object-cover ring-1 ring-black/10"
                  />
                  <ChevronDown
                    className={`hidden h-3.5 w-3.5 text-black/60 transition-transform duration-200 ease-out-strong sm:block ${panel === "profile" ? "rotate-180" : ""}`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence>
                  {panel === "profile" && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className={`${panelClass} right-0 w-56`}
                    >
                      {UserId && (
                        <NavLink to={`${base}/profile`} onClick={closeAll} className={rowClass}>
                          Profile
                        </NavLink>
                      )}
                      <button type="button" onClick={handleLogout} className={`${rowClass} w-full text-left`}>
                        {UserId === undefined ? "Login" : "Logout"}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* menu (phones and tablets) */}
              <button
                type="button"
                onClick={() => setMobileOpen((open) => !open)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                className={`${iconButton} ml-1 ring-1 ring-black/10 lg:hidden`}
              >
                {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /> : <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />}
              </button>
            </div>
          </motion.div>

          {/* mobile menu */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="mt-3 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-[1.75rem] bg-[var(--paper)] p-3 shadow-[0_24px_60px_-12px_rgba(10,10,10,0.28)] ring-1 ring-black/10 lg:hidden"
              >
                <NavLink to={base} end onClick={closeAll} className={({ isActive }) => `${rowClass} text-base ${isActive ? "bg-black text-white" : ""}`}>
                  Home
                </NavLink>
                <p className="px-2.5 pb-1 pt-4 text-sm text-black/60">Categories</p>
                <Link to={`${base}/Category/all`} onClick={closeAll} className={`${rowClass} ${pathname.endsWith("/Category/all") ? "bg-black text-white" : ""}`}>
                  All devices
                </Link>
                {categories.map((category) => (
                  <Link key={category.CategoryId} to={`${base}/Category/${category.CategoryId}`} onClick={closeAll} className={rowClass}>
                    {category.CategoryName}
                    <ArrowUpRight className="h-4 w-4 opacity-50" strokeWidth={2} aria-hidden="true" />
                  </Link>
                ))}
                <NavLink to={`${base}/aboutus`} onClick={closeAll} className={({ isActive }) => `${rowClass} mt-2 text-base ${isActive ? "bg-black text-white" : ""}`}>
                  About us
                </NavLink>
                <p className="px-2.5 pb-1 pt-4 text-sm text-black/60">Help</p>
                {helpLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={`${base}/${link.to}`}
                    onClick={closeAll}
                    className={({ isActive }) => `${rowClass} ${isActive ? "bg-black text-white" : ""}`}
                  >
                    {link.label}
                  </NavLink>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      <AnimatePresence>{isCart && <CartDropDown onClose={() => setIsCart(false)} />}</AnimatePresence>
    </>
  )
}
