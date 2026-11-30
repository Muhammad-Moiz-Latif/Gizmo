import { useEffect, useMemo, useState } from "react"
import { Search, X } from "lucide-react"
import { inputClass } from "../components/auth/Field"
import { AccordionList } from "../components/info/AccordionList"
import type { AccordionItem } from "../components/info/AccordionList"
import { ClosingPanel, PageHeader, PageShell } from "../components/info/InfoPage"

interface FaqCategory {
  id: string
  name: string
  questions: AccordionItem[]
}

// The questions and answers, kept word for word.
const faqCategories: FaqCategory[] = [
    {
      id: "general",
      name: "General",
      questions: [
        {
          id: "what-is-gizmo",
          question: "What is Gizmo?",
          answer:
            "Gizmo is a technology retailer founded in 2015 with a mission to make cutting-edge technology accessible to everyone. We offer a curated selection of smartphones, laptops, tablets, smart home devices, and accessories.",
        },
        {
          id: "business-hours",
          question: "What are your business hours?",
          answer:
            "Our online store is available 24/7. Our physical locations are open Monday - Friday from 9am to 6pm, Saturday from 10am to 4pm, and closed on Sundays.",
        },
        {
          id: "contact-support",
          question: "How can I contact customer support?",
          answer:
            "You can reach our customer support team via email at support@gizmostore.com, by phone at (555) 123-4567, or through the live chat feature on our website. Our support team is available 24/7 to assist you.",
        },
      ],
    },
    {
      id: "products",
      name: "Products",
      questions: [
        {
          id: "product-warranty",
          question: "Do your products come with a warranty?",
          answer:
            "Yes, all our products come with a minimum 1-year manufacturer warranty. We also offer extended warranty options at checkout for additional peace of mind.",
        },
        {
          id: "product-authenticity",
          question: "How do you ensure product authenticity?",
          answer:
            "We source our products directly from authorized manufacturers and distributors. Each product undergoes a rigorous quality check before being listed on our store to ensure authenticity and optimal performance.",
        },
        {
          id: "product-compatibility",
          question: "How can I check if a product is compatible with my device?",
          answer:
            "Product pages include detailed compatibility information. You can also use our compatibility checker tool or contact our support team for personalized assistance.",
        },
      ],
    },
    {
      id: "orders",
      name: "Orders & Shipping",
      questions: [
        {
          id: "order-tracking",
          question: "How can I track my order?",
          answer:
            "Once your order ships, you'll receive a confirmation email with a tracking number. You can also track your order by logging into your account and visiting the 'Order History' section.",
        },
        {
          id: "shipping-time",
          question: "How long does shipping take?",
          answer:
            "Standard shipping typically takes 3-5 business days within the continental US. Express shipping (1-2 business days) and same-day delivery options are available in select areas.",
        },
        {
          id: "international-shipping",
          question: "Do you offer international shipping?",
          answer:
            "Yes, we ship to over 50 countries worldwide. International shipping times vary by location, typically ranging from 7-14 business days. Import duties and taxes may apply depending on your country's regulations.",
        },
      ],
    },
    {
      id: "returns",
      name: "Returns & Refunds",
      questions: [
        {
          id: "return-policy",
          question: "What is your return policy?",
          answer:
            "We offer a 30-day return policy for most products. Items must be in their original condition with all packaging and accessories. Some products may have specific return conditions, which are noted on the product page.",
        },
        {
          id: "refund-process",
          question: "How long does the refund process take?",
          answer:
            "Once we receive your returned item, we'll inspect it and process your refund within 3-5 business days. The funds may take an additional 3-7 business days to appear in your account, depending on your payment method and financial institution.",
        },
        {
          id: "damaged-items",
          question: "What if I receive a damaged item?",
          answer:
            "If you receive a damaged item, please contact our support team within 48 hours of delivery. We'll arrange for a return and replacement at no additional cost to you.",
        },
      ],
    },
]

