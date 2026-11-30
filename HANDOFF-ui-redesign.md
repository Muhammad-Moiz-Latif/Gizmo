# Gizmo UI/UX redesign: handoff

Keep this file current after every step. It is written so that a brand-new session can continue without the owner re-explaining anything. Read it top to bottom before changing anything.

**Branch:** `feat/ui-redesign` (cut from `main` at `1243fcd`). Nothing is pushed. Commit only when the owner says so (they do, after reviewing each page).
**Last updated:** after the login/signup polish (placeholders, full-height brand panel, admin link hidden).

---

## 1. Working rules (binding)

- **Scope:** the whole customer-facing product, **not** the admin console (`/admindashboard/*`). Not new features: fix and elevate what exists. A control that did nothing (dead button) is removed rather than restyled.
- **Process:** one page (or one tight group) at a time: write a short surface brief in `.impeccable/surfaces/`, build, check it, show the owner, apply their changes, **commit only after their approval**, then take the next page. Do not start the next page unprompted.
- **Verification is laptop-only until the whole project is finished.** The owner asked to skip responsive sweeps (they cost too much time and context). Use two real browser-sized viewports: **1536x730** and **1280x620**. Do not run phone/tablet matrices unless asked.
- **No new features. No fabricated content.** Owner-supplied claims are kept as they are (see section 7).
- **Writing/design bans** (Impeccable craft floor): no kicker/eyebrow above headings, no section numbers, no gradient text, no side-stripe borders, no icon-tile card grids, no system display font, large text at least 3:1 contrast and body at least 4.5:1, no unicode glyphs as icons (draw them with `lucide-react`).
- **Motion** (Emil Kowalski): custom ease-out `cubic-bezier(0.23,1,0.32,1)`, press feedback `scale(0.97)`, 150-280ms for UI (500-700ms only for photo zoom/crossfade), transform and opacity only, hover effects gated behind `(hover: hover) and (pointer: fine)`, respect `prefers-reduced-motion`, no `ease-in`, no `scale(0)`, no bounce, nothing animates on keyboard actions.

## 2. Design system (what every page uses)

- **Ground and ink:** `--paper #f7f7f5`, `--ink #0a0a0a`, black inversions (`on-dark` class flips focus rings) for the deal screen, closing screen, footer, login panel and a few panels.
- **Type:** Schibsted Grotesk, self-hosted in `client/src/assets/fonts/` (Tailwind class `font-display`). Display weight 600, tracking about -0.04em, with a regular-weight italic tail at `text-black/50` as the recurring headline rhythm ("Shop curated tech *from the brands you know.*"). **Prices use proportional figures** (tabular numerals make the decimal point look like a gap); counts use `tabular-nums`.
- **Accent: "volt"** `--signal #d2ff3d`, `--signal-ink #4f6b00`, `--signal-wash #f2fbcf` (Tailwind `signal`, `signal-ink`, `signal-wash`; defined in `client/src/index.css` and `client/tailwind.config.js`). Volt is a **fill under black text** (about 16:1) or any text on black. **Never volt text on a light ground**; small accent text on light uses the olive `signal-ink`. Orange (`#F04A12`) and ultramarine (`#3426F2`) were tried and rejected/replaced.
- **Pills and rules:** pill controls (`rounded-full`, `ring-1 ring-black/15`), hairline rules (`border-black/15`), ruled label/value rows for data, rounded `[2rem]` photo tiles. Active pill = volt fill. Primary action = black pill that turns volt on hover, or a volt pill on the key page action.
- **Hearts fill black, never red.** Stock dot is volt with a dark ring. Errors are `red-700`.
- **Shared pieces:** `components/landing/DeviceImage.tsx` (photo with a designed failure tile; use it for every product/category photo), `components/ProductCardSkeleton.tsx`, `components/ProductDetailSkeleton.tsx`, `components/auth/Field.tsx`, `hooks/useCartWishlist.ts` (add to cart / wishlist toggle / `cartQuantity` for guests and signed-in users), `utils/image.ts` (`optimizeImage(url, width, { resize })`), `hooks/useMediaQuery.ts`.
- **Footer:** the landing page uses the "closing" variant (call to action plus footer as one 100svh screen, decided by route in `components/Footer.tsx`). Every other page gets a **one-row slim footer**.

## 3. Page status

