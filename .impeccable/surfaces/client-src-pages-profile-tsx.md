---
version: 1
slug: "client-src-pages-profile-tsx"
primary_target: "client/src/pages/Profile.tsx"
related_targets: ["client/src/utils/avatar.ts"]
---

# Profile (/dashboard/:UserId/profile)

Mode: Operate. Visitor: a signed-in shopper checking their account: who they are, what they bought, what they saved. Action: review history, jump to a saved device, add it to the bag, sign out.
No new features: the page shows data that already exists. Controls that did nothing before (edit avatar, edit profile, change password, view details) are not rendered, because a button that does nothing is a defect.

## Brief
- Real data: username, identifier (email), authType (EMAIL or GOOGLEID), img (Google photo for Google accounts; Google serves a lettered avatar when the account has no photo), createdAt, transactions (id, price, paymentStatus, createdAt, sessionId), WishListDevices (device ids, resolved to real devices from the catalogue).
- Avatar: Google photos need no-referrer so Google's image host never refuses them; a default avatar covers failures.

## Direction contract

THESIS: The account as a ledger. The same ruled-bar language as the landing page, applied to personal data: a big name, then rows that read left to right (label, value) instead of a dashboard of icon cards.

OWN-WORLD: Landing world: paper #f7f7f5, ink black, Schibsted Grotesk 600 with light italics, hairline rules, pill controls, volt (#d2ff3d) as a FILL (active tab, the paid dot, primary action) under black text, olive #4f6b00 for small accent text. One black panel for the wishlist summary. No icon-tile cards, no gradients, no kickers, no red hearts.

STORY: This is you (photo, name, how you signed in, since when). Your purchases are a ruled list; your totals are three ruled rows; your saved devices are real devices with photos you can add to the bag.

FIRST VIEWPORT (laptop): navbar, then avatar + large name with an italic tail, email and member-since line, sign-out pill at the right, then the tab pills (with counts), then the first rows of the overview.

FORM: Header + tab pills + one panel per tab (overview: three ruled totals, wishlist panel, recent transactions; transactions: full ledger; wishlist: product grid; settings: read-only ruled details).

SIGNATURE INTERACTION: Switching tabs re-lays the panel with one short rise (opacity + 8px); rows warm on hover; wishlist cards behave like the shop's (hover crossfade not needed, heart removes, add to bag always visible).

MOTION GRAMMAR: ease-out cubic-bezier(0.23,1,0.32,1), 150-280ms; transform and opacity only; hover behind (hover: hover) and (pointer: fine); press scale(0.97); reduced motion keeps opacity only.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review and DESIGN.md.
