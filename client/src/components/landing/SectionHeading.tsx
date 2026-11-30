import type { ReactNode } from "react"

interface SectionHeadingProps {
  /** Bold first line. */
  title: string
  /** Light italic second line, the page's recurring headline rhythm. */
  italic: string
  /** Supporting paragraph, set to the right on wide screens. */
  children?: ReactNode
  dark?: boolean
}

export function SectionHeading({ title, italic, children, dark = false }: SectionHeadingProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,26rem)] lg:items-end lg:gap-16">
      <h2 className="text-balance font-display text-[clamp(2.5rem,5.2vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.04em]">
        {title}
        <br />
        <span className={`font-normal italic ${dark ? "text-white/50" : "text-black/50"}`}>{italic}</span>
      </h2>
      {children ? (
        <p className={`text-[15px] leading-7 sm:text-base ${dark ? "text-white/55" : "text-black/60"}`}>{children}</p>
      ) : null}
    </div>
  )
}
