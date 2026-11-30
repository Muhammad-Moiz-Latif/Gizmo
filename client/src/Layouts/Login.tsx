import { useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft } from "lucide-react"
import { AdminLogin } from "../pages/AdminLogin"
import { UserLogin } from "../pages/UserLogin"
import { UserSignup } from "../pages/UserSignup"
import logo from "../assets/blockchain.png"

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=640&h=640&fit=crop&q=75&auto=format`

// A small fan of real devices from the catalogue: this page loads before the shop's data does.
const fan = [
  { src: photo("1504608245011-62d9758c1bb9"), rotate: -7, x: 0 },
  { src: photo("1722153105551-cfea928e80de"), rotate: 3, x: 5.5 },
  { src: photo("1689872072441-5aed6df99448"), rotate: 9, x: 11 },
]

// What an account gives you; all of it already exists in the shop.
const perks = [
  { title: "A wishlist", detail: "that follows you across devices" },
  { title: "Your bag", detail: "saved until you are ready" },
  { title: "Every order", detail: "in one place" },
]

export const Login = () => {
  const [searchParams] = useSearchParams()
  const [isLogin, setIsLogin] = useState(true)
  // The admin sign-in has no visible link; it opens only at /Login?admin.
  const [isAdmin] = useState(searchParams.has("admin"))
  const navigate = useNavigate()

  const toggleForm = () => setIsLogin((current) => !current)

  return (
    <div className="grid min-h-[100svh] bg-[var(--paper)] font-display text-[var(--ink)] md:grid-cols-[1fr_1fr] lg:grid-cols-[1.05fr_1fr]">
      {/* ------------------------------------------------------------ panel
          Pinned to exactly one screen, so it fills the space whether the form beside it is short
          (log in) or tall (sign up, which scrolls). */}
      <aside className="on-dark relative hidden overflow-hidden bg-black text-white md:sticky md:top-0 md:flex md:h-[100svh] md:flex-col md:justify-between md:p-10 lg:p-14">
        <Link to="/dashboard" className="flex w-fit items-center gap-3" aria-label="Gizmo home">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white">
            <img src={logo} alt="" className="w-[22px] object-contain" />
          </span>
          <span className="text-[15px] font-semibold tracking-[0.15em]">GIZMO</span>
        </Link>

        <div>
          {!isAdmin && (
            <div className="relative mb-[min(2rem,3.5svh)] h-[min(10rem,18svh)]" aria-hidden="true">
              {fan.map((tile, i) => (
                <div
                  key={tile.src}
                  className="absolute top-0 aspect-square h-full overflow-hidden rounded-[1.5rem] bg-white/10 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.6)] ring-1 ring-white/10"
                  style={{ left: `calc(${tile.x} * min(1rem, 1.7svh))`, transform: `rotate(${tile.rotate}deg)`, zIndex: i }}
                >
                  <img src={tile.src} alt="" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}

          <h1 className="max-w-[12ch] text-[clamp(2.5rem,min(4.6vw,9svh),4.5rem)] font-semibold leading-[0.96] tracking-[-0.045em]">
            {isAdmin ? (
              <>
                Built for <span className="font-normal italic text-white/50">oversight.</span>
              </>
            ) : isLogin ? (
              <>
                From devices <span className="font-normal italic text-white/50">to dreams.</span>
              </>
            ) : (
              <>
                Make it <span className="font-normal italic text-white/50">yours.</span>
              </>
            )}
          </h1>
          <p className="mt-4 max-w-[34ch] text-base leading-7 text-white/60">
            {isAdmin
              ? "Manage listings, orders and the people who keep Gizmo running."
              : isLogin
                ? "Your marketplace for the technology worth owning."
                : "One account for your wishlist, your bag and every order."}
          </p>
        </div>

        <div>
          {!isAdmin && (
            <ul className="mb-4 [@media(max-height:640px)]:hidden">
              {perks.map((perk) => (
                <li key={perk.title} className="flex items-baseline justify-between gap-6 border-t border-white/15 py-2.5 last:border-b">
                  <span className="text-[17px] font-semibold tracking-[-0.02em]">{perk.title}</span>
                  <span className="text-[15px] text-white/60">{perk.detail}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-sm text-white/60">Secure sign-in &middot; Gizmo &copy; {new Date().getFullYear()}</p>
        </div>
      </aside>

      {/* ------------------------------------------------------------- form */}
      <main className="flex min-h-[100svh] flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="flex h-11 items-center gap-2 text-sm font-semibold text-black/70 transition-colors duration-150 hover:text-black"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            Back to shopping
          </button>

          {/* on phones the dark panel is hidden, so the name lives here */}
          <Link to="/dashboard" className="text-[15px] font-semibold tracking-[0.15em] md:hidden" aria-label="Gizmo home">
            GIZMO
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {isAdmin ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            >
              <h2 className="mb-8 text-[clamp(2.5rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
                Admin <span className="font-normal italic text-black/50">console.</span>
              </h2>
              <AdminLogin />
            </motion.div>
          ) : isLogin ? (
            <UserLogin toggleForm={toggleForm} />
          ) : (
            <UserSignup toggleForm={toggleForm} />
          )}
        </div>

        <p className="text-sm text-black/60 md:hidden">Secure sign-in</p>
      </main>
    </div>
  )
}
