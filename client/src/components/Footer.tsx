import React from "react"
import { Link, useLocation, useParams } from "react-router-dom"
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  MapPin,
  Mail,
  Phone,
  RefreshCw,
  Shield,
  Sparkles,
  Truck,
  Twitter,
  Youtube,
} from "lucide-react"

export const Footer: React.FC = () => {
  const { UserId } = useParams()
  const { pathname } = useLocation()
  // On the landing page the footer is the closing screen: call to action and footer in one viewport.
  const trimmed = pathname.replace(/\/+$/, "")
  const closing = trimmed === "/dashboard" || (UserId !== undefined && trimmed === `/dashboard/${UserId}`)
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`

  const exploreLinks = [
    { name: "Home", to: UserId === undefined ? "/" : `/dashboard/${UserId}` },
    { name: "Shop", to: `${base}/Category/all` },
    { name: "About Us", to: `${base}/aboutus` },
    { name: "Contact", to: `${base}/contactus` },
  ]

  const supportLinks = [
    { name: "FAQ", to: `${base}/faq` },
    { name: "Shipping & Returns", to: `${base}/shipping&returns` },
    { name: "Terms & Conditions", to: `${base}/terms&conditions` },
    { name: "Privacy Policy", to: `${base}/privacypolicy` },
  ]

  const socials = [
    { icon: Facebook, label: "Facebook" },
    { icon: Twitter, label: "Twitter" },
    { icon: Instagram, label: "Instagram" },
    { icon: Youtube, label: "YouTube" },
  ]

  const promises = [
    { icon: Truck, text: "Free shipping" },
    { icon: Shield, text: "Secure payments" },
    { icon: RefreshCw, text: "Easy returns" },
    { icon: Sparkles, text: "24/7 support" },
  ]

  // Every page except the landing page gets a very small footer: one row, no columns.
  if (!closing) {
    const all = [
      { name: "Shop", to: `${base}/Category/all` },
      { name: "About", to: `${base}/aboutus` },
      { name: "Contact", to: `${base}/contactus` },
      { name: "FAQ", to: `${base}/faq` },
      { name: "Shipping & Returns", to: `${base}/shipping&returns` },
      { name: "Terms", to: `${base}/terms&conditions` },
      { name: "Privacy", to: `${base}/privacypolicy` },
    ]
    return (
      <footer className="on-dark bg-black font-display text-white">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-4 px-4 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          <p className="flex items-baseline gap-3 text-sm text-white/60">
            <span className="text-lg font-semibold tracking-[-0.03em] text-white">Gizmo</span>
            &copy; {new Date().getFullYear()} All rights reserved.
          </p>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
              {all.map((item) => (
                <li key={item.name}>
                  <Link to={item.to} className="transition-colors duration-150 hover:text-signal">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </footer>
    )
  }

  const listGap = closing ? "mt-2 space-y-1.5 sm:mt-3 sm:space-y-2 lg:mt-4 lg:space-y-2.5" : "mt-5 space-y-3.5"
  const linkClass =
    "text-[15px] text-white/60 transition-colors duration-150 hover:text-signal"

  return (
    <footer
      className={`on-dark relative overflow-hidden bg-black font-display text-white ${
        closing ? "flex min-h-[100svh] flex-col pt-[4.75rem] sm:pt-[5.5rem] [@media(max-height:700px)]:!pt-[4.75rem]" : ""
      }`}
    >
      <div className={`mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 ${closing ? "flex flex-1 flex-col" : ""}`}>
        {closing && (
          <div className="flex flex-1 flex-col justify-center gap-5 py-5 sm:gap-7 sm:py-6">
            <h2 className="text-balance text-[clamp(2.25rem,min(8.2vw,10svh),8rem)] font-semibold leading-[0.94] tracking-[-0.045em]">
              Keep exploring.
              <br />
              <span className="font-normal italic text-white/50">Keep discovering.</span>
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`${base}/Category/all`}
                className="group flex h-12 items-center justify-center sm:h-14 gap-2 rounded-full bg-signal px-5 sm:px-8 text-[15px] font-semibold text-black transition-[transform,background-color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-white"
              >
                Shop the collection
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Link>
              <Link
                to={`${base}/contactus`}
                className="flex h-12 items-center justify-center rounded-full px-5 sm:h-14 sm:px-7 text-[15px] font-semibold text-white ring-1 ring-inset ring-white/25 transition-[transform,background-color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-white/10"
              >
                Contact us
              </Link>
            </div>
          </div>
        )}

        {/* Columns */}
        <div className={`grid grid-cols-2 border-t border-white/15 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] ${closing ? "gap-x-6 gap-y-4 py-5 sm:gap-10 sm:py-6 [@media(max-height:700px)]:!py-3" : "gap-12 py-14"}`}>
          <div className={closing ? "col-span-2 flex items-center justify-between md:col-span-1 md:block" : undefined}>
            <p className="text-2xl font-semibold tracking-[-0.03em]">Gizmo</p>
            <p className="mt-4 hidden max-w-[30ch] md:block text-[15px] leading-7 text-white/55">
              Technology, thoughtfully selected. Products worth discovering, service worth remembering.
            </p>
            <ul className={`flex gap-2 ${closing ? "md:mt-6" : "mt-6"}`}>
              {socials.map(({ icon: Icon, label }) => (
                <li key={label}>
                  <a
                    href="#"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-white/60 ring-1 ring-inset ring-white/15 transition-[color,background-color,box-shadow] duration-150 hover:text-signal hover:ring-signal"
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Explore">
            <h3 className="text-sm text-white/60">Explore</h3>
            <ul className={listGap}>
              {exploreLinks.map((item) => (
                <li key={item.name}>
                  <Link to={item.to} className={linkClass}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Support">
            <h3 className="text-sm text-white/60">Support</h3>
            <ul className={listGap}>
              {supportLinks.map((item) => (
                <li key={item.name}>
                  <Link to={item.to} className={linkClass}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={closing ? "col-span-2 md:col-span-1" : undefined}>
            <h3 className={`text-sm text-white/60 ${closing ? "hidden sm:block" : ""}`}>Get in touch</h3>
            <ul className={`${listGap} text-[15px] text-white/60`}>
              <li className={`gap-3 ${closing ? "hidden sm:flex [@media(max-height:700px)]:!hidden" : "flex"}`}>
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-white/60" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  123 Tech Street,
                  <br />
                  Gadget City, TC 12345
                </span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-1 h-4 w-4 shrink-0 text-white/60" strokeWidth={1.75} aria-hidden="true" />
                <a href="mailto:info@gizmo.com" className="transition-colors duration-150 hover:text-signal">
                  info@gizmo.com
                </a>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-1 h-4 w-4 shrink-0 text-white/60" strokeWidth={1.75} aria-hidden="true" />
                <a href="tel:+11234567890" className="tabular-nums transition-colors duration-150 hover:text-signal">
                  (123) 456-7890
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Promises */}
        {!closing && (
        <ul className="grid grid-cols-2 gap-6 border-t border-white/15 py-8 sm:grid-cols-4">
          {promises.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-white/55">
              <Icon className="h-4 w-4 text-white/60" strokeWidth={1.75} aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
        )}

        {/* Legal */}
        <div className={`flex border-t border-white/15 ${closing ? "flex-row items-center justify-between gap-3 py-3 sm:py-5" : "flex-col gap-3 py-8 sm:flex-row"} text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between`}>
          <p>&copy; {new Date().getFullYear()} Gizmo. All rights reserved.</p>
          <ul className="flex gap-6">
            <li>
              <Link to={`${base}/terms&conditions`} className="transition-colors duration-150 hover:text-signal">
                Terms
              </Link>
            </li>
            <li>
              <Link to={`${base}/privacypolicy`} className="transition-colors duration-150 hover:text-signal">
                Privacy
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* The one ghost wordmark, cropped by the page edge. */}
      {!closing && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none whitespace-nowrap text-center text-[clamp(8rem,31vw,30rem)] font-semibold leading-[0.74] tracking-[-0.05em] text-white/[0.05]"
        >
          Gizmo
        </div>
      )}
    </footer>
  )
}
