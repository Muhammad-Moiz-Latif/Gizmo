import { useEffect, useState } from "react"
import { Check, X } from "lucide-react"
import { AccordionList } from "../components/info/AccordionList"
import type { AccordionItem } from "../components/info/AccordionList"
import { Arrive, ClosingPanel, Ledger, PageHeader, PageShell, SectionTitle } from "../components/info/InfoPage"

// Rates, windows and policy wording, kept word for word.
const shippingMethods = [
    {
        title: "Standard",
        time: "3–5 business days",
        price: "$5.99",
        note: "Free on orders over $50",
        featured: false,
    },
    {
        title: "Express",
        time: "1–2 business days",
        price: "$12.99",
        note: "Free on orders over $100",
        featured: true,
    },
    {
        title: "Same-day",
        time: "Available in select areas",
        price: "$19.99",
        note: "Order before 11am local time",
        featured: false,
    },
]

const shippingSteps = [
    {
        title: "Order placed",
        text: "You'll receive a confirmation email with your order number and details.",
    },
    {
        title: "Order processing",
        text: "We verify payment and prepare your items. Typically 1–2 business days.",
    },
    {
        title: "Order shipped",
        text: "A shipping confirmation email arrives with tracking so you can follow along.",
    },
    {
        title: "Order delivered",
        text: "Your package has arrived. We'll send a delivery confirmation once it does.",
    },
]

const internationalRates = [
    "Standard International — 7–14 business days ($19.99)",
    "Express International — 3–5 business days ($39.99)",
    "Free international shipping on orders over $200",
]

const internationalNotes = [
    "Import duties and taxes are not included in the product price or shipping cost.",
    "The recipient is responsible for all customs duties, taxes, and fees.",
    "Delivery times may be affected by customs processing in your country.",
    "Some products may not be eligible for international shipping due to regulations.",
]

const shippingFaqs: AccordionItem[] = [
    {
        id: "track-order",
        question: "How can I track my order?",
        answer:
            "Once your order ships, you'll get a confirmation email with a tracking number. You can also track it from Order History in your account.",
    },
    {
        id: "shipping-address",
        question: "Can I change my shipping address after placing an order?",
        answer:
            "Within 1 hour of placing your order, yes — contact us immediately. After that window we usually can't change it once processing has started.",
    },
    {
        id: "shipping-restrictions",
        question: "Are there any shipping restrictions?",
        answer:
            "Some products can't ship to certain locations due to local regulations or carrier restrictions — this is noted on the product page. We also can't ship to P.O. boxes for express or same-day delivery.",
    },
    {
        id: "delivery-estimate",
        question: "Why is my delivery estimate longer than usual?",
        answer:
            "High order volume, weather, or carrier delays can extend delivery windows, especially around holidays. Your shipping confirmation always has the latest estimate.",
    },
]

const returnStats = [
    { value: "30", label: "Day window", detail: "For most items, full refund" },
    { value: "3–5", label: "Days to refund", detail: "After we receive your return" },
    { value: "+10%", label: "Store credit bonus", detail: "If you skip the refund" },
]

const returnSteps = [
    {
        title: "Initiate return",
        text: "Log in, find your order, and select “Return Items,” or contact us directly.",
    },
    {
        title: "Print label",
        text: "We'll email a prepaid return shipping label — just print it out.",
    },
    {
        title: "Package items",
        text: "Pack everything in its original packaging with all accessories and docs.",
    },
    {
        title: "Ship return",
        text: "Drop the package at any authorized location or schedule a pickup.",
    },
]

const eligible = [
    "Unopened items in original packaging",
    "Defective or damaged products (reported within 48 hours)",
    "Items that don't match the product description",
    "Incorrect items received",
    "Gifts, with a gift receipt",
]

const notEligible = [
    "Items marked as final sale or clearance",
    "Products with removed tags or packaging",
    "Items showing signs of use or wear",
    "Digital downloads or activated software",
    "Personalized or custom-made items",
]

const refundMethods = [
    {
        title: "Original payment method",
        text: "Card, PayPal, or other methods are refunded back to the original source.",
    },
    {
        title: "Store credit",
        text: "Choose store credit instead of a refund and get an extra 10% in value.",
    },
    {
        title: "Gift returns",
        text: "Returns with a gift receipt are issued as a gift card at the current price.",
    },
]

const returnFaqs: AccordionItem[] = [
    {
        id: "return-shipping",
        question: "Do I have to pay for return shipping?",
        answer:
            "Standard returns get a prepaid label at no cost. Preference-based returns (not defects or our error) have a $5.99 fee deducted from the refund.",
    },
    {
        id: "exchange-process",
        question: "How do exchanges work?",
        answer:
            "Start a return and choose “Exchange” instead — pick the replacement during that flow. We ship the new item right away, without waiting for the original to arrive back.",
    },
    {
        id: "partial-returns",
        question: "Can I return part of my order?",
        answer:
            "Yes — select just the items you want to return during the process. The rest of the order is unaffected.",
    },
    {
        id: "late-returns",
        question: "What if my return is past the 30-day window?",
        answer:
            "Late returns may still be accepted case-by-case, usually as store credit or with a restocking fee. Contact support to talk it through.",
    },
]

