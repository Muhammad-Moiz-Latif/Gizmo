import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import { useBasePath } from "../../hooks/useBasePath"

const ease = [0.23, 1, 0.32, 1] as [number, number, number, number]

/** Page frame shared by the info pages: paper ground, display type, the About page's width. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-[var(--paper)] pb-24 pt-[6.5rem] font-display text-[var(--ink)] sm:pt-[7rem]">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12">{children}</div>
    </div>
  )
}

/** The page headline in the site's rhythm: bold lead, regular italic tail. */
export function PageHeader({
  title,
  italic,
  children,
  meta,
  size = "lg",
}: {
  title: string
  italic: string
  children?: ReactNode
  meta?: ReactNode
  size?: "lg" | "md"
}) {
  return (
    <header>
      <h1
        className={`text-balance font-semibold leading-[0.95] tracking-[-0.045em] ${
          size === "lg" ? "text-[clamp(2.6rem,6.6vw,6rem)]" : "text-[clamp(2.4rem,5vw,4.75rem)]"
        }`}
      >
        {title} <span className="font-normal italic text-black/50">{italic}</span>
      </h1>
      {children ? <p className="mt-5 max-w-[52ch] text-base leading-7 text-black/60 sm:text-lg">{children}</p> : null}
      {meta ? <div className="mt-4 text-sm font-medium text-black/70">{meta}</div> : null}
    </header>
  )
}

/** One short rise as a section arrives. Nothing loops, nothing competes. */
export function Arrive({
  children,
  className = "",
  labelledBy,
}: {
  children: ReactNode
  className?: string
  labelledBy?: string
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4, ease }}
      className={className}
      aria-labelledby={labelledBy}
    >
      {children}
    </motion.section>
  )
}

export function SectionTitle({ id, title, italic }: { id?: string; title: string; italic: string }) {
  return (
    <h2
      id={id}
      className="text-balance text-[clamp(2rem,4.4vw,4rem)] font-semibold leading-[0.98] tracking-[-0.045em]"
    >
      {title} <span className="font-normal italic text-black/50">{italic}</span>
    </h2>
  )
}

export interface LedgerItem {
  title: string
  lines: string[]
  /** Optional mailto:/tel: link per line, same order as `lines` (leave a slot undefined for plain text). */
  hrefs?: (string | undefined)[]
}

/** Ruled columns: a small label, then the value in larger type. Used for contact details. */
export function Ledger({ items }: { items: LedgerItem[] }) {
  const cols = items.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
  return (
    <dl className={`grid ${cols}`}>
      {items.map((item) => (
        <div key={item.title} className="border-t border-black/15 py-6 sm:pr-8">
          <dt className="text-sm text-black/60">{item.title}</dt>
          <dd className="mt-2 text-lg font-semibold leading-snug tracking-[-0.02em]">
            {item.lines.map((line, i) =>
              item.hrefs?.[i] ? (
                <a
                  key={line}
                  href={item.hrefs[i]}
                  className="marker-link block w-fit"
                >
                  {line}
                </a>
              ) : (
                <span key={line} className="block">
                  {line}
                </span>
              ),
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The black closing panel the About page ends on, with a volt primary action. */
export function ClosingPanel({
  title,
  italic,
  children,
  action,
  to,
}: {
  title: string
  italic: string
  children: ReactNode
  action: string
  /** Route under the base path, e.g. "contactus". */
  to: string
}) {
  const base = useBasePath()
  return (
    <Arrive
      className="on-dark mt-24 rounded-[2rem] bg-black p-8 text-white sm:mt-32 sm:p-12 lg:p-16"
      labelledBy="closing"
    >
      <h2
        id="closing"
        className="text-balance text-[clamp(2.2rem,5.4vw,5rem)] font-semibold leading-[0.96] tracking-[-0.045em]"
      >
        {title} <span className="font-normal italic text-white/50">{italic}</span>
      </h2>
      <p className="mt-5 max-w-[48ch] text-base leading-7 text-white/60 sm:text-lg">{children}</p>
      <div className="mt-8">
        <Link
          to={`${base}/${to}`}
          className="inline-flex h-14 items-center gap-2 rounded-full bg-signal px-8 text-[15px] font-semibold text-black transition-[transform,background-color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-white"
        >
          {action}
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    </Arrive>
  )
}
