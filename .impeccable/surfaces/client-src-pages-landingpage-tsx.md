---
version: 1
slug: "client-src-pages-landingpage-tsx"
primary_target: "client/src/pages/LandingPage.tsx"
related_targets: ["client/src/components/HeroSection.tsx","client/src/components/UserNavbar.tsx","client/src/components/Footer.tsx"]
---

# Landing page (/dashboard, /dashboard/:UserId)

Mode: Persuade. Visitor: a shopper or an evaluator deciding in ten seconds whether Gizmo is a store worth trusting. Action: find a device and add it to the bag.
Scope note: the page also carries the global navbar and footer, which every customer page shares. Admin console excluded.

## Brief
- Audience: real shoppers (guest or signed in) and people judging the craft. Both first-class.
- Proof on hand (all real, from the live catalogue): 20 devices, 13 brands (Apple 5, Samsung 3, Google 2, ten brands with 1), 5 categories, every device New and in stock. No graded-used stock exists yet, so condition is shown only as the stored value.
- Preserved copy and behaviour (owner's): hero line "Experience media like never before.", subcopy, Shop Collection / Contact Us, Deal of the Day (fixed 20% off, 24h countdown), featured devices (one per brand, max 5), six service promises, trust stats, footer links.
- Flag for owner: trust stats (4.9/5, 10k+ reviews, 2025 award, 500k+ community) and the Deal-of-the-Day discount/countdown are not backed by data.
- Accent (second pass, owner asked for a new pick): one committed volt (#D2FF3D), replacing signal orange (#F04A12) and the rejected ultramarine (#3426F2). A FILL only: the primary action, the hovered bar as a highlighter band, the buy-button, selection, bag count, the deal price on black. Fills carry BLACK text; small volt-family text on light grounds uses the olive ink (#4F6B00).
- Page structure (second pass): hero+navbar, categories, the edit, the deal, trust, then closing CTA+footer. Every section is one viewport tall (100svh); no section scrolls.

## Direction contract

THESIS: The catalogue is the headline. The first screen is the stock itself, set as a typographic index of brands, refusing the product-hero-plus-badges template and the row of equal category cards.

OWN-WORLD: Gizmo's off-white (#f7f7f5) and black, pill shapes and hairlines kept; Schibsted Grotesk set huge and tight (600) with light italics for contrast; one signal orange (#F04A12) used only as meaning; tabular numerals for counts (proportional figures for prices); hairline rules as the layout grid; black inversions for Deal and footer. Recognisable with content removed: ruled bars of enormous brand names with one orange accent.

STORY: A visitor understands in one screen that this is a curated shelf of real devices from brands they know, sees how much is stocked, can search it, pull a brand open and add a device to the bag without leaving the page. Below: categories, one deal, the featured edit, why Gizmo, then close.

FIRST VIEWPORT: The hero is exactly ONE screen tall (100svh), navbar included, owner requirement. Pill navbar; the preserved hero line on one line at modest scale, subcopy beneath, and on the right a search field ("/" focuses it), the Shop collection action (orange fill, black text) and Contact us. The rest of the fold is the index: ALL 13 brands as ruled bars flowing into two columns (one column on tall phones), brand name 49-85px weight 600 sized from the viewport height, device count and + at each bar's right end, ordered by stock depth (Apple, Samsung, Google first). Row height and type derive from the space left under the intro, so nothing is below the fold.

FORM: The Brand Index (dealt structure, position 4 of 7 on my list as dealt by the roll). seed:b7fbe38cfd7ae553

SIGNATURE INTERACTION: Pointer over a bar dims the others and fans up to four of that brand's real device photos out at the bar's RIGHT end, beside the + (owner preference; an earlier version placed them next to the name and was rejected), name turning orange. Click, tap or Enter replaces the bars IN PLACE with that brand's shelf (price, condition, Add to bag), so the hero never grows; an All brands button or Escape returns and focus lands back on the bar. No hover needed, so touch works. The search field filters bars live.

MOTION GRAMMAR: Custom ease-out (0.23,1,0.32,1), 150-280ms for interface changes; the fan has no overshoot, only a stagger; the shelf rises in once (opacity + 10px); press feedback scale(0.97); nothing animates on keyboard focus moves or the "/" shortcut; transform and opacity only; hover effects gated to (hover: hover) and (pointer: fine); reduced motion removes the fan travel and the entrance, keeping opacity and colour.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
