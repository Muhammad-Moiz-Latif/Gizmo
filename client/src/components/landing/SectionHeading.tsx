import type { ReactNode } from "react"

interface SectionHeadingProps {
  /** Bold first part. */
  title: string
  /** Light italic second part, the page's recurring headline rhythm. */
  italic: string
  /** Supporting paragraph, set to the right on wide screens. */
  children?: ReactNode
  /** Optional action, set at the right end of the heading row. */
  action?: ReactNode
  dark?: boolean
}

/**
 * Compact on purpose: every landing section is one screen tall, so the heading is a single
 * row (title, support line, action) and the content gets the rest of the height.
 */
export function SectionHeading({ title, italic, children, action, dark = false }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
      <h2 className="text-balance font-display text-[clamp(1.9rem,4.4vw,4rem)] font-semibold leading-[1] tracking-[-0.04em]">
        {title}{" "}
        <span className={`font-normal italic ${dark ? "text-white/50" : "text-black/50"}`}>{italic}</span>
      </h2>
      {children || action ? (
        <div className="flex items-center justify-between gap-6 sm:justify-end">
          {children ? (
            <p
              className={`hidden max-w-[30ch] text-[15px] leading-6 lg:block ${dark ? "text-white/60" : "text-black/60"}`}
            >
              {children}
            </p>
          ) : null}
          {action}
        </div>
      ) : null}
    </div>
  )
}
