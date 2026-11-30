---
version: 1
slug: "client-src-pages-productpage-tsx"
primary_target: "client/src/pages/ProductPage.tsx"
related_targets: ["client/src/components/ProductDetailSkeleton.tsx"]
---

# Product page (/dashboard/Device/:DeviceId and /dashboard/:UserId/Device/:DeviceId)

Mode: Persuade, leaning Operate at the buy button. Visitor: a shopper who picked one device and needs to trust it, understand it and add it to the bag. Action: add to bag (and see what is already in the bag).
No new features: gallery, wishlist, quantity stepper and add-to-bag already exist. The "Buy now" button did nothing, so it is not rendered. Owner's claims kept as plain facts: fast delivery, 1 year warranty, free shipping over $1,000.

## Brief
- Real data per device: name, brand, model, price, quantity (stock), condition, description, 1 to 3 photos, specifications (key/value, many keyed "Group_Name"), category.
- Principles: trust before delight; show what you are buying (condition, stock, specs are first-class); loading and not-found states are designed.

## Direction contract

THESIS: The device on one side, a ledger of facts and one decisive button on the other. The same ruled language as the shop and profile: big tight name, hairline rows (label left, value right), pill controls, volt as a fill.

OWN-WORLD: The landing world: paper #f7f7f5, ink black, Schibsted Grotesk 600 with light italics, hairlines, pills, volt (#d2ff3d) as a FILL under black text (active thumbnail ring is black, the in-stock dot and add-to-bag hover are volt), olive #4f6b00 for small accent text. No icon-tile cards, no red heart, no kicker, no gradients, no watermark.

STORY: Here is the device (big photo, a few more on tap). Here is what it is, what it costs, whether it is in stock, what condition it is in. Add it, change how many, or save it for later. Below: every specification, grouped, readable as rows.

FIRST VIEWPORT (laptop): navbar; breadcrumb links (Shop / Category / this device); on the left one large photo with thumbnails; on the right brand, huge name, price, stock line, description, a ledger of facts, and the Add to bag button within reach.

FORM: Two-column header (gallery | purchase column), then a specifications section of ruled groups in three columns, then the page ends (slim footer).

SIGNATURE INTERACTION: The gallery photo cross-fades between images (arrows, thumbnails, keyboard arrows on the focused gallery); the in-bag stepper appears (rise) only once the device is in the bag; Add to bag warms to volt on hover; the heart fills black.

MOTION GRAMMAR: ease-out cubic-bezier(0.23,1,0.32,1), 150-280ms for UI, 400-500ms for the photo cross-fade; transform and opacity only; hover behind (hover: hover) and (pointer: fine); press scale(0.97); reduced motion keeps opacity only.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review and DESIGN.md.
