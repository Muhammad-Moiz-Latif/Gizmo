import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { Link, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, ArrowRight, Check, Heart } from "lucide-react"
import type { RootState } from "../state/store"
import { useCartWishlist } from "@/hooks/useCartWishlist"
import { optimizeImage } from "@/utils/image"
import { DeviceImage } from "../components/landing/DeviceImage"
import { ProductCardSkeleton } from "../components/ProductCardSkeleton"

const DEVICES_PER_PAGE = 8

const money = (value: number) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

interface CategoryItem {
  CategoryId: string
  CategoryName: string
  Image: string
  Description?: string
}

/** The shop: one category (or everything) as photographs with hairline captions. */
export const ProductsPage: React.FC = () => {
  const { CategoryId, UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`

  const devices = useSelector((state: RootState) => state.device.devices)
  const devicesLoading = useSelector((state: RootState) => state.device.isLoading)
  const devicesFetched = useSelector((state: RootState) => state.device.hasFetched)
  const rawCategories = useSelector((state: RootState) => state.category.categories)
  const { isWishlisted, toggleWishlist, addToCart, cartQuantity } = useCartWishlist()

  const [currentPage, setCurrentPage] = useState(1)
  useEffect(() => setCurrentPage(1), [CategoryId])

  const categories = (Array.isArray(rawCategories) ? rawCategories : []) as unknown as CategoryItem[]
  const allDevices = useMemo(() => (Array.isArray(devices) ? devices : []), [devices])
  const isAll = CategoryId === "all"
  const category = categories.find((c) => c.CategoryId === CategoryId)

  const filtered = useMemo(
    () => (isAll ? allDevices : allDevices.filter((d) => (d as { categoryid?: string }).categoryid === CategoryId)),
    [allDevices, isAll, CategoryId]
  )
  const countFor = (id: string) => allDevices.filter((d) => (d as { categoryid?: string }).categoryid === id).length

  const totalPages = Math.ceil(filtered.length / DEVICES_PER_PAGE)
  const pageItems = filtered.slice((currentPage - 1) * DEVICES_PER_PAGE, currentPage * DEVICES_PER_PAGE)

  const title = isAll ? "All devices" : category?.CategoryName ?? "Devices"
  const italic = isAll ? "on one shelf." : "on the shelf."
  const blurb = isAll
    ? "Every brand and category we stock, in one place."
    : category?.Description ?? "Curated devices, ready to ship."
  const loading = !devicesFetched || devicesLoading

  const goToPage = (page: number) => {
    window.scrollTo({ top: 0, behavior: "smooth" })
    setCurrentPage(page)
  }

  const pill = (active: boolean) =>
    `flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-[transform,background-color,color,box-shadow] duration-150 ease-out-strong active:scale-[0.97] ${
      active
        ? "bg-signal text-black"
        : "text-black/70 ring-1 ring-inset ring-black/15 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white [@media(hover:hover)]:hover:ring-black"
    }`

  return (
    <div className="bg-[var(--paper)] pb-24 pt-[6.5rem] font-display text-[var(--ink)] sm:pt-[7rem]">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12">
        {/* ------------------------------------------------------------ header */}
        <header className="flex flex-col gap-6 pb-6 sm:pb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="min-w-0">
            <h1 className="text-balance text-[clamp(2.6rem,6.2vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
              {title}{" "}
              <span className="font-normal italic text-black/50">{italic}</span>
            </h1>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-6 text-black/60 sm:text-base">
              <span className="font-medium tabular-nums text-black">
                {loading ? "…" : filtered.length} {filtered.length === 1 ? "device" : "devices"}
              </span>
              <span aria-hidden="true"> · </span>
              {blurb}
            </p>
          </div>

          {/* what this category looks like: one photo, or a small fan of three for "all" */}
          <div className="hidden shrink-0 lg:block" aria-hidden="true">
            {isAll ? (
              <div className="flex">
                {categories.slice(0, 3).map((c, i) => (
                  <div
                    key={c.CategoryId}
                    className="-ml-8 h-36 w-36 overflow-hidden rounded-[1.5rem] bg-white shadow-[0_18px_36px_-14px_rgba(10,10,10,0.35)] ring-1 ring-black/[0.06] first:ml-0"
                    style={{ transform: `rotate(${(i - 1) * 5}deg)`, zIndex: i }}
                  >
                    <DeviceImage
                      src={optimizeImage(c.Image, 360, { resize: true })}
                      alt=""
                      label={c.CategoryName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : category ? (
              <div className="h-36 w-72 overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-black/[0.06]">
                <DeviceImage
                  src={optimizeImage(category.Image, 720, { resize: true })}
                  alt=""
                  label={category.CategoryName}
                  eager
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
          </div>
        </header>

        {/* ----------------------------------------------------- category pills */}
        <nav aria-label="Categories" className="-mx-4 mb-8 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
          <ul className="flex gap-2 border-t border-black/15 pt-4">
            <li>
              <Link to={`${base}/Category/all`} aria-current={isAll ? "page" : undefined} className={pill(isAll)}>
                All devices
                <span className="text-xs tabular-nums opacity-60">{loading ? "" : allDevices.length}</span>
              </Link>
            </li>
            {categories.map((c) => {
              const active = c.CategoryId === CategoryId
              return (
                <li key={c.CategoryId}>
                  <Link
                    to={`${base}/Category/${c.CategoryId}`}
                    aria-current={active ? "page" : undefined}
                    className={pill(active)}
                  >
                    {c.CategoryName}
                    <span className="text-xs tabular-nums opacity-60">{loading ? "" : countFor(c.CategoryId)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* ------------------------------------------------------------ products */}
        {loading ? (
          <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
            {Array.from({ length: DEVICES_PER_PAGE }).map((_, index) => (
              <ProductCardSkeleton key={index} index={index} />
            ))}
          </div>
        ) : pageItems.length > 0 ? (
          <motion.ul
            key={`${CategoryId}-${currentPage}`}
            initial="hidden"
            animate="shown"
            variants={{ shown: { transition: { staggerChildren: 0.04 } } }}
            className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {pageItems.map((device) => {
              const id = device.DeviceId
              const path = `${base}/Device/${id}`
              const saved = isWishlisted(id)
              const inBag = cartQuantity(id)
              const soldOut = device.Quantity <= 0
              const lowStock = device.Quantity > 0 && device.Quantity <= 5
              const first = device.Images?.[0]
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
                        src={optimizeImage(first, 700, { resize: true })}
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
                      onClick={() => toggleWishlist(id)}
                      aria-pressed={saved}
                      aria-label={saved ? `Remove ${device.DeviceName} from wishlist` : `Add ${device.DeviceName} to wishlist`}
                      className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-black transition-[transform,background-color] duration-150 ease-out-strong active:scale-95 [@media(hover:hover)]:hover:bg-white"
                    >
                      <Heart
                        className={`h-[18px] w-[18px] transition-colors duration-150 ${saved ? "fill-black" : ""}`}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm text-black/60">{device.Brand}</p>
                      <h2 className="mt-0.5 line-clamp-2 min-h-[3.1rem] text-lg font-semibold leading-snug tracking-[-0.02em]" title={device.DeviceName}>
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
          <div className="rounded-[1.5rem] bg-white px-6 py-20 text-center ring-1 ring-black/[0.06]">
            <p className="text-2xl font-semibold tracking-[-0.03em]">Nothing on this shelf yet.</p>
            <p className="mt-2 text-black/60">New devices are added regularly. Try another category.</p>
            <Link to={`${base}/Category/all`} className={`${pill(true)} mx-auto mt-6 w-fit`}>
              See all devices
            </Link>
          </div>
        )}

        {/* ---------------------------------------------------------- pagination */}
        {!loading && totalPages > 1 && (
          <nav aria-label="Pages" className="mt-16 flex items-center justify-between border-t border-black/15 pt-6">
            <p className="text-sm tabular-nums text-black/60">
              Page <span className="font-semibold text-black">{currentPage}</span> of {totalPages}
            </p>

            <ul className="hidden items-center gap-1.5 sm:flex">
              {Array.from({ length: totalPages }).map((_, i) => {
                const active = currentPage === i + 1
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => goToPage(i + 1)}
                      aria-label={`Page ${i + 1}`}
                      aria-current={active ? "page" : undefined}
                      className={`flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-semibold tabular-nums transition-[transform,background-color] duration-150 ease-out-strong active:scale-95 ${
                        active ? "bg-signal text-black" : "text-black/60 [@media(hover:hover)]:hover:bg-black/[0.06]"
                      }`}
                    >
                      {i + 1}
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => goToPage(Math.max(currentPage - 1, 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-inset ring-black/15 transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-95 disabled:opacity-30 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white disabled:[@media(hover:hover)]:hover:bg-transparent disabled:[@media(hover:hover)]:hover:text-black"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goToPage(Math.min(currentPage + 1, totalPages))}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-black text-white transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-95 disabled:opacity-30 [@media(hover:hover)]:hover:bg-signal [@media(hover:hover)]:hover:text-black disabled:[@media(hover:hover)]:hover:bg-black disabled:[@media(hover:hover)]:hover:text-white"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </nav>
        )}
      </div>
    </div>
  )
}
