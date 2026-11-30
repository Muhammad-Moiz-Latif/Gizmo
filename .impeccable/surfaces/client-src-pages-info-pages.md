---
version: 1
slug: "client-src-pages-info-pages"
primary_target: "client/src/pages/ContactUs.tsx"
related_targets: ["client/src/pages/FAQ.tsx", "client/src/pages/Shipping&Returns.tsx", "client/src/pages/Terms&Conditions.tsx", "client/src/pages/Privacypolicy.tsx", "client/src/components/info/"]
---

# Info pages: Contact, FAQ, Shipping & Returns, Terms & Conditions, Privacy Policy

Mode: Reference. Visitor: a shopper who needs one specific answer (how do I reach you, what is the return window, what do you do with my data) and wants to find it fast and trust it. Action: get the answer, or contact support.
No new features. Copy is kept (links to dead routes fixed). Removed because they were decoration or did nothing: black hero with ghost watermark, kickers, section numbers, icon-tile cards, fake "Map view" box, always-on "Open now" light, `#` links (Get directions, socials), emoji glyph, doubled disclaimers.

## Direction contract

THESIS: The About page's language applied to reference material: huge tight headline with an italic tail, then ruled rows (label left, value right) and long-form text at a readable measure. Nothing is a card.

OWN-WORLD: paper ground, ink black, Schibsted Grotesk 600 with regular italic tails at black/50, hairline rules, pill controls, volt as a fill under black text (open FAQ row, active tab, key button), olive signal-ink for small accent text. Black closing panel (as About).

SHARED PIECES (components/info/): PageShell + PageHeader, SectionTitle, Ledger (ruled columns), AccordionList (open row = volt band, same as the Promises bars), ClosingPanel, LegalDocument (sticky ruled contents list + long-form sections, used by Terms and Privacy).

PER PAGE
- Contact: left headline + lede + ruled contact rows; right the form (pill fields, same as login). Below: departments as ruled rows, hours and headquarters.
- FAQ: headline, counted category pills + pill search, accordion; empty search state; closing panel.
- Shipping & Returns: pill tabs (volt = active); shipping: methods (columns), process rows, international, FAQ; returns: stats, process, eligible / not eligible, refunds, FAQ; support ledger, closing panel.
- Terms / Privacy: header with last updated + version, sticky contents list (active section marked), every section open as readable long-form, disclaimer, inquiries ledger, closing panel.

MOTION: ease-out cubic-bezier(0.23,1,0.32,1), 150-280ms, press scale(0.97), hover gated, sections rise once on arrival (as About), reduced motion respected.