| Page / part | File(s) | State |
|---|---|---|
| Landing | `pages/LandingPage.tsx`, `components/landing/*` | Done, committed. Six one-screen sections plus the closing footer screen: hero (`LandingOpening` + `BrandStage`), `CategoryTiles`, `FeaturedEdit`, `DealOfTheDay`, `BrandWall`, `Promises`. |
| Shop / category | `pages/ProductsPage.tsx` | Done, committed. Equal-size photo cards, counted category pills, hover crossfade to second photo, 8-per-page pagination. |
| Profile | `pages/Profile.tsx` | Done, committed. Ledger rows, counted tabs, full-width transactions table with status and amount filters, real wishlist tab. |
| Product page | `pages/ProductPage.tsx` | Done, committed. Gallery, price/stock, facts ledger, in-bag stepper, grouped specs. "Buy now" removed (it did nothing). |
| Navbar, wishlist dropdown, cart sidebar | `components/UserNavbar.tsx`, `WishListDropDown.tsx`, `CartDropDown.tsx` | Done, committed. Categories label links to all devices; arrow/hover opens the list. Badges only count devices that still exist. |
| Cart page, wishlist page, About page | `pages/ShoppingCart.tsx`, `Wishlist.tsx`, `AboutUs.tsx` | Done, committed. About uses light Unsplash photos in `client/src/assets/about-*.jpg`. |
| Login and sign up | `Layouts/Login.tsx`, `pages/UserLogin.tsx`, `pages/UserSignup.tsx`, `components/auth/Field.tsx` | Done, approved, committed. Focus keeps fields rounded (the global `:focus-visible` rule in `index.css` no longer forces `border-radius: 4px`, which had squared every pill on focus). |
| Success receipt | `components/SuccessTransaction.tsx` | Done. Ruled rows, volt check and key action, formatted total, an honest state when the transaction cannot be loaded. PDF export and `clearCartAsync` untouched. |
| Checkout | Stripe-hosted | The real checkout is Stripe's page (cart calls `create-checkout-session`). `pages/CheckoutPage.tsx` (route `/checkout`) is **legacy and unreachable from the UI** (its Stripe redirect is commented out, nothing links to it); it was deliberately not redesigned. Delete it or leave it: owner's call. |
| **Info pages** | `pages/ContactUs.tsx`, `pages/FAQ.tsx`, `pages/Shipping&Returns.tsx`, `pages/Terms&Conditions.tsx`, `pages/Privacypolicy.tsx`, shared `components/info/` (`InfoPage.tsx`, `AccordionList.tsx`, `LegalDocument.tsx`), `hooks/useBasePath.ts` | **Built, checked at 1536x730 (tsc and eslint clean, no page errors), waiting for the owner's review and commit.** Brief: `.impeccable/surfaces/client-src-pages-info-pages.md`. Copy kept; removed: black heroes, ghost watermarks, kickers, numbered sections, icon-tile cards, fake map box, always-on "Open now" light, `#` links (Get directions, socials), emoji, doubled disclaimers. Terms/Privacy links to `/privacy-policy` and `/shipping-returns` were dead routes and now use the router (`{{base}}/privacypolicy`, `data-link`). The contact form is still a front-end demo (no endpoint). FAQ gained a "Popular" category (the old "Most asked" cards). Accent pass done: volt form card on Contact, `.marker-link` highlighter links (`index.css`), volt active pills in the FAQ/legal contents, volt Express and "30 day" panels, volt step numbers. Subject field is a custom `components/info/SelectField.tsx`. Navbar has a **Help** dropdown (FAQ, Shipping & Returns, Contact; also in the mobile menu); legal pages stay footer-only. Not yet built: contextual "Shipping & Returns" links on the cart and product pages. Accent pass and Help menu were not re-checked in a browser. |
| Admin console | `/admindashboard/*`, `pages/AdminLogin.tsx` | Out of scope, untouched. The admin sign-in has no visible link now; it opens at `/Login?admin`. |
| `DESIGN.md` / finish review | none | **Not done.** Impeccable's reviewer and documenter agents are not callable in this session; writing `DESIGN.md` from section 2 is still owed. |

Commits on this branch (newest first): `f5eb32a` cart/wishlist/About, `e1b6978` navbar and dropdowns, `e3eba4e` profile filters, `29c01bc` product page, `b4620eb` profile, `f86fa5a` shop page, `6e68a2d` landing, `fc295db` first landing pass.

## 4. Behaviour notes worth knowing

- **Routes:** guests use `/dashboard/...`, signed-in users `/dashboard/:UserId/...`. Every link builds `base = UserId ? /dashboard/${UserId} : /dashboard`. `Login` is `/Login`.
- **Cart and wishlist:** signed-in state is server-backed (Redux `cart`, `wishList`), guests use local storage (`localCart`, `localWishList`). Counts and lists only include devices that still exist in the catalogue.
- **Google sign-in:** the photo is saved at first Google login and now refreshed for existing users (`server/config/passport-setup.ts`; the API server must be restarted to pick this up). Google shows a lettered avatar when an account has no photo. Avatar images use `referrerPolicy="no-referrer"`.
- **Sign up:** after success it switches to the log-in form. Validation (zod), API calls and Google sign-in are unchanged.
- **Promo code** in the cart (`DISCOUNT10`) is display-only; the final price comes from checkout. Stripe checkout logic is untouched everywhere.

