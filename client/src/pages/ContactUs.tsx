import { useEffect, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { Link } from "react-router-dom"
import { Check, Loader2, Send } from "lucide-react"
import { Field, inputClass } from "../components/auth/Field"
import { Arrive, PageHeader, PageShell, SectionTitle } from "../components/info/InfoPage"
import { SelectField } from "../components/info/SelectField"
import { useBasePath } from "../hooks/useBasePath"

// Contact details and department copy, kept as supplied (placeholder details, see the handoff).
const quickContacts = [
  {
    label: "Call us",
    value: "+1 (555) 123-4567",
    href: "tel:+15551234567",
    note: "Our team picks up during business hours. Mon–Fri, 9am–6pm EST.",
  },
  {
    label: "Email us",
    value: "info@gizmostore.com",
    href: "mailto:info@gizmostore.com",
    note: "We answer every message we get. 24/7 email support.",
  },
  {
    label: "Visit us",
    value: "123 Tech Avenue, San Francisco, CA 94107",
    href: undefined,
    note: "Come say hello at our showroom.",
  },
]

const departments = [
  {
    name: "General inquiries",
    description: "For general questions about our products, services, or company.",
    email: "info@gizmostore.com",
    phone: "+1 (555) 123-4567",
  },
  {
    name: "Sales department",
    description: "For pricing, bulk orders, or business partnerships.",
    email: "sales@gizmostore.com",
    phone: "+1 (555) 234-5678",
  },
  {
    name: "Customer support",
    description: "For technical assistance, troubleshooting, or order issues.",
    email: "support@gizmostore.com",
    phone: "+1 (555) 345-6789",
  },
  {
    name: "Careers",
    description: "For job opportunities and life at Gizmo.",
    email: "careers@gizmostore.com",
    phone: "+1 (555) 456-7890",
  },
]

const hours = [
  { day: "Monday – Friday", hours: "9:00 AM – 6:00 PM EST" },
  { day: "Saturday", hours: "10:00 AM – 4:00 PM EST" },
  { day: "Sunday", hours: "Closed" },
]

const subjects = [
  "General Inquiry",
  "Product Question",
  "Order Status",
  "Return Request",
  "Technical Support",
  "Feedback",
  "Other",
]

const textareaClass = inputClass.replace("h-12", "min-h-[8.5rem] resize-none py-3").replace("rounded-full", "rounded-[1.5rem]")
// The form sits on a volt card: white fields, black focus ring (the olive ring is for light grounds).
const onVolt = (cls: string) => cls.replace("focus:ring-signal-ink", "focus:ring-black").replace("ring-black/15", "ring-black/25")
const fieldClass = onVolt(inputClass)
const areaClass = onVolt(textareaClass)
const underlineClass =
  "underline decoration-black/40 underline-offset-4 transition-colors duration-150 [@media(hover:hover)]:hover:decoration-black"

export const ContactUs = () => {
  const base = useBasePath()
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle")
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" })
  const [subjectError, setSubjectError] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // The form is a front-end demo (no endpoint exists): show sending, then the thank-you, then reset.
  useEffect(() => {
    if (status === "submitting") {
      const timer = window.setTimeout(() => setStatus("success"), 1500)
      return () => window.clearTimeout(timer)
    }
    if (status === "success") {
      const timer = window.setTimeout(() => {
        setStatus("idle")
        setForm({ name: "", email: "", subject: "", message: "" })
      }, 3000)
      return () => window.clearTimeout(timer)
    }
  }, [status])

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.subject) {
      setSubjectError(true)
      document.getElementById("subject")?.focus()
      return
    }
    setStatus("submitting")
  }

  return (
    <PageShell>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start lg:gap-16">
        <div>
          <PageHeader size="md" title="We're here" italic="to help.">
            Questions, feedback, or something gone wrong — reach out and a real person on our team will get back to you.
          </PageHeader>

          <dl className="mt-10">
            {quickContacts.map((item) => (
              <div
                key={item.label}
                className="grid gap-x-8 gap-y-1 border-t border-black/15 py-5 last:border-b sm:grid-cols-[7rem_1fr]"
              >
                <dt className="text-sm text-black/60 sm:pt-1.5">{item.label}</dt>
                <dd>
                  {item.href ? (
                    <a href={item.href} className="marker-link text-lg font-semibold tracking-[-0.02em]">
                      {item.value}
                    </a>
                  ) : (
                    <span className="text-lg font-semibold tracking-[-0.02em]">{item.value}</span>
                  )}
                  <p className="mt-1 text-[15px] leading-6 text-black/60">{item.note}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-[2rem] bg-signal p-6 sm:p-8 lg:mt-3">
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-none tracking-[-0.04em]">
            Send us <span className="font-normal italic text-black/60">a note.</span>
          </h2>

          {status === "success" ? (
            <div role="status" className="flex flex-col items-start py-12">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-white">
                <Check className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
              </span>
              <p className="mt-5 text-2xl font-semibold tracking-[-0.03em]">Message sent.</p>
              <p className="mt-2 max-w-[36ch] text-base leading-7 text-black/80">
                Thank you for reaching out — we&rsquo;ll get back to you as soon as possible.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="name" label="Your name">
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className={fieldClass}
                  />
                </Field>
                <Field id="email" label="Your email">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className={fieldClass}
                  />
                </Field>
              </div>

              <Field id="subject" label="Subject" error={subjectError ? "Please choose a subject." : undefined}>
                <SelectField
                  id="subject"
                  value={form.subject}
                  options={subjects}
                  placeholder="Select a subject"
                  invalid={subjectError}
                  describedBy={subjectError ? "subject-error" : undefined}
                  className={fieldClass}
                  onChange={(subject) => {
                    setForm((prev) => ({ ...prev, subject }))
                    setSubjectError(false)
                  }}
                />
              </Field>

              <Field id="message" label="How can we help?">
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  placeholder="Tell us a little about what you need"
                  value={form.message}
                  onChange={handleChange}
                  required
                  className={areaClass}
                />
              </Field>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="privacy"
                  required
                  className="h-[18px] w-[18px] shrink-0 cursor-pointer rounded accent-black"
                />
                <label htmlFor="privacy" className="text-[15px] text-black/80">
                  I agree to the{" "}
                  <Link to={`${base}/privacypolicy`} className={`font-medium text-black ${underlineClass}`}>
                    Privacy Policy
                  </Link>
                </label>
              </div>

              <button
                type="submit"
                disabled={status === "submitting"}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-black px-8 text-[15px] font-semibold text-white transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] disabled:opacity-70 sm:w-auto [@media(hover:hover)]:enabled:hover:bg-white [@media(hover:hover)]:enabled:hover:text-black"
              >
                {status === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" strokeWidth={2} aria-hidden="true" />
                    Sending…
                  </>
                ) : (
                  <>
                    Send message
                    <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      <Arrive className="mt-24 sm:mt-32" labelledBy="departments">
        <SectionTitle id="departments" title="Talk to the" italic="right team." />
        <ul className="mt-10">
          {departments.map((dept) => (
            <li
              key={dept.name}
              className="grid gap-x-10 gap-y-2 border-t border-black/15 py-6 last:border-b lg:grid-cols-[16rem_1fr_16rem] lg:items-baseline"
            >
              <h3 className="text-lg font-semibold tracking-[-0.02em]">{dept.name}</h3>
              <p className="max-w-[48ch] text-[15px] leading-7 text-black/60 sm:text-base">{dept.description}</p>
              <p className="text-[15px] leading-7 lg:text-right">
                <a href={`mailto:${dept.email}`} className="marker-link block w-fit lg:ml-auto">
                  {dept.email}
                </a>
                <a href={`tel:${dept.phone.replace(/[^\d+]/g, "")}`} className="marker-link block w-fit text-black/70 lg:ml-auto">
                  {dept.phone}
                </a>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[15px] text-black/60">We typically respond within 24 hours on business days.</p>
      </Arrive>

      <Arrive className="mt-24 sm:mt-32" labelledBy="hours">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionTitle id="hours" title="When we're" italic="available." />
            <dl className="mt-10">
              {hours.map((row) => (
                <div
                  key={row.day}
                  className="flex items-baseline justify-between gap-6 border-t border-black/15 py-5 last:border-b"
                >
                  <dt className="text-lg font-semibold tracking-[-0.02em]">{row.day}</dt>
                  <dd className="text-base text-black/70">{row.hours}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 max-w-[48ch] text-[15px] leading-7 text-black/60">
              We observe major holidays and may run limited hours — check the site for the current schedule.
            </p>
          </div>

          <div>
            <SectionTitle id="headquarters" title="Come say" italic="hello." />
            <dl className="mt-10">
              <div className="grid gap-1 border-t border-black/15 py-5 sm:grid-cols-[8rem_1fr] sm:gap-8">
                <dt className="text-sm text-black/60 sm:pt-1">Address</dt>
                <dd className="text-lg font-semibold leading-snug tracking-[-0.02em]">
                  123 Tech Avenue, San Francisco, CA 94107
                </dd>
              </div>
              <div className="grid gap-1 border-y border-black/15 py-5 sm:grid-cols-[8rem_1fr] sm:gap-8">
                <dt className="text-sm text-black/60 sm:pt-1">Directions</dt>
                <dd className="text-lg font-semibold leading-snug tracking-[-0.02em]">
                  SoMa district, two blocks from the Caltrain station.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Arrive>
    </PageShell>
  )
}

export default ContactUs
