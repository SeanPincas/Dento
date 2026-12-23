# Claude Handoff Context — Dento

This file is the current briefing for Claude or another AI assistant continuing work on the Dento project. Read this file together with the root `README.md` before making changes.

## Project identity

Dento is a Japanese food delivery platform with three applications:

- `frontend/`: customer-facing React application.
- `backend/`: Express/Node API connected to MongoDB Atlas and Stripe.

GitHub repository: `https://github.com/SeanPincas/Dento`

The repository's current `main` branch contains the Docker setup, secret-safe environment templates, startup helper, and URL-printing container changes. Do not expose or recreate any real value from `backend/.env` in documentation, logs, commits, or chat.

## Current verified state

- MongoDB Atlas cluster is active.
- The new MongoDB database-user password was saved locally in `backend/.env` and tested successfully.
- Direct Mongoose connection succeeded against database `Dento`.
- Docker Compose successfully built all three images.
- Docker containers successfully started with the rotated MongoDB credentials.
- Backend logs showed `Server Started on http://localhost:4000` and `DB Connected`.
- Docker port mappings are `5173` site (admin at `/admin`) and `4000` backend.
- The frontend Docker log prints the local URLs at startup.
- The latest pushed commit at the time of this handoff adds those URL messages.

## How to start the project

Run from `C:\Users\ACER\Desktop\WebProjects\Dento` with Docker Desktop running:

```powershell
docker compose up --build
```

This works without `--env-file` because `docker-compose.yml` explicitly loads `./backend/.env` through the backend service's `env_file` setting.

`docker-compose.override.yml` is loaded automatically, so this command runs the site with the Vite dev server and live reload (file polling enabled via `VITE_USE_POLLING`). `.\start-dento-dev.ps1` does the same detached and prints the URLs.

For the production-style Nginx build (no live reload), skip the override:

```powershell
docker compose -f docker-compose.yml up --build
```

or `.\start-dento.ps1`, which uses the same `-f docker-compose.yml` flag.

Open:

- Customer: `http://localhost:5173`
- Admin: `http://localhost:5173/admin`
- API: `http://localhost:4000`

Stop the stack:

```powershell
docker compose down
```

## Environment rules

The local file `backend/.env` is required and ignored by Git. It contains:

- `MONGODB_URI`
- `JWT_SECRET`
- `STRIPE_SECRET_KEY`
- optionally `PORT` and `FRONTEND_URL`

Use `backend/.env.example` as the template. Never ask the user to paste secrets into chat. If a secret is suspected to have been exposed, rotate it in the provider dashboard and update the local file.

MongoDB Atlas currently needs an allowed client IP. The broad `0.0.0.0/0` rule was used for Docker testing and should be removed or narrowed to the actual deployment/network IP before production.

## Frontend structure (customer app)

- `src/config.js`: API URL, currency (₱), delivery fee (must match `backend/controllers/orderController.js`), max item quantity.
- `src/services/api.js`: every backend call (`api.*`) plus `imageUrl()`. Components never build URLs or auth headers.
- `src/context/StoreContext.jsx`: menu, cart and token; `getTotalCartAmount`, `getDeliveryFee`, `getOrderTotal`, `setItemQuantity`, `signOut`.
- `src/utils/`: `dishSearch.js` (search rules, Japanese category names), `format.js` (`formatPrice`), `motion.js` (`prefersReducedMotion`).
- `src/hooks/useNavbarScroll.js`: navbar see-through / glass / solid states.
- `src/components/ui/`: reusable pieces: `Modal`, `Sheet`, `CeramicPlate`, `QuantityStepper`, `FloatingScrollbar`. Icons come from **lucide-react**.
- `src/components/BambooGrove/`: the bamboo groves; drawings in `public/bamboo/`, regenerated with `scripts/generate-bamboo.py`.

## Architecture and request flow

```text
Browser
  └── localhost:5173 → frontend Nginx → backend:4000   (site + /admin)

Backend Express API
  ├── /api/user   → register, login, guest, me
  ├── /api/food   → food list / add / update / remove (admin for all but list)
  ├── /api/cart   → authenticated cart operations
  ├── /api/order  → place, verify, and customer orders
  ├── /images     → uploaded food images
  └── MongoDB Atlas / Stripe Checkout
```

Customer order flow:

1. User logs in and receives a JWT.
2. Cart requests send the JWT through the auth middleware.
3. The place-order request saves the order; the cart is cleared once payment is verified.
4. The backend creates a Stripe Checkout session and returns its URL.
5. Stripe redirects to `/verify` with `success` and `orderId` query values.
6. The frontend calls `/api/order/verify`.