## 5. Data changes made to the live Neon database (owner-approved)

- `Images` of 19 of 20 devices replaced with verified Unsplash photos (Amazon Fire Max 11 kept its own). Backup of the previous values: `docs/seed-photo-backup-before-update.json`.
- `Image` of the Smartphones and Tablets categories replaced (one dead link, one wrong photo). Backup: `docs/category-photo-backup-before-update.json`.
- Some photos are close matches, not the exact model (OnePlus shows a OnePlus 9, Galaxy S24 shows the S24 Ultra plus a Flip, Pixel 9 Pro is a render, the ThinkPad has an "Unsplash" sticker).
- Stale saved ids exist (one wishlist id on the email account, one cart line on the Google account) and were left alone; the UI ignores them.

## 6. Running it locally and checking work

```bash
# API (reads the live Neon DB; never write test data to it)
cd server
export DATABASE_URL="$(grep -E '^DATABASE_URL' .env | sed -E "s/^DATABASE_URL=//; s/^'//; s/'$//")"
PORT=3101 npx ts-node index.ts

# Client, pointed at that API
cd client
VITE_PUBLIC_API_URL=http://localhost:3101 npx vite --port 5174
```

- **Ports not to touch:** `5173` is the owner's Vite dev server and `3000` is theirs. Use 3101 and 5174 and stop only your own processes. Never `taskkill /IM node.exe`.
- **Checks that matter:** `npx tsc -b` and `npx eslint <changed files>` in `client`; both are clean for everything redesigned so far.
- **Browser checks:** headless Edge (`C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`, `--headless=new --remote-debugging-port=<port> --user-data-dir=<throwaway>`) driven with `puppeteer-core` (`puppeteer.connect`). Capture the first viewport and any state under review at 1536x730 (and 1280x620 when something must fit one screen). To test pages that need data the account lacks (transactions), intercept the API response in the browser only; do not write to the database.
- **Shell gotchas (Windows Git Bash):** long heredocs containing JavaScript or `\n` escapes in `node -e` are sometimes blocked by the safety check; write scripts with the file tool and run them with a short command. Do not pipe commands that wait on stdin (they hang). Python is not installed.
- **Sourcing photos:** `WebSearch` (allowed domain unsplash.com) finds photo pages; the `web-fetch` agent reads a page and returns its `images.unsplash.com/photo-...` URL; download a candidate set, build a numbered contact sheet in the browser and look at it before choosing. Never scrape Unsplash's private API or bypass its bot check. Photos are free-licence Unsplash.
- **Tooling in the repo (untracked on purpose):** `.agents/skills/` (Emil Kowalski skills incl. `emil-design-eng`), `.github/skills/impeccable/`, `.github/agents/`, `.github/hooks/`, `skills-lock.json`. Also leave `.vscode/settings.json` and `client/package-lock.json` (local changes) out of commits.

## 7. Open decisions and known caveats (the owner's calls)

1. **Unbacked claims kept as supplied** (mock project): trust figures ("4.9 / 5", "10k+ verified reviews", "Best Tech Retailer 2025", "500k+ community"), the "Editor rated" tag, the Deal of the Day's fixed 20% off and its 24-hour countdown that restarts on every load, and the About page's history, stats and team names.
2. **Placeholder contact details** (footer/About/Contact): "123 Tech Street", info@gizmo.com, (123) 456-7890, social links to `#`.
3. **Security issues deliberately not touched** (separate branch, owner's call): hardcoded admin password and JWT secrets (the admin form's "Forgot password?" even fills the password in), unauthenticated `/AdminDashboard/*` routes, user routes trusting the `UserId` in the URL, permissive CORS. A commented-out connection string with a database password sits in `server/.env` line 16 (gitignored); delete it and rotate the password.
4. **The GitHub Actions keep-alive workflow** (`.github/workflows/keep-alive.yml`) fails until the repo variable `BACKEND_URL` (deployed Render URL, no trailing slash) is set under Settings > Secrets and variables > Actions > Variables.
5. **Deferred on purpose:** responsive (phone/tablet) verification, the Impeccable finish review and `DESIGN.md`, a decision on condition-grade wording (every device is "New" today; the UI shows only the stored value and must not invent grades).

## 8. Next steps, in order

1. Branch merged into `main` locally (not pushed).
3. Redesign **checkout and the success receipt** (the receipt has a PDF export; keep it working).
3. Navbar fix worth knowing: `bg-[var(--paper)]/80` generated no CSS (Tailwind cannot apply opacity to a colour variable), so the pill had no background and vanished over black sections; it now uses `bg-[rgb(247_247_245/0.82)]`. Avoid `var(--x)/NN` opacity modifiers.
4. Write `DESIGN.md` from section 2, and do the responsive sweep the owner deferred.
