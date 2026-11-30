import { useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
// Photos: Unsplash (free licence), chosen to match the site: light, editorial, real tech in use.
import aboutHeader from "../assets/about-header.jpg"
import aboutStory from "../assets/about-story.jpg"
import aboutMission from "../assets/about-mission.jpg"

const milestones = [
  { year: "2015", title: "Foundation", text: "A small online store with a clear filter: only technology worth living with." },
  { year: "2017", title: "Expansion", text: "Laptops, tablets, and smart home. First physical showroom opened." },
  { year: "2019", title: "Service layer", text: "Premium support and a loyalty program. 25,000 customers." },
  { year: "2021", title: "Presence", text: "Three new locations. Introduction of Gizmo-branded accessories." },
  { year: "2023", title: "Experience", text: "A complete redesign, AR previews, a quieter and more intentional interface." },
  { year: "Today", title: "Continuing", text: "Still guided by the same principle: fewer, better things." },
]

const principles = [
  { title: "Editorial", label: "standard", description: "Only products that pass an internal bar for design, durability, and honest utility." },
  { title: "Honest", label: "pricing", description: "Clear information, transparent availability, and no technical theater at checkout." },
  { title: "Real", label: "people", description: "Support that feels human, from setup questions to the rare thing going wrong." },
]

const stats = [
  { value: "8+", label: "Years", detail: "Since our first storefront" },
  { value: "50K+", label: "Customers", detail: "Across every showroom" },
  { value: "120+", label: "Brands", detail: "Held to one standard" },
]

const team = [
  { name: "Alex Johnson", title: "Founder & CEO" },
  { name: "Sarah Chen", title: "CTO" },
  { name: "Michael Rodriguez", title: "Head of Product" },
  { name: "Priya Patel", title: "Customer Experience" },
]

const contact = [
  { title: "Visit", lines: ["123 Tech Avenue", "San Francisco, CA 94107"] },
  { title: "Email", lines: ["info@gizmostore.com", "support@gizmostore.com"] },
  { title: "Hours", lines: ["Mon–Fri  9am – 6pm", "Sat  10am – 4pm"] },
]

// One short rise as each section arrives; nothing loops or competes.
const arrive = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] as [number, number, number, number] },
}

const heading = "text-balance text-[clamp(2.2rem,5vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.045em]"