const support = [
  { title: "Visit us", lines: ["123 Tech Avenue", "San Francisco, CA 94107"] },
  {
    title: "Email us",
    lines: ["returns@gizmostore.com", "shipping@gizmostore.com"],
    hrefs: ["mailto:returns@gizmostore.com", "mailto:shipping@gizmostore.com"],
  },
  { title: "Hours", lines: ["Mon–Fri  9am – 6pm", "Sat  10am – 4pm", "Sun  Closed"] },
]

const gap = "mt-20 sm:mt-28"

/** Numbered ruled rows: the order matters, so the step count stays. */
function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="mt-10">
      {steps.map((step, i) => (
        <li
          key={step.title}
          className="grid gap-x-10 gap-y-1 border-t border-black/15 py-6 last:border-b sm:grid-cols-[5rem_16rem_1fr] sm:items-center"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-signal text-lg font-semibold tabular-nums ring-1 ring-black/15">
            {i + 1}
          </span>
          <span className="text-lg font-semibold tracking-[-0.02em]">{step.title}</span>
          <p className="max-w-[56ch] text-[15px] leading-7 text-black/60 sm:text-base">{step.text}</p>
        </li>
      ))}
    </ol>
  )
}

function RuledList({ lines, icon }: { lines: string[]; icon?: "yes" | "no" }) {
  return (
    <ul>
      {lines.map((line) => (
        <li key={line} className="flex items-start gap-4 border-t border-black/15 py-4 last:border-b">
          {icon ? (
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-1 ${
                icon === "yes" ? "bg-signal text-black ring-black/30" : "text-black/60 ring-black/20"
              }`}
            >
              {icon === "yes" ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : <X className="h-3.5 w-3.5" strokeWidth={2.5} />}
            </span>
          ) : null}
          <span className="text-base leading-7 text-black/80">{line}</span>
        </li>
      ))}
    </ul>
  )
}

export const Shipping = () => {
  const [tab, setTab] = useState<"shipping" | "returns">("shipping")

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const tabs = [
    { id: "shipping" as const, label: "Shipping" },
    { id: "returns" as const, label: "Returns" },
  ]

  return (
    <PageShell>
      <PageHeader title="Fast to arrive," italic="easy to send back.">
        Everything on delivery times, tracking, and how returns and refunds actually work.
      </PageHeader>

      <div role="tablist" aria-label="Shipping or returns" className="mt-10 flex gap-2">
        {tabs.map((t) => {
          const selected = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={selected}
              aria-controls={`panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`h-11 rounded-full px-6 text-[15px] font-semibold ring-1 transition-[transform,background-color] duration-150 ease-out-strong active:scale-[0.97] ${
                selected
                  ? "bg-signal text-black ring-black/20"
                  : "text-black/70 ring-black/15 [@media(hover:hover)]:hover:bg-black/[0.04]"
              }`}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {tab === "shipping" ? (
        <div role="tabpanel" id="panel-shipping" aria-labelledby="tab-shipping" className="mt-14 sm:mt-16">
          <Arrive labelledBy="methods">
            <SectionTitle id="methods" title="Choose your" italic="delivery speed." />
            <dl className="mt-10 grid sm:grid-cols-3 sm:gap-x-4">
              {shippingMethods.map((method) => (
                <div
                  key={method.title}
                  className={
                    method.featured
                      ? "rounded-2xl bg-signal px-5 py-6 max-sm:my-3 sm:px-6"
                      : "border-t border-black/15 py-6 sm:pr-8"
                  }
                >
                  <dt className="flex flex-wrap items-center gap-3 text-lg font-semibold tracking-[-0.02em]">
                    {method.title}
                    {method.featured && (
                      <span className="rounded-full bg-black px-3 py-1 text-[13px] font-semibold leading-none text-white">
                        Most popular
                      </span>
                    )}
                  </dt>
                  <dd className="mt-1 text-[15px] text-black/60">{method.time}</dd>
                  <dd className="mt-6 text-[clamp(2.5rem,5vw,4rem)] font-semibold leading-none tracking-[-0.045em]">
                    {method.price}
                  </dd>
                  <dd className="mt-3 text-[15px] text-black/60">{method.note}</dd>
                </div>
              ))}
            </dl>
          </Arrive>

          <Arrive className={gap} labelledBy="process">
            <SectionTitle id="process" title="From click to" italic="doorstep." />
            <Steps steps={shippingSteps} />
          </Arrive>

          <Arrive className={gap} labelledBy="international">
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <SectionTitle id="international" title="International" italic="shipping." />
                <p className="mt-5 max-w-[48ch] text-base leading-7 text-black/70 sm:text-lg sm:leading-8">
                  We ship to over 50 countries. Transit time typically runs 7–14 business days, and import duties or
                  taxes may apply depending on your destination.
                </p>
                <div className="mt-8">
                  <RuledList lines={internationalRates} />
                </div>
              </div>
              <div>
                <h3 className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold tracking-[-0.035em]">
                  Important <span className="font-normal italic text-black/50">information</span>
                </h3>
                <div className="mt-5">
                  <RuledList lines={internationalNotes} />
                </div>
              </div>
            </div>
          </Arrive>

          <Arrive className={gap} labelledBy="shipping-faq">
            <SectionTitle id="shipping-faq" title="Shipping" italic="questions." />
            <div className="mt-10">
              <AccordionList items={shippingFaqs} />
            </div>
          </Arrive>
        </div>
      ) : (
        <div role="tabpanel" id="panel-returns" aria-labelledby="tab-returns" className="mt-14 sm:mt-16">
          <Arrive labelledBy="policy">
            <SectionTitle id="policy" title="Returns, made" italic="straightforward." />
            <dl className="mt-10 grid sm:grid-cols-3">
              {returnStats.map((stat, i) => (
                <div
                  key={stat.label}
                  className={
                    i === 0
                      ? "rounded-2xl bg-signal px-5 py-6 sm:-ml-6 sm:mr-4 sm:px-6"
                      : "border-t border-black/15 py-6 sm:pr-8"
                  }
                >
                  <dd className="text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-none tracking-[-0.045em]">
                    {stat.value}
                  </dd>
                  <dt className="mt-3 text-lg font-semibold tracking-[-0.02em]">{stat.label}</dt>
                  <dd className="mt-1 text-[15px] text-black/60">{stat.detail}</dd>
                </div>
              ))}
            </dl>
          </Arrive>

          <Arrive className={gap} labelledBy="return-process">
            <SectionTitle id="return-process" title="How a return" italic="actually works." />
            <Steps steps={returnSteps} />
          </Arrive>

          <Arrive className={gap} labelledBy="eligibility">
            <SectionTitle id="eligibility" title="What qualifies" italic="for a return." />
            <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <h3 className="mb-4 text-lg font-semibold tracking-[-0.02em]">Eligible</h3>
                <RuledList lines={eligible} icon="yes" />
              </div>
              <div>
                <h3 className="mb-4 text-lg font-semibold tracking-[-0.02em]">Not eligible</h3>
                <RuledList lines={notEligible} icon="no" />
              </div>
            </div>
          </Arrive>

          <Arrive className={gap} labelledBy="refunds">
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <SectionTitle id="refunds" title="How refunds" italic="work." />
                <div className="mt-5 max-w-[48ch] space-y-4 text-base leading-7 text-black/70 sm:text-lg sm:leading-8">
                  <p>
                    Once we receive and inspect your return, we&rsquo;ll email you to confirm it arrived, then let you
                    know if the refund was approved.
                  </p>
                  <p>
                    If approved, the credit goes back to your original payment method within 3–5 business days — banks
                    can take another 5–10 days to show it on your statement.
                  </p>
                </div>
                <p className="mt-6 max-w-[48ch] rounded-2xl bg-signal-wash p-5 text-[15px] font-medium leading-7 text-black/80">
                  Shipping costs are non-refundable. If your order shipped free, the standard shipping cost is deducted
                  from the refund.
                </p>
              </div>
              <div>
                <h3 className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold tracking-[-0.035em]">
                  Refund <span className="font-normal italic text-black/50">methods</span>
                </h3>
                <ul className="mt-5">
                  {refundMethods.map((method) => (
                    <li key={method.title} className="border-t border-black/15 py-5 last:border-b">
                      <p className="text-lg font-semibold tracking-[-0.02em]">{method.title}</p>
                      <p className="mt-1 max-w-[48ch] text-[15px] leading-7 text-black/60">{method.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Arrive>

          <Arrive className={gap} labelledBy="return-faq">
            <SectionTitle id="return-faq" title="Return" italic="questions." />
            <div className="mt-10">
              <AccordionList items={returnFaqs} />
            </div>
          </Arrive>
        </div>
      )}

      <Arrive className="mt-24 sm:mt-32" labelledBy="support">
        <SectionTitle id="support" title="We're here" italic="when you need us." />
        <div className="mt-10">
          <Ledger items={support} />
        </div>
      </Arrive>

      <ClosingPanel title="We're here to" italic="help." action="Contact support" to="contactus">
        Our support team is ready to help with any shipping or return question.
      </ClosingPanel>
    </PageShell>
  )
}

export default Shipping
