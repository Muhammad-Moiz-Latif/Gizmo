# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Shoppers** browsing for tech devices (smartphones, laptops, tablets, headphones and more), as guests or signed-in users (email/password or Google). They compare devices, keep a wishlist, fill a cart and pay through Stripe Checkout.
- **Evaluators** of the work itself: the owner is building Gizmo as a personal project and wants it to impress people who judge craft (peers, clients, recruiters), while still behaving as a genuine, complete store. Both audiences are first-class.
- **Admin** (single operator) manages devices, categories, users and approvals in a separate console. The admin console is explicitly excluded from the redesign.

## Product Purpose
Gizmo is a full-stack technology marketplace: browse devices, manage a cart and wishlist, create an account, and check out with Stripe. Success means a shopper can find a device, trust what they are buying, and complete checkout with no friction, and that the first impression of the product reads as exceptionally well made.

## Positioning
A curated device store where **condition is part of what you buy**: stock is admin-curated and approved, and devices are sold new or in graded used condition. (Condition is currently stored per device as a free-text field; the exact grading vocabulary is not yet defined.)

## Operating Context
- Catalogue: admin adds each device (name, brand, model, price, quantity, condition, serial number, specifications, images, description) into a category; an approvals queue moves devices PENDING -> CONFIRMED / REJECTED / SOLD.
- Guests can shop: guest cart and wishlist persist in the browser (localStorage). Signed-in users have a server-backed cart and wishlist.
- Checkout is Stripe Checkout (hosted); a webhook records the transaction and a receipt page (PDF export) follows.
- Reviews (rating + text) exist per user per device.
- The API may be asleep on free-tier hosting (Render, Neon), so loading and cold-start states are real conditions, not edge cases.

## Capabilities and Constraints
- Stack is fixed: React 18 + Vite + TypeScript + Tailwind 3 + Redux Toolkit + React Router 6 + framer-motion on the client; Express + Prisma + PostgreSQL on the server. No new features: the redesign changes how existing capabilities look, feel and flow, not what the product does.
- Existing routes, data shapes and API contracts must keep working.
- Currency is USD. Device images come from external URLs (currently Unsplash) or Cloudinary uploads.
- Scope of this redesign: the whole customer-facing product: landing page, global navbar and footer, product browsing and detail, cart (page and drawer), wishlist, checkout and success receipt, login/signup, profile, and the static info pages (About, FAQ, Shipping & Returns, Terms, Privacy, Contact). **Out of scope: the admin console** (`/admindashboard/*` and its login), which stays as it is.
- Undecided: the condition-grade vocabulary (for example new / refurbished / used grades) and whether it is shown as structured badges.

## Brand Commitments
- Name: **Gizmo**. Existing logo asset in the navbar. The owner likes the current design and wants it elevated, not discarded: its recognisable restraint (near-white ground, black as the accent, pill shapes, Roboto) is the incumbent identity to build from.

## Evidence on Hand
- 20 seeded demo devices across 5 categories with Unsplash photography (two of those image URLs are dead). No real customer reviews, press or testimonials exist; none may be fabricated beyond clearly synthetic demo content.
- No real brand photography or product shots owned by the project.

## Product Principles
1. **Trust before delight in the buying path.** Anything between "I want this" and "paid" is clear, calm and fast; flair never costs a click or a second of comprehension.
2. **Show what you are buying.** Condition, specs, stock and price are first-class, scannable information, not decoration.
3. **Feel instant even when the server is not.** Loading, cold-start and error states are designed, never blank.
4. **Craft is the differentiator.** Interactions are considered, physical and quick; the details are what a discerning person notices in the first ten seconds.
5. **Elevate, don't replace.** Keep what already works and what the owner likes; add ingenuity where it earns its place.

## Accessibility & Inclusion
No product-specific standard was stated. Baseline: keyboard-operable controls, visible focus, sufficient contrast, and `prefers-reduced-motion` respected for any motion added.
