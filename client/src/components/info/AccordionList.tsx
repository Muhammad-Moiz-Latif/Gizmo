import { useId, useState } from "react"
import { Plus } from "lucide-react"

export interface AccordionItem {
  id: string
  question: string
  answer: string
}

/**
 * Ruled question rows. The open row becomes a volt band, the same gesture as the landing page's
 * promise bars. Several rows can be open at once; the answer grows with a short ease-out.
 */
export function AccordionList({ items, openFirst = false }: { items: AccordionItem[]; openFirst?: boolean }) {
  const [open, setOpen] = useState<Record<string, boolean>>(() => (openFirst && items[0] ? { [items[0].id]: true } : {}))
  const prefix = useId()

  return (
    <ul>
      {items.map((item) => {
        const isOpen = !!open[item.id]
        const panelId = `${prefix}-${item.id}`
        return (
          <li key={item.id} className="border-t border-black/15 py-1 last:border-b">
            <div
              className={`rounded-2xl transition-colors duration-200 ease-out-strong ${
                isOpen ? "bg-signal" : "[@media(hover:hover)]:hover:bg-black/[0.03]"
              }`}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                  className="flex w-full items-center justify-between gap-6 rounded-2xl px-3 py-5 text-left sm:px-5"
                >
                  <span className="text-[clamp(1.15rem,1.9vw,1.55rem)] font-semibold leading-tight tracking-[-0.03em]">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1 transition-[transform,background-color] duration-200 ease-out-strong ${
                      isOpen ? "rotate-45 bg-black text-white ring-black" : "bg-transparent text-black ring-black/20"
                    }`}
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-hidden={!isOpen}
                className={`grid transition-[grid-template-rows,opacity] duration-[280ms] ease-out-strong motion-reduce:transition-none ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="max-w-[64ch] px-3 pb-6 text-base leading-7 text-black/80 sm:px-5">{item.answer}</p>
                </div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