export const AboutUs = () => {
  const { UserId } = useParams()
  const base = UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="bg-[var(--paper)] pb-24 pt-[6.5rem] font-display text-[var(--ink)] sm:pt-[7rem]">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12">
        {/* ------------------------------------------------------------ header */}
        <header>
          <h1 className="text-balance text-[clamp(2.8rem,7.4vw,6.75rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
            Technology as{" "}
            <span className="font-normal italic text-black/50">an object of desire.</span>
          </h1>
          <p className="mt-5 max-w-[56ch] text-base leading-7 text-black/60 sm:text-lg">
            A carefully curated marketplace for people who believe the best technology should feel inevitable, not
            overwhelming.
          </p>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-black/70">
            <span>Est. 2015</span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-signal ring-1 ring-black/20" />
            <span>Premium technology</span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-signal ring-1 ring-black/20" />
            <span>Curated collection</span>
          </p>
          <div className="mt-8 aspect-[2/1] overflow-hidden rounded-[2rem] bg-black/[0.06] ring-1 ring-black/[0.06] sm:aspect-[5/2]">
            <img src={aboutHeader} alt="" className="h-full w-full object-cover object-center" />
          </div>
        </header>

        {/* ------------------------------------------------------------- story */}
        <motion.section {...arrive} className="mt-24 sm:mt-32" aria-labelledby="story">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <h2 id="story" className={heading}>
              Built with <span className="font-normal italic text-black/50">restraint.</span>
            </h2>
            <div className="space-y-5 text-base leading-7 text-black/70 sm:text-lg sm:leading-8">
              <p>
                Founded in 2015, Gizmo began with a quiet conviction: that technology should feel considered, not
                overwhelming. What started as a small curated store has grown into a destination for people who care
                about both performance and presence.
              </p>
              <p>
                Every product we offer is selected with the same editorial eye we bring to the interface itself:
                fewer options, higher standards, clearer decisions.
              </p>
            </div>
          </div>

          <dl className="mt-14 grid gap-0 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="border-t border-black/15 py-6 sm:pr-8">
                <dd className="text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-none tracking-[-0.045em]">
                  {stat.value}
                </dd>
                <dt className="mt-3 text-lg font-semibold tracking-[-0.02em]">{stat.label}</dt>
                <p className="mt-1 text-[15px] text-black/60">{stat.detail}</p>
              </div>
            ))}
          </dl>

          <div className="mt-10 aspect-[2/1] overflow-hidden rounded-[2rem] bg-black/[0.06] ring-1 ring-black/[0.06] sm:aspect-[5/2]">
            <img src={aboutStory} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_42%]" />
          </div>
        </motion.section>

        {/* ----------------------------------------------------------- journey */}
        <motion.section {...arrive} className="mt-24 sm:mt-32" aria-labelledby="journey">
          <h2 id="journey" className={heading}>
            Milestones, <span className="font-normal italic text-black/50">not noise.</span>
          </h2>
          <ol className="mt-10">
            {milestones.map((item) => (
              <li
                key={item.year}
                className="grid gap-x-10 gap-y-1 border-t border-black/15 py-6 last:border-b sm:grid-cols-[8rem_14rem_1fr] sm:items-baseline"
              >
                <span className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold tracking-[-0.035em]">{item.year}</span>
                <span className="text-lg font-semibold tracking-[-0.02em]">{item.title}</span>
                <p className="max-w-[56ch] text-[15px] leading-7 text-black/60">{item.text}</p>
              </li>
            ))}
          </ol>
        </motion.section>

        {/* ----------------------------------------------------------- mission */}
        <motion.section {...arrive} className="mt-24 sm:mt-32" aria-labelledby="mission">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div className="aspect-[4/3] overflow-hidden rounded-[2rem] bg-black/[0.06] ring-1 ring-black/[0.06]">
              <img src={aboutMission} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </div>
            <div>
              <h2 id="mission" className={heading}>
                Access without <span className="font-normal italic text-black/50">compromise.</span>
              </h2>
              <p className="mt-5 max-w-[48ch] text-base leading-7 text-black/70 sm:text-lg sm:leading-8">
                We believe the best technology should be understandable, well-supported, and available to people who
                simply want things that work beautifully.
              </p>
            </div>
          </div>

          <ul className="mt-14">
            {principles.map((p) => (
              <li
                key={p.title}
                className="grid gap-2 border-t border-black/15 py-6 last:border-b lg:grid-cols-[1fr_minmax(0,28rem)] lg:items-baseline lg:gap-16"
              >
                <h3 className="text-[clamp(1.75rem,3.4vw,3rem)] font-semibold leading-none tracking-[-0.04em]">
                  {p.title} <span className="font-normal italic text-black/50">{p.label}</span>
                </h3>
                <p className="text-[15px] leading-7 text-black/60 sm:text-base">{p.description}</p>
              </li>
            ))}
          </ul>
        </motion.section>

        {/* -------------------------------------------------------------- team */}
        <motion.section {...arrive} className="mt-24 sm:mt-32" aria-labelledby="team">
          <h2 id="team" className={heading}>
            The people who <span className="font-normal italic text-black/50">shape the experience.</span>
          </h2>
          <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4">
            {team.map((person) => (
              <li key={person.name} className="border-t border-black/15 py-6 sm:pr-8">
                <p className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-tight tracking-[-0.035em]">{person.name}</p>
                <p className="mt-1 text-[15px] text-black/60">{person.title}</p>
              </li>
            ))}
          </ul>
        </motion.section>

        {/* ----------------------------------------------------------- contact */}
        <motion.section {...arrive} className="mt-24 sm:mt-32" aria-labelledby="contact">
          <h2 id="contact" className={heading}>
            Get <span className="font-normal italic text-black/50">in touch.</span>
          </h2>
          <dl className="mt-10 grid sm:grid-cols-3">
            {contact.map((item) => (
              <div key={item.title} className="border-t border-black/15 py-6 sm:pr-8">
                <dt className="text-sm text-black/60">{item.title}</dt>
                <dd className="mt-2 text-lg font-semibold leading-snug tracking-[-0.02em]">
                  {item.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </motion.section>

        {/* --------------------------------------------------------------- end */}
        <motion.section
          {...arrive}
          className="on-dark mt-24 rounded-[2rem] bg-black p-8 text-white sm:mt-32 sm:p-12 lg:p-16"
          aria-labelledby="closing"
        >
          <h2 id="closing" className="text-balance text-[clamp(2.4rem,6vw,5.5rem)] font-semibold leading-[0.96] tracking-[-0.045em]">
            Discover technology <span className="font-normal italic text-white/50">worth keeping.</span>
          </h2>
          <p className="mt-5 max-w-[48ch] text-base leading-7 text-white/60 sm:text-lg">
            Browse a collection chosen for performance, design, and longevity.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to={`${base}/Category/all`}
              className="flex h-14 items-center gap-2 rounded-full bg-signal px-8 text-[15px] font-semibold text-black transition-[transform,background-color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-white"
            >
              Shop collection
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link
              to={`${base}/contactus`}
              className="flex h-14 items-center rounded-full px-7 text-[15px] font-semibold text-white ring-1 ring-inset ring-white/25 transition-[transform,background-color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-white/10"
            >
              Contact us
            </Link>
          </div>
        </motion.section>
      </div>
    </div>
  )
}

export default AboutUs
