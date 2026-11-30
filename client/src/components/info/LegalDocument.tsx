import { useEffect, useMemo, useState } from "react"
import type { MouseEvent, ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronDown } from "lucide-react"
import { useBasePath } from "../../hooks/useBasePath"

export interface LegalSection {
  id: string
  title: string
  /** Trusted, static markup written in this repo (paragraphs, lists, h3, strong, links). */
  content: string
}

// The copy arrives as small HTML fragments. Their old utility classes are dropped and the
// whole document is typeset once, here, so every legal page reads the same way.
const prose =
  "max-w-[68ch] text-base leading-8 text-black/70 sm:text-[17px] " +
  "[&_p+p]:mt-4 [&_p+ul]:mt-4 [&_ul+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:pl-1 [&_li+li]:mt-2 " +
  "[&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:leading-snug [&_h3]:tracking-[-0.02em] [&_h3]:text-black " +
  "[&_h3:not(:first-child)]:mt-8 [&_strong]:font-semibold [&_strong]:text-black " +
  "legal-prose [&_a]:text-black"

/**
 * Long-form legal text: a ruled contents list that stays in view and marks where you are, and
 * every section open and readable. Used by Terms & Conditions and the Privacy Policy.
 */
export function LegalDocument({ sections, overview }: { sections: LegalSection[]; overview: ReactNode }) {
  const base = useBasePath()
  const navigate = useNavigate()
  const [active, setActive] = useState<string>("overview")
  const [tocOpen, setTocOpen] = useState(false)

  const html = useMemo(
    () =>
      sections.map((section) => ({
        ...section,
        content: section.content.replace(/\sclass="[^"]*"/g, "").replace(/\{\{base\}\}/g, base),
      })),
    [sections, base],
  )

  useEffect(() => {
    const ids = ["overview", ...sections.map((s) => s.id)]
    // The current section is the last one whose top has passed a line a third of the way down.
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.33
      let current = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [sections])

  // Links to other pages inside the copy are marked data-link and use the router, not a reload.
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    const link = (event.target as HTMLElement).closest("a[data-link]")
    if (link && !event.metaKey && !event.ctrlKey) {
      event.preventDefault()
      navigate(link.getAttribute("href") ?? base)
    }
  }

  const contents = [{ id: "overview", title: "Overview" }, ...sections]

  return (
    <div className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-20">
      <nav aria-label="Contents" className="lg:sticky lg:top-28 lg:self-start">
        {/* Below lg the list is a disclosure, so the text starts near the top of the screen. */}
        <button
          type="button"
          aria-expanded={tocOpen}
          aria-controls="legal-contents"
          onClick={() => setTocOpen((open) => !open)}
          className="flex h-12 w-full items-center justify-between rounded-full px-5 text-[15px] font-semibold ring-1 ring-inset ring-black/15 lg:hidden"
        >
          <span>
            Contents <span className="font-normal text-black/60">· {contents.find((c) => c.id === active)?.title}</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ease-out-strong ${tocOpen ? "rotate-180" : ""}`}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
        <ul
          id="legal-contents"
          className={`max-h-[calc(100svh-9rem)] overflow-y-auto lg:block lg:pr-2 ${tocOpen ? "mt-3 block" : "hidden"}`}
        >
          {contents.map((item) => {
            const isActive = active === item.id
            return (
              <li key={item.id} className="border-t border-black/15 last:border-b">
                <a
                  href={`#${item.id}`}
                  onClick={() => setTocOpen(false)}
                  aria-current={isActive ? "location" : undefined}
                  className={`my-1 block rounded-full px-3 py-1.5 text-[15px] leading-snug transition-colors duration-150 ease-out-strong ${
                    isActive ? "bg-signal font-semibold text-black" : "text-black/60 [@media(hover:hover)]:hover:bg-black/[0.05] [@media(hover:hover)]:hover:text-black"
                  }`}
                >
                  {item.title}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <div onClick={handleClick}>
        <section id="overview" className="scroll-mt-28 border-t border-black/15 pb-12 pt-8 lg:border-t-0 lg:pt-0">
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-none tracking-[-0.04em]">Overview</h2>
          <div className="mt-5 max-w-[68ch] space-y-4 text-base leading-8 text-black/70 sm:text-[17px]">{overview}</div>
        </section>

        {html.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-28 border-t border-black/15 pb-12 pt-8">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-none tracking-[-0.04em]">
              {section.title}
            </h2>
            <div className={`mt-5 ${prose}`} dangerouslySetInnerHTML={{ __html: section.content }} />
          </section>
        ))}
      </div>
    </div>
  )
}
