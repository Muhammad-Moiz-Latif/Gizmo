import React from "react"
import { Link, useParams } from "react-router-dom"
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

  const linkClass =
    "text-[15px] text-white/60 transition-colors duration-150 hover:text-signal"

  return (
    <footer className="on-dark relative overflow-hidden bg-black font-display text-white">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12">
        {/* Close */}
        <div className="flex items-end justify-between gap-8 pb-16 pt-24 sm:pb-20 sm:pt-32">
          <h2 className="text-balance text-[clamp(2.75rem,7vw,6rem)] font-semibold leading-[0.96] tracking-[-0.04em]">
            Keep exploring.
            <br />
            <span className="font-normal italic text-white/50">Keep discovering.</span>
          </h2>
          <Link
            to={`${base}/Category/all`}
            aria-label="Shop the collection"
            className="mb-2 flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-black transition-[transform,background-color] duration-200 ease-out-strong active:scale-95 sm:h-20 sm:w-20 [@media(hover:hover)]:hover:bg-signal"
          >
            <ArrowUpRight className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        {/* Columns */}
        <div className="grid gap-12 border-t border-white/15 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <p className="text-2xl font-semibold tracking-[-0.03em]">Gizmo</p>
            <p className="mt-4 max-w-[30ch] text-[15px] leading-7 text-white/55">
              Technology, thoughtfully selected. Products worth discovering, service worth remembering.
            </p>
            <ul className="mt-6 flex gap-2">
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
            <ul className="mt-5 space-y-3.5">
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
            <ul className="mt-5 space-y-3.5">
              {supportLinks.map((item) => (
                <li key={item.name}>
                  <Link to={item.to} className={linkClass}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm text-white/60">Get in touch</h3>
            <ul className="mt-5 space-y-3.5 text-[15px] text-white/60">
              <li className="flex gap-3">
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
        <ul className="grid grid-cols-2 gap-6 border-t border-white/15 py-8 sm:grid-cols-4">
          {promises.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-white/55">
              <Icon className="h-4 w-4 text-white/60" strokeWidth={1.75} aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>

        {/* Legal */}
        <div className="flex flex-col gap-3 border-t border-white/15 py-8 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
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
      <div
        aria-hidden="true"
        className="pointer-events-none select-none whitespace-nowrap text-center text-[clamp(8rem,31vw,30rem)] font-semibold leading-[0.74] tracking-[-0.05em] text-white/[0.05]"
      >
        Gizmo
      </div>
    </footer>
  )
}
