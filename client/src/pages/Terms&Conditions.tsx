import { useEffect } from "react"
import { Arrive, ClosingPanel, Ledger, PageHeader, PageShell, SectionTitle } from "../components/info/InfoPage"
import { LegalDocument } from "../components/info/LegalDocument"
import type { LegalSection } from "../components/info/LegalDocument"

// The terms, kept word for word. Internal links use {{base}} so they stay inside the app.
const termsSections: LegalSection[] = [
        {
            id: "acceptance",
            title: "Acceptance of Terms",
            content: `
        <p>By accessing or using the Gizmo website, mobile applications, or any other services provided by Gizmo (collectively, the "Services"), you agree to be bound by these Terms and Conditions. If you do not agree to all of these terms, you may not access or use our Services.</p>
        <p class="mt-4">These Terms and Conditions apply to all visitors, users, and others who access or use the Services. By accessing or using the Services, you agree to be bound by these Terms and Conditions.</p>
      `,
        },
        {
            id: "user-accounts",
            title: "User Accounts",
            content: `
        <p>When you create an account with us, you must provide accurate, complete, and current information. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account.</p>
        <p class="mt-4">You are responsible for safeguarding the password that you use to access the Services and for any activities or actions under your password. We encourage you to use "strong" passwords (passwords that use a combination of upper and lower case letters, numbers, and symbols) with your account.</p>
        <p class="mt-4">You agree not to disclose your password to any third party. You must notify us immediately upon becoming aware of any breach of security or unauthorized use of your account.</p>
      `,
        },
        {
            id: "intellectual-property",
            title: "Intellectual Property",
            content: `
        <p>The Services and their original content, features, and functionality are and will remain the exclusive property of Gizmo and its licensors. The Services are protected by copyright, trademark, and other laws of both the United States and foreign countries.</p>
        <p class="mt-4">Our trademarks and trade dress may not be used in connection with any product or service without the prior written consent of Gizmo.</p>
        <p class="mt-4">You may not duplicate, copy, or reuse any portion of the HTML/CSS, JavaScript, or visual design elements or concepts without express written permission from Gizmo.</p>
      `,
        },
        {
            id: "prohibited-activities",
            title: "Prohibited Activities",
            content: `
        <p>You may not access or use the Services for any purpose other than that for which we make the Services available. The Services may not be used in connection with any commercial endeavors except those that are specifically endorsed or approved by us.</p>
        <p class="mt-4">As a user of the Services, you agree not to:</p>
        <ul class="list-disc pl-5 mt-3 space-y-2">
          <li>Systematically retrieve data or other content from the Services to create or compile, directly or indirectly, a collection, compilation, database, or directory without written permission from us.</li>
          <li>Make any unauthorized use of the Services, including collecting usernames and/or email addresses of users by electronic or other means for the purpose of sending unsolicited email, or creating user accounts by automated means or under false pretenses.</li>
          <li>Use the Services to advertise or offer to sell goods and services.</li>
          <li>Circumvent, disable, or otherwise interfere with security-related features of the Services.</li>
          <li>Engage in unauthorized framing of or linking to the Services.</li>
          <li>Trick, defraud, or mislead us and other users, especially in any attempt to learn sensitive account information such as user passwords.</li>
          <li>Attempt to impersonate another user or person or use the username of another user.</li>
        </ul>
      `,
        },
        {
            id: "privacy-policy",
            title: "Privacy Policy",
            content: `
        <p>We care about data privacy and security. Please review our <a href="{{base}}/privacypolicy" data-link>Privacy Policy</a>. By using the Services, you agree to be bound by our Privacy Policy, which is incorporated into these Terms and Conditions.</p>
        <p class="mt-4">Further, we do not knowingly accept, request, or solicit information from children or knowingly market to children. Therefore, if we receive actual knowledge that anyone under the age of 13 has provided personal information to us without the requisite and verifiable parental consent, we will delete that information from the Services as quickly as is reasonably practical.</p>
      `,
        },
        {
            id: "payment-terms",
            title: "Payment Terms",
            content: `
        <p>You agree to provide current, complete, and accurate purchase and account information for all purchases made via the Services. You further agree to promptly update account and payment information, including email address, payment method, and payment card expiration date, so that we can complete your transactions and contact you as needed.</p>
        <p class="mt-4">We reserve the right to refuse any order placed through the Services. We may, in our sole discretion, limit or cancel quantities purchased per person, per household, or per order. These restrictions may include orders placed by or under the same customer account, the same payment method, and/or orders that use the same billing or shipping address.</p>
        <p class="mt-4">Sales tax will be added to the price of purchases as deemed required by us. We may change prices at any time. All payments shall be in U.S. dollars.</p>
      `,
        },
        {
            id: "shipping-returns",
            title: "Shipping and Returns",
            content: `
        <p>Please review our <a href="{{base}}/shipping&returns" data-link>Shipping and Returns Policy</a> for more information on shipping methods, delivery times, and return procedures.</p>
        <p class="mt-4">By making a purchase through the Services, you agree to be bound by our Shipping and Returns Policy, which is incorporated into these Terms and Conditions.</p>
      `,
        },
        {
            id: "limitation-liability",
            title: "Limitation of Liability",
            content: `
        <p>In no event shall Gizmo, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from:</p>
        <ul class="list-disc pl-5 mt-3 space-y-2">
          <li>Your access to or use of or inability to access or use the Services;</li>
          <li>Any conduct or content of any third party on the Services;</li>
          <li>Any content obtained from the Services; and</li>
          <li>Unauthorized access, use or alteration of your transmissions or content, whether based on warranty, contract, tort (including negligence) or any other legal theory, whether or not we have been informed of the possibility of such damage.</li>
        </ul>
        <p class="mt-4">In jurisdictions where the exclusion or limitation of liability for consequential or incidental damages is not allowed, our liability shall be limited to the maximum extent permitted by law.</p>
      `,
        },
        {
            id: "dispute-resolution",
            title: "Dispute Resolution",
            content: `
        <p><strong class="text-black font-medium">Informal Negotiations</strong> — To expedite resolution and control the cost of any dispute, controversy, or claim related to these Terms and Conditions (each a "Dispute" and collectively, the "Disputes") brought by either you or us (individually, a "Party" and collectively, the "Parties"), the Parties agree to first attempt to negotiate any Dispute informally for at least thirty (30) days before initiating arbitration.</p>
        <p class="mt-4"><strong class="text-black font-medium">Binding Arbitration</strong> — If the Parties are unable to resolve a Dispute through informal negotiations, the Dispute shall be determined by binding arbitration. The arbitration will be conducted in the State of California, San Francisco County, unless you and Gizmo agree otherwise. The arbitration shall be conducted confidentially by a single, neutral arbitrator.</p>
        <p class="mt-4"><strong class="text-black font-medium">Restrictions</strong> — The Parties agree that any arbitration shall be limited to the Dispute between the Parties individually. To the full extent permitted by law, (a) no arbitration shall be joined with any other proceeding; (b) there is no right or authority for any Dispute to be arbitrated on a class-action basis; and (c) there is no right or authority for any Dispute to be brought in a purported representative capacity on behalf of the general public or any other persons.</p>
      `,
        },
        {
            id: "termination",
            title: "Termination",
            content: `
        <p>We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>
        <p class="mt-4">Upon termination, your right to use the Services will immediately cease. If you wish to terminate your account, you may simply discontinue using the Services, or notify us that you wish to delete your account.</p>
        <p class="mt-4">All provisions of the Terms which by their nature should survive termination shall survive termination, including, without limitation, ownership provisions, warranty disclaimers, indemnity and limitations of liability.</p>
      `,
        },
        {
            id: "changes-to-terms",
            title: "Changes to Terms",
            content: `
        <p>We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material, we will try to provide at least 30 days' notice prior to any new terms taking effect. What constitutes a material change will be determined at our sole discretion.</p>
        <p class="mt-4">By continuing to access or use our Services after those revisions become effective, you agree to be bound by the revised terms. If you do not agree to the new terms, please stop using the Services.</p>
      `,
        },
        {
            id: "governing-law",
            title: "Governing Law",
            content: `
        <p>These Terms shall be governed and construed in accordance with the laws of the State of California, United States, without regard to its conflict of law provisions.</p>
        <p class="mt-4">Our failure to enforce any right or provision of these Terms will not be considered a waiver of those rights. If any provision of these Terms is held to be invalid or unenforceable by a court, the remaining provisions of these Terms will remain in effect.</p>
      `,
        },
        {
            id: "contact-us",
            title: "Contact Us",
            content: `
        <p>If you have any questions about these Terms and Conditions, please contact us:</p>
        <ul class="list-disc pl-5 mt-3 space-y-2">
          <li>By email: <a href="mailto:legal@gizmostore.com" class="underline underline-offset-2 decoration-black/30 hover:decoration-black transition-colors">legal@gizmostore.com</a></li>
          <li>By phone: (555) 123-4567</li>
          <li>By mail: 123 Tech Avenue, San Francisco, CA 94107, United States</li>
        </ul>
      `,
        },
]

