import { useState } from "react"
import { SectionHeading } from "./SectionHeading"

// The owner's six service promises, kept word for word.
const promises = [
  {
    title: "Fast",
    label: "Delivery",
    description: "From checkout to doorstep without the unnecessary wait. Selected products can arrive the same day.",
  },
  {
    title: "More",
    label: "Choice",
    description: "From everyday essentials to the latest gadgets, everything you need lives under one roof.",
  },
  {
    title: "Safe",
    label: "Shopping",
    description: "Buy with confidence through our guarantee, warranty options, and straightforward customer care.",
  },
  {
    title: "Real",
    label: "Support",
    description: "Questions, setup help, or something went wrong? Our support team is here whenever you need it.",
  },
  {
    title: "Easy",
    label: "Returns",
    description: "Plans change. Returning something shouldn't become a project. We've kept the process simple.",
  },
  {
    title: "Your",
    label: "Community",
    description: "Reviews, recommendations, conversations and discoveries from people who love technology too.",
  },
]

/**
 * "More than just tech": the six promises speak the hero's own language: ruled bars of big
 * type. Point at, focus or tap a bar and it opens as a highlighter band with its sentence,
 * while the others compress. One is always open, so the screen is never just titles.
 */
export function Promises() {
  const [active, setActive] = useState(0)

  return (
    <section className="flex h-[100svh] min-h-[36rem] flex-col bg-white pb-4 pt-[5.5rem] font-display text-[var(--ink)] sm:pb-6 sm:pt-[6rem]">
      <div className="mx-auto flex min-h-0 w-full max-w-[1500px] flex-1 flex-col px-4 sm:px-8 lg:px-12">
        <SectionHeading title="More than" italic="just tech.">
          Great technology isn&rsquo;t only about what&rsquo;s inside the box. It&rsquo;s about everything around it.
        </SectionHeading>

        <ul className="mt-4 flex min-h-0 flex-1 flex-col sm:mt-6">
          {promises.map((promise, index) => {
            const open = index === active
            return (
              <li
                key={promise.title}
                className="min-h-0 border-t border-black/15 py-1 last:border-b"
                style={{ flex: `${open ? 3.2 : 1} 1 0%`, transition: "flex-grow 420ms var(--ease-out)" }}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onClick={() => setActive(index)}
                  className={`flex h-full w-full flex-col justify-center gap-1 rounded-2xl px-3 text-left transition-colors duration-200 ease-out-strong sm:flex-row sm:items-center sm:justify-between sm:gap-10 sm:px-5 ${
                    open ? "bg-signal" : "[@media(hover:hover)]:hover:bg-black/[0.03]"
                  }`}
                >
                  <span className="text-[clamp(1.75rem,min(5.2vw,6.6svh),5rem)] font-semibold leading-none tracking-[-0.04em]">
                    {promise.title}{" "}
                    <span className={`font-normal italic ${open ? "text-black/60" : "text-black/50"}`}>
                      {promise.label}
                    </span>
                  </span>
                  <span
                    className={`max-w-[36ch] text-[15px] leading-6 transition-opacity duration-300 ease-out-strong sm:text-base sm:leading-7 ${
                      open ? "block opacity-100" : "hidden opacity-0 sm:block"
                    } ${open ? "text-black/80" : "sm:invisible"}`}
                  >
                    {promise.description}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
