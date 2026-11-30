import { useEffect } from "react"
import { Arrive, ClosingPanel, Ledger, PageHeader, PageShell, SectionTitle } from "../components/info/InfoPage"
import { LegalDocument } from "../components/info/LegalDocument"
import type { LegalSection } from "../components/info/LegalDocument"

// The policy, kept word for word.
const privacySections: LegalSection[] = [
    {
      id: "introduction",
      title: "Introduction",
      content: `
        <p>At Gizmo, we respect your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website gizmostore.com, including any other media form, media channel, mobile website, or mobile application related or connected to Gizmo (collectively, the "Site").</p>
        <p class="mt-4">Please read this Privacy Policy carefully. If you do not agree with the terms of this Privacy Policy, please do not access the Site.</p>
        <p class="mt-4">We reserve the right to make changes to this Privacy Policy at any time and for any reason. We will alert you about any changes by updating the "Last Updated" date of this Privacy Policy. Any changes or modifications will be effective immediately upon posting the updated Privacy Policy on the Site, and you waive the right to receive specific notice of each such change or modification.</p>
      `,
    },
    {
      id: "information-collection",
      title: "Information We Collect",
      content: `
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-0">Personal Data</h3>
        <p>Personally identifiable information, such as your name, shipping address, email address, telephone number, and demographic information, such as your age, gender, hometown, and interests, that you voluntarily give to us when you register with the Site or when you choose to participate in various activities related to the Site.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">Derivative Data</h3>
        <p>Information our servers automatically collect when you access the Site, such as your IP address, your browser type, your operating system, your access times, and the pages you have viewed directly before and after accessing the Site.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">Financial Data</h3>
        <p>Financial information, such as data related to your payment method (e.g. valid credit card number, card brand, expiration date) that we may collect when you purchase, order, return, exchange, or request information about our services from the Site. All financial information is stored by our payment processor.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">Mobile Device Data</h3>
        <p>Device information, such as your mobile device ID, model, and manufacturer, and information about the location of your device, if you access the Site from a mobile device.</p>
      `,
    },
    {
      id: "use-of-information",
      title: "Use of Your Information",
      content: `
        <p>Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Site to:</p>
        <ul class="list-disc pl-5 mt-3 space-y-1.5">
          <li>Create and manage your account.</li>
          <li>Process your orders and manage your transactions.</li>
          <li>Send you a newsletter or promotional materials.</li>
          <li>Email you regarding your account or order.</li>
          <li>Fulfill and manage purchases, orders, payments, and other transactions related to the Site.</li>
          <li>Monitor and analyze usage and trends to improve your experience with the Site.</li>
          <li>Notify you of updates to the Site.</li>
          <li>Offer new products, services, mobile applications, and/or recommendations to you.</li>
          <li>Prevent fraudulent transactions, monitor against theft, and protect against criminal activity.</li>
        </ul>
      `,
    },
    {
      id: "disclosure-of-information",
      title: "Disclosure of Your Information",
      content: `
        <p>We may share information we have collected about you in certain situations. Your information may be disclosed as follows:</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">By Law or to Protect Rights</h3>
        <p>If we believe the release of information about you is necessary to respond to legal process, to investigate or remedy potential violations of our policies, or to protect the rights, property, and safety of others, we may share your information as permitted or required by any applicable law.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">Third-Party Service Providers</h3>
        <p>We may share your information with third parties that perform services for us or on our behalf, including payment processing, data analysis, email delivery, hosting services, customer service, and marketing assistance.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">Business Transfers</h3>
        <p>We may share or transfer your information in connection with, or during negotiations of, any merger, sale of company assets, financing, or acquisition of all or a portion of our business to another company.</p>
      `,
    },
    {
      id: "tracking-technologies",
      title: "Tracking Technologies",
      content: `
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-0">Cookies and Web Beacons</h3>
        <p>We may use cookies, web beacons, tracking pixels, and other tracking technologies on the Site to help customize the Site and improve your experience. When you access the Site, your personal information is not collected through the use of tracking technology. Most browsers are set to accept cookies by default. You can remove or reject cookies, but be aware that such action could affect the availability and functionality of the Site.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">Internet-Based Advertising</h3>
        <p>Additionally, we may use third-party software to serve ads on the Site, implement email marketing campaigns, and manage other interactive marketing initiatives. This third-party software may use cookies or similar tracking technology to help manage and optimize your online experience with us.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">Website Analytics</h3>
        <p>We may also partner with selected third-party vendors, such as Google Analytics, to allow tracking technologies and remarketing services on the Site through the use of first party cookies and third-party cookies, to, among other things, analyze and track users' use of the Site, determine the popularity of certain content and better understand online activity.</p>
      `,
    },
    {
      id: "third-party-websites",
      title: "Third-Party Websites",
      content: `
        <p>The Site may contain links to third-party websites and applications of interest, including advertisements and external services, that are not affiliated with us. Once you have used these links to leave the Site, any information you provide to these third parties is not covered by this Privacy Policy, and we cannot guarantee the safety and privacy of your information. Before visiting and providing any information to any third-party websites, you should inform yourself of the privacy policies and practices (if any) of the third party responsible for that website.</p>
      `,
    },
    {
      id: "security-of-information",
      title: "Security of Your Information",
      content: `
        <p>We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">Security Measures We Implement</h3>
        <ul class="list-disc pl-5 mt-2 space-y-1.5">
          <li>Secure Socket Layer (SSL) technology to ensure that your information is encrypted and sent across the Internet securely.</li>
          <li>PCI Compliance for all financial transactions.</li>
          <li>Regular security assessments and penetration testing.</li>
          <li>Limited access to personal information to authorized personnel only.</li>
          <li>Physical security measures at our data centers.</li>
        </ul>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">Data Retention</h3>
        <p>We will only keep your personal information for as long as it is necessary for the purposes set out in this Privacy Policy, unless a longer retention period is required or permitted by law. When we have no ongoing legitimate business need to process your personal information, we will either delete or anonymize it.</p>
      `,
    },
    {
      id: "policy-for-children",
      title: "Policy for Children",
      content: `
        <p>We do not knowingly solicit information from or market to children under the age of 13. If you become aware of any data we have collected from children under age 13, please contact us using the contact information provided below.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">COPPA (Children Online Privacy Protection Act)</h3>
        <p>When it comes to the collection of personal information from children under the age of 13 years old, the Children's Online Privacy Protection Act (COPPA) puts parents in control. The Federal Trade Commission, United States' consumer protection agency, enforces the COPPA Rule.</p>
        
        <p class="mt-3">We do not specifically market to children under the age of 13 years old.</p>
      `,
    },
    {
      id: "your-privacy-rights",
      title: "Your Privacy Rights",
      content: `
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-0">Account Information</h3>
        <p>You may at any time review or change the information in your account or terminate your account by logging into your account settings or contacting us.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">Emails and Communications</h3>
        <p>If you no longer wish to receive correspondence, emails, or other communications from us, you may opt-out by:</p>
        <ul class="list-disc pl-5 mt-2 space-y-1.5">
          <li>Noting your preferences at the time you register your account with the Site</li>
          <li>Logging into your account settings and updating your preferences</li>
          <li>Following the opt-out instructions in the promotional emails we send you</li>
        </ul>
      `,
    },
    {
      id: "california-privacy-rights",
      title: "California Privacy Rights",
      content: `
        <p>California Civil Code Section 1798.83, also known as the "Shine The Light" law, permits our users who are California residents to request and obtain from us, once a year and free of charge, information about categories of personal information (if any) we disclosed to third parties for direct marketing purposes.</p>
        
        <h3 class="text-sm font-medium text-black/80 mb-2 mt-4">CCPA Privacy Rights (Do Not Sell My Personal Information)</h3>
        <p>Under the CCPA, among other rights, California consumers have the right to:</p>
        <ul class="list-disc pl-5 mt-2 space-y-1.5">
          <li>Request that a business that collects a consumer's personal data disclose the categories and specific pieces of personal data that a business has collected about consumers.</li>
          <li>Request that a business delete any personal data about the consumer that a business has collected.</li>
          <li>Request that a business that sells a consumer's personal data, not sell the consumer's personal data.</li>
        </ul>
        <p class="mt-3">If you make a request, we have one month to respond to you. If you would like to exercise any of these rights, please contact us.</p>
      `,
    },
    {
      id: "gdpr-data-protection-rights",
      title: "GDPR Data Protection Rights",
      content: `
        <p>We would like to make sure you are fully aware of all of your data protection rights. Every user is entitled to the following:</p>
        <ul class="list-disc pl-5 mt-2 space-y-1.5">
          <li><strong class="text-black/70">The right to access</strong> – You have the right to request copies of your personal data.</li>
          <li><strong class="text-black/70">The right to rectification</strong> – You have the right to request that we correct any information you believe is inaccurate.</li>
          <li><strong class="text-black/70">The right to erasure</strong> – You have the right to request that we erase your personal data, under certain conditions.</li>
          <li><strong class="text-black/70">The right to restrict processing</strong> – You have the right to request that we restrict the processing of your personal data.</li>
          <li><strong class="text-black/70">The right to object to processing</strong> – You have the right to object to our processing of your personal data.</li>
          <li><strong class="text-black/70">The right to data portability</strong> – You have the right to request that we transfer the data that we have collected to another organization, or directly to you.</li>
        </ul>
        <p class="mt-3">If you make a request, we have one month to respond to you. If you would like to exercise any of these rights, please contact us.</p>
      `,
    },
    {
      id: "contact-us",
      title: "Contact Us",
      content: `
        <p>If you have questions or comments about this Privacy Policy, please contact us at:</p>
        <p class="mt-3 leading-relaxed">
          Gizmo<br />
          <span class="text-black/50">123 Tech Avenue</span><br />
          <span class="text-black/50">San Francisco, CA 94107</span><br />
          <span class="text-black/50">United States</span><br />
          <span class="text-black/50">Phone: (555) 123-4567</span><br />
          <a href="mailto:privacy@gizmostore.com" class="text-black underline underline-offset-2 decoration-black/30 hover:decoration-black transition-colors">privacy@gizmostore.com</a>
        </p>
      `,
    },
]

