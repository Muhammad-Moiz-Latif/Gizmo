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

export function Promises() {
  return (
    <section className="bg-white py-20 font-display text-[var(--ink)] sm:py-24 lg:py-32">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12">
        <SectionHeading title="More than" italic="just tech.">
          Great technology isn&rsquo;t only about what&rsquo;s inside the box. It&rsquo;s about everything around it:
          finding it, buying it, receiving it, and knowing we&rsquo;re here when you need us.
        </SectionHeading>

        <ul className="mt-14 border-b border-black/15 lg:mt-20">
          {promises.map((promise) => (
            <li
              key={promise.title}
              className="grid gap-3 border-t border-black/15 py-7 sm:py-9 lg:grid-cols-[1fr_minmax(0,26rem)] lg:items-baseline lg:gap-16"
            >
              <h3 className="text-[clamp(2rem,4.2vw,3.75rem)] font-semibold leading-none tracking-[-0.04em]">
                {promise.title}{" "}
                <span className="font-normal italic text-black/50">{promise.label}</span>
              </h3>
              <p className="text-[15px] leading-7 text-black/60 sm:text-base">{promise.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