## Important known issues

These are known product/security gaps, not reasons to undo the Docker work:

1. Payment verification trusts the browser redirect query. Add a Stripe webhook and verify the Checkout Session or Payment Intent server-side before marking an order paid.
2. Admin sign-in is one shared email + password (ADMIN_EMAIL / ADMIN_PASSWORD); no per-staff accounts or audit log.
3. `connectDB()` is started without awaiting it before `app.listen`; production startup should fail clearly or use a healthcheck if the database is unavailable.
4. Docker Compose `depends_on` currently orders startup but does not wait for a backend healthcheck.
5. The dependency audit reported vulnerabilities during image builds. Review upgrades deliberately; do not blindly run `npm audit fix` without testing.
6. There are no automated tests or CI/CD workflows yet.

## Recommended continuation order

1. Implement Stripe webhook verification and test payment success/cancellation.
2. Move uploaded dish photos to object storage.
3. Add backend/frontend healthchecks and automated tests.
4. Choose a production host, configure HTTPS and deployment secrets, and replace local URLs.
5. Restrict MongoDB Atlas network access and configure Stripe production webhooks/keys only at deployment time.
6. The customer AI assistant — read `DENTO AI Assistant Context.md` first; it needs dish
   ingredient and nutrition data before it can answer "what is in this?".

## Working rules for the next assistant

- Preserve existing user changes and inspect `git status` before editing.
- Edit files in place; never rebuild a file from truncated tool output.
- Do not print secrets from `.env` files.
- Do not commit `backend/.env`, dependency folders, build output, or uploaded runtime data.
- Verify after changes: `npm run build` in `frontend/` and, when Docker files change, `docker compose -f docker-compose.yml up --build` (production-style).
- Keep the user informed one step at a time when changing Atlas, credentials, Docker, or deployment settings.


### Phones and tablets (1050px and below)
- `components/BottomNav`: fixed green bar (Home, Menu, raised Order 伝票 with plate count, Search, Account). The top navbar shows only the logo at this size.
- The order slip is the cart. `components/OrderSheet` shows `OrderTray` in `components/ui/Sheet` (bottom sheet on phones, right drawer on tablets). Tapping a line closes it and scrolls to the dish card (`requestLocate` in StoreContext).
- Account (signed in) opens a sheet with My orders, Mobile app, Contact us and Log out; signed out it opens the sign-in pop-up.
- Slip Checkout goes straight to `/order` (sign-in first if needed). `/order` shows the slip read-only (`<OrderTray readOnly />`). `/cart` only redirects to the menu with the slip open. `components/ui/CartTotals` and `pages/Cart/Cart.css` are no longer used.
- Shared UI state in StoreContext: `slipOpen`, `showLogin`, `showSearch`, `locateRequest`, `getCartCount`. `hooks/useOpenSlip` decides sheet (compact) vs sidebar (wide).


### Admin (/admin) — inside the customer app
Lazy-loaded from `App.jsx` (`React.lazy`), so customers never download it. Sign-in stores a
12-hour JWT in `localStorage.adminToken`. Three pages, slim dark icon sidebar: Stats 統計,
Orders 注文, Dishes 献立, with View site 店 and Sign out 退 at the bottom.

**Stats (`AdminDashboard.jsx`, the home page)** — every number is worked out in the browser
from the orders list; there is no stats endpoint. A period filter (Today / This week / This
month / This year / All time, remembered in `localStorage.adminStatsRange`) drives: six tiles
(orders, revenue, average order, items per order, customers, in-progress now), revenue bars,
top dishes, checkout conversion (paid ÷ checkouts started) as a line, revenue by category,
a weekday × hour heatmap, where orders go (by city), regulars now, and the waiting-orders
queue with one-tap next-step buttons. "Regulars" means 3+ paid orders in 7 days or 10+ in 30
(`REGULAR_WEEK` / `REGULAR_MONTH` in `utils/stats.js`), not a lifetime total. Cancelled orders
are excluded from every figure.

**Orders (`AdminOrders.jsx`)** — a Show dropdown (All / In progress / Delivered / Unpaid /
Cancelled, with counts) and a Sort dropdown (Status order, date, total), remembered in
`localStorage.adminOrdersSort`. "Status order" is Preparing → On the way → Delivered, then
unpaid and cancelled. Wide screens (1600px+) show the picked order's dish ticket in a sticky
panel beside a labelled table; below that, each order is a tappable row that opens a bottom
sheet. Each row has a print button, the three-part status switch and a cancel ✕.

