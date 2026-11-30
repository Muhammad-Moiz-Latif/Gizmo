# Gizmo UI/UX redesign: handoff

Branch: `feat/ui-redesign` (cut from `main` at `1243fcd`, the merge of `perf/optimizations`).
Status: **landing page built, awaiting the owner's review. No other page has been touched, by the owner's explicit instruction.**

> **Update (second pass, supersedes sections 4 and 5 where they differ):** the owner asked for the e-commerce landing order (hero, categories, featured, promo, trust, close) with **every section at most one screen tall**, hero and navbar as one screen, and the last call to action and footer as one screen. The accent changed from signal orange to **volt** (`--signal #d2ff3d`, `--signal-ink #4f6b00`, `--signal-wash #f2fbcf`). Volt is a FILL under black text, never text on a light ground; the hovered brand bar is now a volt highlighter band. Screens now: `LandingOpening` (hero + navbar), `CategoryTiles`, `FeaturedEdit`, `DealOfTheDay`, `Trust` (trust line + six promises, replaces `TrustLine` and `Promises`), then `Footer` in its `closing` variant (landing only: CTA + footer in one viewport; other pages get the compact footer). Every section is `h-[100svh]`. Skipped on purpose: customer reviews (none are real), newsletter (no backend), New Arrivals (devices have no `createdAt`), a "best sellers" claim (no sales data). On phones the promise paragraphs are hidden so Trust fits one screen. Verified: `tsc -b`, eslint, and every screen within the viewport at 1440x900, 1920x1080, 1366x768, 1280x720, 1024x768, 820x1100, 390x844, 375x667, 360x740. Not yet done: the finish review, `DESIGN.md`, and re-running `landing-check2.js`.
>
> **Update (third pass):** hero is now a split (lg and up): story, counts, search and a live product `Stage` on the left, one column of 13 bars on the right; the shelf opens in the right column as ruled rows, and the stage follows the brand being pointed at. Headline is now "Shop curated tech from the brands you know." (the old "Experience media like never before." was dropped because it did not say what Gizmo does). Trust became `BrandWall` (three drifting rows of the real brand names, claims line beneath) and `Promises` (six ruled bars, one open as a volt band); `Trust.tsx` is gone. Deal button enlarged. The owner asked to verify at laptop size only (1366x768) until the whole project is done; responsive sweeps are deferred.
>
> **Update (fourth pass, supersedes the third pass hero):** the hero is now `BrandStage`: centred headline, then 8 cherry-picked brands (deepest shelves first) as bars either side of one large live product, so the hero never grows however many brands exist ("Shop all N brands" links to the shop). At rest the lit bar and the product advance together; pointing at a bar takes over and fans that brand's other photos behind the product; click opens the shelf in place. Search was dropped. `BrandIndex` and `Stage` are deleted. `BrandWall` gained a cursor-following photo of the pointed-at brand. Deal screen: heading top, button bottom, both aligned to the photo's edges. Edit panels zoom on hover. Footer fits down to 1280x620. Navbar: nav links 11px and darker (contrast), categories dropdown now has category photos and a drawn arrow instead of the unicode glyph that rendered as a blue emoji; no other navbar change. Verified at 1536x730 and 1280x620 only (real browser viewports on a laptop).
>
> **Update (fifth pass):** with the owner's approval, the seed photos in the live Neon DB were replaced (Images field only, 19 of 20 devices; Amazon Fire Max 11 kept its photos because no better match was found). The previous values are saved in `docs/seed-photo-backup-before-update.json` for reverting. Photos are Unsplash (free licence), picked by eye per device; some are close matches rather than the exact model (OnePlus shows a OnePlus 9, Galaxy S24 shows the S24 Ultra plus a Flip, Pixel 9 Pro is a render). `BrandWall` is now two rows with a volt dot between every name and volt marker highlights on the trust figures. The unbacked trust claims and countdown stay (mock project, owner's call).
>
> **Update (sixth pass): the landing page is committed (`6e68a2d`). Next page in progress: the category/shop page** (`client/src/pages/ProductsPage.tsx`, brief in `.impeccable/surfaces/client-src-pages-productspage-tsx.md`): big category title with italic tail, category photo (or a fan of three for "All devices"), counted category pills (volt fill when active), borderless photo grid with brand, name, price, condition, low-stock note and an always-visible Add to bag; hover crossfades to the device's second photo; numbered pagination. Pills are real links now. Categories Smartphones and Tablets had a dead and a wrong photo, replaced (backup in `docs/category-photo-backup-before-update.json`). Awaiting the owner's review before the next page.
>
> **Update (seventh pass):** shop page committed (`f86fa5a`); every non-landing page has a one-row footer. **Profile page rebuilt** (`Profile.tsx`, brief in `.impeccable/surfaces/client-src-pages-profile-tsx.md`), uncommitted: ledger-style rows, counted tabs, a real wishlist tab (devices from the store, not raw ids), read-only account details; the dead buttons (edit avatar, edit profile, change password, view details) were removed on purpose. **Google avatar:** the mechanism works (photo stored at first Google login, shown in navbar and profile with `referrerPolicy="no-referrer"`); Google serves a lettered avatar when the account has no photo, which is what the owner's account shows. Server fix in `server/config/passport-setup.ts`: an existing user logging in with Google now gets the Google photo filled in or refreshed (before, only brand-new users did); the server needs a restart to pick it up. **Queue, in order:** product page, full navbar pass (the Home pill is wrongly active on /profile), wishlist dropdown, cart sidebar (`CartDropDown`), then login and signup pages (owner added these). The profile transaction table has column labels and left-aligned columns (owner-approved).
>
> **Update (eighth pass):** profile committed (`b4620eb`). **Product page rebuilt** (`ProductPage.tsx`, brief in `.impeccable/surfaces/client-src-pages-productpage-tsx.md`), uncommitted: real breadcrumb links, cross-fading gallery with arrows/thumbnails (hidden when a device has one photo), price and stock line (volt dot; "Only n left"; "Sold out"), description, a ruled facts ledger (condition, model, delivery, warranty, free shipping over $1,000), Add to bag with the in-bag stepper under it, black heart, grouped specifications as ruled rows. The dead "Buy now" button was removed on purpose. Remaining queue: full navbar pass, wishlist dropdown, cart sidebar, login and signup.
>
> **Update (ninth pass):** product page committed (`29c01bc`); profile transactions now a full-width table with status and amount filters (`e3eba4e`). **Navbar pass done, uncommitted:** `UserNavbar.tsx` rewritten (drawn icons instead of PNGs, 40px targets, Home no longer active on /profile, real links with the correct base, categories dropdown with photos, search results as links, Escape and outside-click close, hover opens only for real pointers), `WishListDropDown.tsx` (photo rows + "View wishlist"), and `CartDropDown.tsx` (the cart is a right-hand sidebar: line items with steppers and Remove, subtotal/total, Proceed to checkout in volt, View full cart, Clear bag; it now closes properly via an `onClose` prop, Escape, and locks page scroll; the dead "/categories" link now goes to the shop). Stripe checkout logic untouched. **Remaining queue:** login and signup, About page, then the other customer pages (cart page, checkout and success receipt, wishlist page, Contact, FAQ, Shipping & Returns, Terms, Privacy).
>
> **Update (tenth pass):** navbar work committed (`e1b6978`) with two fixes: the Categories label now links to the shop (all devices; the arrow or hover opens the list) and the badges and profile counts only count devices that still exist (stale ids in saved wishlists and carts made the badge disagree with its panel; one stale wishlist id on the email account and one stale cart line on the Google account exist in the DB and were left alone). **Cart page, wishlist page and About page rebuilt, uncommitted:** `ShoppingCart.tsx` (ruled item rows, expandable details, promo code, sticky summary, suggestions, Stripe checkout untouched, default export kept for the route), `Wishlist.tsx` (the shop's photo cards with a removing heart), `AboutUs.tsx` (all copy and photos kept; sections: header, story and stats, milestones, mission and principles, team, contact, closing panel). Remaining queue: login and signup, then checkout/success receipt, Contact, FAQ, Shipping & Returns, Terms, Privacy.
>
> Read this top to bottom before changing anything. Sections 1 to 3 are the rules of engagement, 4 to 7 describe what exists, 8 to 11 are what is verified, what is not, and what to do next.

---

## 1. The owner's instructions (binding, in order given)

1. Redesign and improve UI/UX using the **Impeccable** skill and **Emil Kowalski's design-engineering** skill. Not new features: fix and elevate what exists. The owner "likes the design as is" but wants more ingenuity and creativity, enough to impress a design-literate person.
2. **Scope: the whole customer-facing product except the admin console.** Landing, navbar, footer, info pages, browse and product pages, cart, wishlist, checkout and success receipt, login/signup, profile. The admin console (`/admindashboard/*` and the admin login) is excluded and stays as is.
3. **Start with the landing page.**
4. **Approval gate: after the landing page, STOP. Ask the owner for approval, or for changes, before redesigning any other page.** Do not start the next page unprompted.
5. Accent colour: the owner allowed one, "suitable or one worthy of this". The first pick (ultramarine blue, `#3426F2`) was **rejected** ("does not look nice"). The current accent is signal orange (section 5).
6. **The hero must be exactly one screen tall, navbar included.** The owner loves the "bars" (ruled rows of brand names) and the hover image previews, but a hero that needs scrolling "defeats the purpose of a hero".
7. **The hover images must sit at the bar's right end, beside the `+`.** A version that put them next to the brand name was rejected.

Also standing from earlier in the project: no new features; commit and push only when asked.

## 2. Product context

Gizmo is a technology store: React 18 + Vite + TypeScript + Tailwind 3 + Redux Toolkit + React Router 6 + framer-motion on the client; Express + Prisma + PostgreSQL (Neon) on the server, Stripe checkout, Cloudinary uploads. Full record in [`PRODUCT.md`](PRODUCT.md) (audience: real shoppers and people judging the craft; positioning: admin-curated stock where condition is part of what you buy; principles: trust before delight in the buying path, show what you are buying, feel instant even when the server is not, craft is the differentiator, elevate don't replace).

The performance and server work that precedes this (code-splitting, image diet, fixed refetch loops, guest-cart persistence, `/health` keep-alive workflow) is already merged to `main` and is not part of this branch.

## 3. How to work (process the owner expects)

- Use the `impeccable:impeccable` skill: product record (`PRODUCT.md`), a surface brief with a direction contract (`.impeccable/surfaces/`), build, capture, **finish review by the shipped `impeccable-finish-reviewer` agent (fresh, no inherited context)**, then the documenter writes `DESIGN.md` and `.impeccable/design.json`. Load the craft floor (`reference/craft-floor.md` under the skill directory) before any UI edit.
- Use the `emil-design-eng` skill's rules for motion: custom ease-out `cubic-bezier(0.23,1,0.32,1)`, press feedback `scale(0.97)`, no animation on keyboard-initiated actions, only transform/opacity, hover effects gated behind `(hover: hover) and (pointer: fine)`, respect `prefers-reduced-motion`, no `ease-in`, no `scale(0)` entrances, avoid bounce.
- Craft-floor bans that apply here: no kicker/eyebrow above headings, no section numbers, no gradient text, no side-stripe borders, no icon-tile card grids, no system display face, large text at least 3:1 contrast and body text at least 4.5:1.
- No image generator exists on this machine (only ffmpeg), so every build is **code-led**; there are no comps.

## 4. What is built (landing page, `/dashboard` and `/dashboard/:UserId`)

Composition: the **Brand Index**, chosen by the owner from three dealt options. The catalogue itself is the headline.

| Section | File | Notes |
|---|---|---|
| Page composition | `client/src/pages/LandingPage.tsx` | Opening, CategoryTiles, DealOfTheDay, FeaturedEdit, TrustLine, Promises |
| Hero shell | `client/src/components/landing/LandingOpening.tsx` | One-screen section, headline, search (`/` focuses it), Shop collection, Contact us |
| Brand Index (the centrepiece) | `client/src/components/landing/BrandIndex.tsx` + `landing.css` | Bars, hover fan, in-place shelf |
| Categories | `client/src/components/landing/CategoryTiles.tsx` | Asymmetric tile set, first category leads at double size |
| Deal of the day | `client/src/components/landing/DealOfTheDay.tsx` | Black inversion; owner's fixed 20% off and 24h countdown preserved |
| The edit | `client/src/components/landing/FeaturedEdit.tsx` | Accordion of panels (wide), swipe row (small); one device per brand, excludes the deal device |
| Trust | `client/src/components/landing/TrustLine.tsx` | Owner's trust claims as one sentence |
| Promises | `client/src/components/landing/Promises.tsx` | The six service promises as a typographic list |
| Shared | `SectionHeading.tsx`, `DeviceImage.tsx` (designed image-failure tile), `dealDevice.ts` | |
| Footer (global chrome) | `client/src/components/Footer.tsx` | Rewritten; shared by every page |
| Navbar (global chrome) | `client/src/components/UserNavbar.tsx` | **Only** badges recoloured and enlarged (10px numerals) and the display typeface applied. A full navbar redesign has NOT been done. |
| Tokens | `client/src/index.css`, `client/tailwind.config.js` | Accent, font-faces, easing, selection and focus colours |
| Fonts | `client/src/assets/fonts/` | Schibsted Grotesk, self-hosted variable WOFF2 (upright and italic, latin and latin-ext) |
| Helpers | `client/src/utils/image.ts` (`optimizeImage(url, width, { resize })`), `client/src/hooks/useCartWishlist.ts` (adds `cartQuantity`) | |

Deleted: the old `HeroSection`, `CategoryCarousel`, `DealoftheDay`, `FeaturedProducts`, `Newsletter`, `Testimonials`, `CategoryCardSkeleton` and the six brand-logo images only they used.

Behaviour you can rely on in the hero: 13 brands ordered by stock depth (then A to Z); live search over brand and device name; hover dims the other bars and fans up to four of that brand's photos at the bar's right end; click, tap or Enter replaces the bars with that brand's shelf **in place** (the hero never grows); the "All brands" button or Escape returns, and focus lands back on the bar; Add to bag shows "In bag · n" and persists for guests; arrow keys move between bars; skeleton, empty and no-match states exist.

## 5. Design system decisions

- **Ground and ink:** `--paper #f7f7f5`, `--ink #0a0a0a`, black inversions for Deal and footer (class `on-dark` flips focus rings).
- **Type:** Schibsted Grotesk (class `font-display`). Display 600, tracking about -0.04em, with a regular-weight italic second line at lower contrast (the page's recurring rhythm, kept from the owner's original). Counts use tabular numerals; **prices use proportional figures** (tabular numerals make the decimal point look like a gap).
- **Accent: signal orange.** Tokens: `--signal #F04A12` (fills carrying BLACK text 5.7:1, large text on paper 3.4:1, any text on black), `--signal-ink #B93A0A` (small text or focus rings on light grounds, 5.4:1), `--signal-wash #FFF0E9`. Tailwind: `signal`, `signal-ink`, `signal-wash`. The accent is meaning, not decoration: primary action fill, bar hover ink, add-to-bag hover, focus, text selection, bag counts, deal price and discount pill. **Fills use black text, never white** (white on this orange fails contrast). To try another accent, change the three CSS variables and the three Tailwind values; the black-text-on-fill rule must be re-checked for contrast.
- **Contrast values in use:** large italic and headline connectives `black/50` (white/50 on black); small text `black/60` (white/60 on black); body paragraphs `black/60`.
- **Motion:** one authored moment (the bars lay down once on load, stagger about 38ms); hover fan 420ms ease-out with a stagger; shelf rises in 280ms; press `scale(0.97)`; reduced motion removes the fan and the entrance. No bounce or overshoot (the design detector flags it).
- **Browser surfaces themed:** selection colour, `:focus-visible` ring, thin scrollbar.

### The one-screen hero (how it works, so you can change it safely)
`section.bi-hero` is `min-height: 100svh`. The bars share the height left under the intro. CSS variables in `landing.css` and set from `BrandIndex.tsx`:

- `--hero-top`: height the navbar, intro and header take: `18rem` under 640px, `19.5rem` from 640 to 1279px, `16.9rem` from 1280px. **If you change the intro's height, change this.**
- `--slots`: how many rows the height is divided into: 7 in two-column mode, 13 in one-column mode (never fewer, so a filtered list does not stretch its bars).
- `--row-h = clamp(2.6rem, (100svh - --hero-top) / --slots, 7rem)`.
- Brand name size `= clamp(1.3rem, min(--row-h * 0.76, ((100vw - 2rem) / --cols - --chrome) / 5.4), 6rem)`; `--chrome` is the room kept for the count and `+` (6.5rem; 3.75rem on short phones, where the `+` is hidden).
- Two columns when `(min-width: 640px), (max-height: 740px)`; one column on tall phones. The intro row sits on one line only from `xl` (1280px); below that it stacks.

## 6. Owner decisions still open (do not resolve silently)

1. **Accent approval.** Is signal orange acceptable? Alternatives were not shown.
2. **Seed photography is wrong or dead.** In the live DB an "iPad Pro 12.9" shows a Polaroid camera, a Samsung device shows a ring, and some Unsplash URLs return 404 (the designed fallback tile shows instead). This is database data, not code; it undercuts any showcase. Fixing it means writing to the live Neon database, which needs the owner's explicit approval and correct image sources.
3. **Unbacked claims preserved from the owner's original copy** (kept verbatim, flagged, not mine to change): trust stats ("4.9 / 5", "10k+ verified reviews", "Best Tech Retailer 2025", "500k+ community"), the "Editor rated" tag on the featured device, the Deal of the Day's fixed 20% discount, and its 24-hour countdown that restarts on every page load (a dark pattern on a real store). Ask whether to keep, soften or remove.
4. **Resting product evidence on the bars.** The reviewer suggested tiny thumbnails on each bar at rest so a first-time visitor sees product without hovering. Skipped on purpose (it could fight the typography and the current seed photos are wrong). The owner should say if they want it.
5. **Navbar redesign.** Only badges and typeface changed so far. The nav row is still the old uppercase tracked links. A full pass is part of the "all customer pages" scope but needs a go-ahead.
6. **Placeholder content in the footer** (address "123 Tech Street", info@gizmo.com, (123) 456-7890, social links pointing to `#`). Kept as they were.
7. Behaviour changes to be aware of: Deal and shelf "Add to bag" now increments quantity on a repeat click for guests (the old deal button did not); footer "Shop" now links to `/dashboard/Category/all` (it was a broken relative link); the footer arrow now points to the collection (was home).

## 7. Repo state

- `PRODUCT.md`: confirmed product record (scope updated to "everything except admin").
- `.impeccable/surfaces/client-src-pages-landingpage-tsx.md`: the **direction contract** (updated to the current one-screen, orange, fan-at-right direction; seed reference `seed:b7fbe38cfd7ae553`). It must not be copied into shipped code.
- `.impeccable/.gitignore` ignores `baseline/` (my screenshots of the old design). `.impeccable/review/` ignores itself.
- **`DESIGN.md` and `.impeccable/design.json` do not exist yet.** The documenter has not run (see section 9).
- `docs/ui-redesign-checks/`: the browser-check scripts used here. They contain machine-specific paths (Edge location, throwaway profile directories) and need `puppeteer-core` installed beside them. `snap.js` captures states, `hero-fit.js` measures the one-screen guarantee across 12 viewports, `landing-check2.js` is the interaction suite for the current hero, `overflow.js` finds elements causing sideways scroll.

## 8. Verification: what is proven and what is not

**Proven on the current code (after the one-screen rework and recolour):**
- `tsc -b` and ESLint (landing components, footer, hooks, utils) pass; the design detector reports no findings on the changed files (its one `Arial` finding is a pre-existing dead `.logotext` rule in `index.css`).
- `hero-fit.js`: the hero is exactly one screen tall with all 13 bars visible, no clipped names and no sideways overflow at **1920x1080, 1536x864, 1440x900, 1366x768, 1280x720, 1280x1024, 1024x768, 820x1100, 768x1024, 390x844, 375x667, 360x740** (12 of 12).
- Visual review at 1440x900 of rest and two hover states (left and right column) after the rework.

**Proven only on the PREVIOUS hero (single column, blue accent, inline accordion):**
- A 29-check interaction suite passed (search, `/` shortcut, single-open shelf, Escape, arrow keys, add to bag, persistence across reload, signed-in links, mobile layout). It has **not** been re-run against the new hero.
- The first-viewport tool and the reviewer's captures were also taken before the rework.

**Not done / not proven:**
- `landing-check2.js` (the suite rewritten for the new hero) was written but **its run was interrupted by the owner; it has not completed.** Run it first.
- The finish review (disposition: *fix*) happened on the old hero. Its items 1 to 6 were applied; item 7 (fan placement) was superseded by the owner's instruction; item 8 skipped. **A fresh full finish review on the current build is required**, with new captures.
- Mobile and tablet screenshots of the new hero have not been looked at (only measured).
- No `DESIGN.md`.

## 9. Next steps, in order

1. Restart the stack (section 10) and run `docs/ui-redesign-checks/landing-check2.js`; fix whatever fails.
2. Recapture: desktop full page with every lazy image loaded (scroll the whole page and wait for `img.complete` first; a plain full-page shot renders lazy images black and was rejected once for that), mobile, tablet 820, hover states in both columns, shelf open (desktop and mobile), search state. Validate each file by opening it. Run `impeccable first-viewport http://localhost:5174/dashboard --thesis ".bi-row:first-child" --action 'section:first-of-type a[href$="/Category/all"]' --capture .impeccable/review` (use that action selector: a looser one matches a button far down the page and fails the fold check).
3. Spawn `impeccable:impeccable-finish-reviewer` fresh with the original request, the brief path, the screenshots, the known-not-defects list (section 6 items 2 and 3, all devices are "New"), and the craft-floor path. Apply its material fixes in one batch, then send it back for a verdict pass.
4. After the last correction, spawn the documenter (`impeccable:impeccable-documenter`) to write `DESIGN.md` and `.impeccable/design.json` from the built world.
5. **Stop and show the owner the landing page.** Report: what changed, the open decisions in section 6, and the new accent. Wait for approval or changes.
6. Only after approval, propose the order for the rest. Suggested: product browsing and product page; cart, wishlist, checkout and success receipt; login, signup, profile; navbar full pass; info pages (About, FAQ, Shipping & Returns, Terms, Privacy, Contact). Each gets its own brief and review, and the owner approves between pages. Admin is out.

## 10. Running it locally (and gotchas that cost time)

```bash
# API (reads the live Neon DB; do not write test data to it)
cd server
export DATABASE_URL="$(grep -E '^DATABASE_URL' .env | sed -E "s/^DATABASE_URL=//; s/^'//; s/'$//")"
export DIRECT_URL="${DATABASE_URL/-pooler/}"      # only needed for prisma CLI commands
PORT=3101 npx ts-node index.ts

# Client, pointed at that API (build-time env override; client/.env points at localhost:3000)
cd client
VITE_PUBLIC_API_URL=http://localhost:3101 npx vite --port 5174
```

- **Ports not to touch:** `5173` is the owner's own Vite dev server and `3000` is held by another process of theirs. Use 3101 and 5174, and stop only your own PIDs (find them by port). Never `taskkill /IM node.exe`; it was blocked once for good reason.
- **Git Bash rewrites paths:** a bare `/dashboard` argument becomes a Windows path. Run capture scripts with `MSYS_NO_PATHCONV=1`.
- **Long heredocs containing JavaScript trip the shell safety check** and get blocked ("cannot be sure it read this command"). Write script files with the file tool, then run them with a short command.
- **Capture waits:** pages render a skeleton until `/AdminDashboard/GetDevices` and `getCategory` return; warm the API (curl both once or twice) before running the first-viewport tool, and wait for `li.bi-row` in your own scripts.
- **Headless Edge** is the only browser installed. Launch it yourself with `--headless=new --remote-debugging-port=<port> --user-data-dir=<throwaway>` and connect with `puppeteer.connect`; letting puppeteer launch it failed.
- Impeccable CLI lives at `C:/Users/<user>/.claude/plugins/cache/impeccable/impeccable/4.12.0/skills/impeccable/scripts/impeccable` (`context`, `concept-seed`, `surface-brief`, `first-viewport`, `detect`, `font-fetch`, `shot`). The `concept-seed` output prints the seed reference on its **last** lines; do not truncate it with `head`.
- The catalogue today: 20 devices, 13 brands (Apple 5, Samsung 3, Google 2, ten brands with 1), 5 categories, every device `New` and `CONFIRMED`. No graded-used stock exists; the UI shows the stored condition value only and must not invent grades.

## 11. Other pending items outside this branch

- The GitHub Actions keep-alive workflow (`.github/workflows/keep-alive.yml`, on `main`) fails until the repository variable `BACKEND_URL` (the deployed Render URL, no trailing slash) is set under Settings > Secrets and variables > Actions > Variables. `gh` is not installed on this machine, so the owner must set it.
- A commented-out connection string with a database password sits in `server/.env` line 16 (gitignored, not in the repo). It should be deleted and that password rotated if the database still exists.
- Security issues found earlier and deliberately not touched (separate branch, owner's call): hardcoded admin password and JWT secrets, unauthenticated `/AdminDashboard/*` routes, user routes trusting the `UserId` in the URL, permissive CORS.
