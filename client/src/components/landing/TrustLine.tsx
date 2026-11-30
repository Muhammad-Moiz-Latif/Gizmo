import { SectionHeading } from "./SectionHeading"

/**
 * The owner's trust claims, set as one sentence instead of a row of stat cards.
 * NOTE: these figures are the original copy; none of them is backed by data in the project.
 */
export function TrustLine() {
  return (
    <section className="bg-[var(--paper)] py-20 font-display text-[var(--ink)] sm:py-24 lg:py-32">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12">
        <SectionHeading title="Good company." italic="Great technology.">
          We work with the brands shaping the future of technology, and bring their best products together in one place.
        </SectionHeading>

        <p className="mt-14 max-w-[38ch] text-[clamp(1.5rem,3vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-black/50 lg:mt-20">
          Rated <span className="text-black">4.9 / 5</span> across{" "}
          <span className="text-black">10k+ verified reviews</span>. Named{" "}
          <span className="text-black">Best Tech Retailer</span> in 2025. Home to a{" "}
          <span className="text-black">500k+</span> community, and still growing.
        </p>
      </div>
    </section>
  )
}