**Dishes (`AdminDishes.jsx`)** — the menu as shelves, one row per category in `menu_list`
order, paged (not scrolled) with `usePageSize` measuring how many tiles fit. Toolbar: search,
category, price range, sort (name, price, rating), Clear. Any filter swaps the shelves for a
sorted grid, three rows a page. Tiles show photo, name, description, price, rating and
edit/delete buttons.

**Modals** — all admin dialogs are 伝票 slips (`admin-slipform`): cream paper, dashed rules,
torn bottom edge, a kanji stamp. `DishFormModal` does both add (新) and edit (改);
`ConfirmModal` covers dish delete (削), order cancel (取消) and sign out (退) — there are no
`window.confirm` boxes left. `PrintTicketModal` is the demo kitchen printer: an 80mm ticket
feeds out and `window.print()` sends only the slip to the printer (see the `@media print`
block in `admin.css`).

**Folders** — `frontend/src/admin/`: `components/` (one file per piece), `charts/`,
`hooks/` (`useAdminOrders`, `useMediaQuery`, `usePageSize`, `useStoredChoice`), `utils/`
(`orders`, `orderSort`, `orderStatus`, `orderView`, `stats`, `period`, `dishGroups`,
`dishSort`, `ticket`, `image`), plus `adminContext.js` and `admin.css`.

**Backend** — `POST /api/admin/login` (ADMIN_EMAIL + ADMIN_PASSWORD, 10 tries/15 min per IP,
12h JWT with role admin). `middleware/adminAuth.js` (header `admintoken`) guards
`/api/food/add`, `/api/food/update`, `/api/food/remove`, `/api/order/list`,
`/api/order/status`.

**Order statuses** — "Food Processing" → "Out for delivery" → "Delivered", plus "Cancelled"
(admin only; the customer's tracker shows a cancelled note instead of the steps, and the
order drops out of the in-progress counts). The demo makes no Stripe refund.

**Dish model** — `name, description, price, category, image, rating`. `rating` (0–5, default
4) is set by the admin on the dish slip and shown on the menu card; it is **not** a customer
review score. Real customer ratings would need a review flow (rate dishes on a delivered
order, store sum/count per dish).

**The old separate `admin/dento` app**, its Docker service and Vercel project were removed.

## Session log — December 2026

Work done since the handoff above was first written:

- Guest accounts (`POST /api/user/guest`): random credentials, `isGuest`, 3-day TTL index,
  10 per IP per hour. "Continue as Guest" in the sign-in pop-up. Adding a dish asks a visitor
  to sign in first and applies the pending change afterwards (`pendingCartChange`).
- Stripe demo checkout: red banner with the test card details and copy buttons, prefilled
  address for guests, `customer_email`, `custom_text` on the Checkout page. Still test mode.
- `/verify` clears the cart on success and restores it on cancel; `verifyOrder` clears
  `cartData` server-side.
- My Orders redesign: success hero (only after a Stripe redirect), tracker cards, tabs.
- Profile menu (green glass), favicon, `ScrollToTop`.
- Performance: lazy menu rendering, bamboo split into WebP layers, belt animation pauses off
  screen, 82 dish photos converted to WebP (15.3 MB → 1.4 MB) with `/images` serving the
  `.webp` sibling when the browser accepts it, fewer re-renders, scrollbar knob moved by
  transform.
- Icons: the hand-drawn `components/ui/Icons` file was deleted; the app uses **lucide-react**.
  Navbar/footer images (search, basket, close, social logos) are still PNGs.
- ESLint 9 flat config (`eslint.config.js`); `.eslintrc.cjs` deleted. This clears the
  `inflight` / `rimraf` / `glob` / `@humanwhocodes` deprecation warnings at install.

**After pulling these changes run:** `cd frontend && npm install` (lucide-react, ESLint 9)
and `docker compose up -d --build backend` (dish update route, rating field, Cancelled
status).

## Still open

- **ASSISTANT_NO_LIMITS=true is in backend/.env for development — take it out before this goes public.** With it set, the per-user daily caps, the per-minute rate limit and the AI allowance are all bypassed, so a public deploy would answer without any ceiling on spend. The server logs a warning on every boot while it is on, `/api/assistant/status` reports `limits: "off"`, and the widget's footer ring reads "dev" instead of a percentage.

- Dish photos uploaded through the admin live on the container's disk; Render's free plan
  wipes them on redeploy. Move to object storage (S3/Cloudinary) before production.
- Older orders have wrong dates (the `Date.now()` vs `Date.now` default bug, since fixed).
- No dish ingredients, allergens or nutrition data yet — needed before the AI assistant can
  answer "what is in this?" (see `DENTO AI Assistant Context.md`).