const principles = [
  { title: "Security first", text: "Robust measures to protect your personal information from unauthorized access." },
  { title: "Transparency", text: "Clear about what data we collect, how we use it, and who we share it with." },
  { title: "User control", text: "You control your personal information with easy access to privacy settings." },
  { title: "Data minimization", text: "We only collect what we need to provide and improve our services." },
]

const inquiries = [
  {
    title: "Privacy questions",
    lines: ["privacy@gizmostore.com", "We respond within 48 hours"],
    hrefs: ["mailto:privacy@gizmostore.com"],
  },
  {
    title: "Data requests",
    lines: ["datarequest@gizmostore.com", "Please allow up to 30 days"],
    hrefs: ["mailto:datarequest@gizmostore.com"],
  },
  {
    title: "International (EU/GDPR)",
    lines: ["gdpr@gizmostore.com", "Our DPO will assist you"],
    hrefs: ["mailto:gdpr@gizmostore.com"],
  },
]

export const PrivacyPolicy = () => {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <PageShell>
      <PageHeader
        size="md"
        title="Your data,"
        italic="your trust."
        meta={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Last updated March 15, 2025</span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-signal ring-1 ring-black/20" />
            <span>Version 2.1</span>
          </span>
        }
      >
        Learn how we collect, use, and protect your personal information.
      </PageHeader>

      <LegalDocument
        sections={privacySections}
        overview={
          <>
            <p>
              At Gizmo, we take your privacy seriously. This Privacy Policy describes how we collect, use, and share
              information about you when you use our website, mobile applications, and other online products and
              services (collectively, the &ldquo;Services&rdquo;) or when you otherwise interact with us.
            </p>
            <p>
              We encourage you to read this Privacy Policy carefully to understand our practices regarding your
              information. By accessing or using our Services, you acknowledge that you have read and understood this
              Privacy Policy.
            </p>
            <p className="rounded-2xl bg-signal-wash p-5 text-[15px] leading-7 text-black/80">
              <strong className="font-semibold text-black">Our commitment.</strong> This Privacy Policy applies to all
              visitors, users, and others who access or use the Gizmo Services. We are committed to transparency and
              user control over personal data.
            </p>
          </>
        }
      />

      <Arrive className="mt-24 sm:mt-32" labelledBy="principles">
        <SectionTitle id="principles" title="Built on" italic="trust." />
        <dl className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((item) => (
            <div key={item.title} className="border-t border-black/15 py-6 sm:pr-8">
              <dt className="text-[clamp(1.4rem,2vw,1.75rem)] font-semibold leading-tight tracking-[-0.035em]">
                {item.title}
              </dt>
              <dd className="mt-2 max-w-[34ch] text-[15px] leading-7 text-black/60">{item.text}</dd>
            </div>
          ))}
        </dl>
      </Arrive>

      <Arrive className="mt-24 sm:mt-32" labelledBy="disclaimer">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <SectionTitle id="disclaimer" title="Privacy" italic="disclaimer." />
          <div className="max-w-[68ch] space-y-4 text-base leading-8 text-black/70 sm:text-[17px]">
            <p>
              This Privacy Policy is provided for informational purposes only and does not constitute legal advice. We
              recommend that you consult with a qualified legal professional to understand your rights and obligations
              regarding data privacy and protection.
            </p>
            <p>
              While we strive to keep our Privacy Policy up to date and accurate, we make no representations or
              warranties of any kind, express or implied, about the completeness, accuracy, reliability, suitability,
              or availability of the information contained herein.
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
        <SectionTitle id="inquiries" title="Privacy" italic="inquiries." />
        <p className="mt-4 max-w-[52ch] text-base leading-7 text-black/60 sm:text-lg">
          Have questions about your privacy? Reach out to our privacy team.
        </p>
        <div className="mt-8">
          <Ledger items={inquiries} />
        </div>
      </Arrive>

      <ClosingPanel title="Have questions about" italic="your privacy?" action="Contact privacy team" to="contactus">
        Our privacy team is ready to help you understand how we protect your personal information.
      </ClosingPanel>
    </PageShell>
  )
}

export default PrivacyPolicy