const inquiries = [
  {
    title: "Legal department",
    lines: ["legal@gizmostore.com", "(555) 123-4567 ext. 123"],
    hrefs: ["mailto:legal@gizmostore.com"],
  },
  { title: "Mailing address", lines: ["Gizmo Legal Department", "123 Tech Avenue", "San Francisco, CA 94107"] },
  { title: "Response time", lines: ["3–5 business days", "Monday – Friday", "9am – 5pm PT"] },
]

export const TermsConditions = () => {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <PageShell>
      <PageHeader
        size="md"
        title="Terms &"
        italic="Conditions."
        meta={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Last updated March 15, 2025</span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-signal ring-1 ring-black/20" />
            <span>Version 2.4</span>
          </span>
        }
      >
        Please read these terms carefully before using our services.
      </PageHeader>

      <LegalDocument
        sections={termsSections}
        overview={
          <>
            <p>
              These Terms and Conditions govern your use of the Gizmo website and services, including any content,
              functionality, and services offered on or through gizmostore.com.
            </p>
            <p>
              By using our Website, you accept and agree to be bound by these Terms and Conditions and our Privacy
              Policy. If you do not agree to these Terms and Conditions, you must not access or use our Website.
            </p>
            <p className="rounded-2xl bg-signal-wash p-5 text-[15px] leading-7 text-black/80">
              <strong className="font-semibold text-black">Legal agreement.</strong> This document contains important
              information about your legal rights, remedies, and obligations. By using our services, you agree to these
              terms.
            </p>
          </>
        }
      />

      <Arrive className="mt-24 sm:mt-32" labelledBy="disclaimer">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <SectionTitle id="disclaimer" title="Legal" italic="disclaimer." />
          <div className="max-w-[68ch] space-y-4 text-base leading-8 text-black/70 sm:text-[17px]">
            <p>
              The information provided on this Website is for general informational purposes only. All information on
              the Website is provided in good faith; however, we make no representation or warranty of any kind,
              express or implied, regarding the accuracy, adequacy, validity, reliability, availability, or
              completeness of any information on the Website.
            </p>
            <p>
              Under no circumstance shall we have any liability to you for any loss or damage of any kind incurred as a
              result of the use of the Website or reliance on any information provided on the Website. Your use of the
              Website and your reliance on any information on the Website is solely at your own risk.
            </p>
            <p className="rounded-2xl bg-signal-wash p-5 text-[15px] leading-7 text-black/80">
              <strong className="font-semibold text-black">For informational purposes only.</strong> This content does
              not constitute legal advice. Please consult a qualified legal professional for advice specific to your
              situation.
            </p>
          </div>
        </div>
      </Arrive>

      <Arrive className="mt-24 sm:mt-32" labelledBy="inquiries">
        <SectionTitle id="inquiries" title="Legal" italic="inquiries." />
        <p className="mt-4 max-w-[52ch] text-base leading-7 text-black/60 sm:text-lg">
          Have questions about our terms? Reach out to our legal team.
        </p>
        <div className="mt-8">
          <Ledger items={inquiries} />
        </div>
      </Arrive>

      <ClosingPanel title="Questions about" italic="our terms?" action="Contact support" to="contactus">
        Our team is ready to help clarify any part of these Terms and Conditions.
      </ClosingPanel>
    </PageShell>
  )
}

export default TermsConditions
