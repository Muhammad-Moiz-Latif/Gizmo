---
version: 1
slug: "client-src-pages-productspage-tsx"
primary_target: "client/src/pages/ProductsPage.tsx"
related_targets: ["client/src/components/ProductCardSkeleton.tsx"]
---

# Category / shop page (/dashboard/Category/:CategoryId, "all" included)

Mode: Operate-leaning Persuade. Visitor: a shopper who chose a category (or "all") and is scanning devices to compare and add to the bag. Action: find a device, see what it is and what it costs, add it.
Scope: the page body only (the shared navbar and footer are already done). Admin excluded. No new features: category switching, 8-per-page pagination, wishlist and add-to-bag already exist; sorting and filtering are NOT added.

## Brief
- Proof on hand (real, from the live catalogue): 5 categories (Laptops, Smartwatches, Smartphones, Tablets, Headphones, 4 devices each), 20 devices, each with brand, condition ("New"), stock, price, 1 to 3 photos.
- Show what you are buying: brand, condition, price and stock are first-class on every card; a second photo (when a device has one) appears on hover.
- Calm and fast: the buying path is clear, no flair that costs comprehension.

## Direction contract

THESIS: The shelf, labelled. The page opens with the category's name set huge and tight (the landing's headline rhythm), the category photo as one tile, and the whole catalogue one tap away as a row of counted pills; the products below are photographs with hairline captions, not a grid of boxed cards.

OWN-WORLD: The landing's world: off-white paper (#f7f7f5), ink black, Schibsted Grotesk 600 tight with light italics, hairline rules, pill controls, volt (#d2ff3d) as a FILL only (active category pill, hover on add-to-bag, selection). Black text on volt, olive (#4f6b00) for small accent text on light. No red hearts, no gradients, no kickers.

STORY: You are in Laptops, there are 4 of them, here they are; one tap takes you to any other category or to everything. Each product shows its photo, brand, name, condition, price and whether stock is low, with Add to bag always visible (no hover needed).

FIRST VIEWPORT (laptop, about 1536x730): navbar, then the headline row (category name left, count and description under it, category photo tile right; for "All devices" a small fan of three category photos), then the counted category pills, then the first row of products starting to show.

FORM: Header band + pill row + borderless product grid (4 across on wide screens, 3, 2, then 1) + numbered pagination.

SIGNATURE INTERACTION: Pointing at a product crossfades to its second photo (when it has one) with a slow zoom, and the add-to-bag button warms to volt. The active category pill is a volt fill; switching categories re-lays the grid with one short staggered entrance (opacity + 8px).

MOTION GRAMMAR: ease-out cubic-bezier(0.23,1,0.32,1), 150-280ms for UI, 500-700ms only for the photo zoom/crossfade; transform and opacity only; hover gated behind (hover: hover) and (pointer: fine); press scale(0.97); one grid entrance per category change; reduced motion keeps opacity only.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review and DESIGN.md.