const popular: FaqCategory = {
  id: "popular",
  name: "Popular",
  questions: [
    {
      id: "price-matching",
      question: "Do you offer price matching?",
      answer:
        "Yes, we offer price matching on identical products from authorized retailers. To request a price match, contact our customer service team with proof of the competitor's current price. Some exclusions apply.",
    },
    {
      id: "gift-card",
      question: "How do I redeem a gift card?",
      answer:
        "You can redeem a gift card during checkout by entering the gift card code in the designated field. Any remaining balance will be saved to your account for future purchases.",
    },
    {
      id: "technical-support",
      question: "Do you offer technical support?",
      answer:
        "Yes, we offer basic technical support for all products purchased from Gizmo. For complex issues, we'll connect you with the manufacturer's specialized support team.",
    },
    {
      id: "cancel-order",
      question: "Can I cancel my order?",
      answer:
        "Orders can be canceled within 1 hour of placement if they haven't entered processing. Log into your account or contact support immediately.",
    },
  ],
}

const categories: FaqCategory[] = [...faqCategories, popular]

export const FAQ = () => {
  const [query, setQuery] = useState("")
  const [activeTab, setActiveTab] = useState(categories[0].id)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const term = query.trim().toLowerCase()
  const searching = term !== ""

  const results = useMemo(
    () =>
      categories
        .map((category) => ({
          ...category,
          questions: category.questions.filter(
            (q) => q.question.toLowerCase().includes(term) || q.answer.toLowerCase().includes(term),
          ),
        }))
        .filter((category) => category.questions.length > 0),
    [term],
  )
  const resultCount = results.reduce((sum, category) => sum + category.questions.length, 0)
  const active = categories.find((category) => category.id === activeTab) ?? categories[0]

  return (
    <PageShell>
      <PageHeader title="Frequently" italic="asked questions.">
        Clear answers about our products, shipping, returns, and more.
      </PageHeader>

      <div className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-black/60"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions"
              aria-label="Search questions"
              className={`${inputClass} pl-11 ${query ? "pr-12" : ""}`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-black/60 transition-colors duration-150 hover:bg-black/[0.06] hover:text-black"
              >
                <X className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Wrapping pills on small screens, a ruled list from lg up. */}
          <ul className="mt-5 flex flex-wrap gap-2 lg:mt-6 lg:block">
            {categories.map((category) => {
              const isActive = !searching && category.id === activeTab
              return (
                <li key={category.id} className="lg:border-t lg:border-black/15 lg:last:border-b">
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setQuery("")
                      setActiveTab(category.id)
                    }}
                    className={`flex items-center gap-3 rounded-full px-4 py-2 text-left text-[15px] leading-snug transition-colors duration-150 ease-out-strong lg:my-1 lg:w-full lg:px-3 ${
                      isActive
                        ? "bg-signal font-semibold text-black"
                        : "text-black/70 ring-1 ring-inset ring-black/15 lg:text-black/60 lg:ring-0 [@media(hover:hover)]:hover:bg-black/[0.05] [@media(hover:hover)]:hover:text-black"
                    }`}
                  >
                    <span className="flex-1">{category.name}</span>
                    <span className={`tabular-nums ${isActive ? "text-black" : "text-black/60"}`}>{category.questions.length}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="min-w-0">
          {searching ? (
            <>
              <p aria-live="polite" className="text-sm font-medium text-black/70">
                {resultCount === 0
                  ? `No results for “${query.trim()}”`
                  : `${resultCount} ${resultCount === 1 ? "result" : "results"} for “${query.trim()}”`}
              </p>
              {resultCount === 0 ? (
                <div className="mt-6 border-y border-black/15 py-12">
                  <p className="max-w-[40ch] text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold leading-tight tracking-[-0.035em]">
                    Nothing matches that <span className="font-normal italic text-black/50">yet.</span>
                  </p>
                  <p className="mt-3 text-base text-black/60">Try a different word, or browse a category.</p>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mt-6 inline-flex h-12 items-center rounded-full bg-black px-6 text-[15px] font-semibold text-white transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-signal [@media(hover:hover)]:hover:text-black"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <div className="mt-6 space-y-10">
                  {results.map((category) => (
                    <section key={category.id} aria-label={category.name}>
                      <h2 className="mb-2 text-sm font-medium text-black/60">{category.name}</h2>
                      <AccordionList items={category.questions} />
                    </section>
                  ))}
                </div>
              )}
            </>
          ) : (
            <section aria-label={active.name}>
              <AccordionList key={active.id} items={active.questions} openFirst />
            </section>
          )}
        </div>
      </div>

      <ClosingPanel title="Couldn't find" italic="your answer?" action="Contact support" to="contactus">
        Our support team is ready to help with anything else you need.
      </ClosingPanel>
    </PageShell>
  )
}

export default FAQ
