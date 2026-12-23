# Kick-off prompt — DENTO customer AI assistant

Paste this into a fresh session to start the assistant build. It is the owner's original
prompt, corrected for DENTO as it stands on 2026-12-21 and extended with the scope decided
that day (see `DENTO AI Assistant Context.md`, sections 0a–0c).

Changes from the first draft are listed at the bottom.

---

You are helping me build an in-app AI assistant for DENTO, my Japanese food delivery web app
(React + Vite customer app with the admin inside it at `/admin`, Express + MongoDB backend on
port 4000, JWT auth, foods / cart / orders / users / admin, Stripe Checkout in PHP ₱).

FIRST, read these before writing any code:
1. `context/DENTO AI Assistant Context.md` — lessons from my previous assistant (Todo-kun in
   ToDoHi) plus the agreed scope in sections 0a, 0b and 0c. Follow it.
2. `README.md`, `DEPLOY.md`, `context/CLAUDE_HANDOFF.md`
3. `backend/models`, `backend/routes`, `backend/controllers`, and `frontend/src` (to learn the
   real data shapes and styles)

Then reply with a short summary of what you found and any questions. Do NOT code yet.

## What the assistant is

The shop's cashier or waiter, for customers — guests and signed-in. It takes orders, answers
questions about the site, talks about the dishes in depth (ingredients, preparation, taste),
and answers nutrition questions, including "which dishes suit someone who is anaemic /
diabetic / pregnant". It is not an admin tool and never touches the admin API.

## ABSOLUTE RULES (never break, never loosen)

- Model: Claude Haiku only (`claude-haiku-5-5`), enforced in code; the client refuses any
  other model id.
- Anthropic billing: prepaid credits, auto-reload OFF, low spend limit. Never suggest
  subscriptions, plan upgrades, invoicing or auto-reload.
- `ANTHROPIC_API_KEY` only in `backend/.env` (git-ignored) and Render's Environment. Never in
  the frontend, the repo, logs or chat. Never print or show secret values; check them by name
  and length only.
- Every Claude call: small `max_tokens` (800), 20 s timeout, `maxRetries: 0`, thinking off,
  at most 3 tool calls per message.
- Logs keep token counts only, never message text.
- The assistant NEVER places orders, starts or touches payment, changes addresses or
  accounts, invents prices or promo codes. Cart add/remove only, as PROPOSALS the user
  confirms with a button, re-validated on the server, with Undo.
- The assistant runs as the signed-in customer through the existing controllers. It never
  calls an `adminAuth` route and never sees another customer's orders.
- Prices, totals, fees, allergens, nutrition figures and ETAs come only from the database,
  formatted by the backend. Nothing is computed or remembered by the model.
- **Health answers follow section 0c**: information about the food, never advice about the
  person. No diagnosis, no comment on medicines or blood sugar, one short "check with your
  doctor or dietitian" line, allergies answered from the `allergens` field only, raw dishes
  flagged for pregnancy, and no help ranking dishes by calories for someone who sounds like
  they are starving themselves.
- A dish field that is empty means "the kitchen hasn't listed it" — say so, never guess.
- Never ask the user for card numbers, passwords or addresses in chat.
- Don't commit or push; I do that myself. Tell me the git commands when a phase is ready.
- Don't run live tests that use real AI answers without asking me first.

## WORK IN PHASES

Finish ONE phase, run the checks, tell me what changed and how to test it, then STOP and wait
for my "go" before the next phase.

### Phase 1 — Scope and budget
Write `context/ai-assistant-plan.md`: what the assistant may do and never do (carry 0a and 0c
across), which questions get free rule answers vs Claude, who can use it, and the limits —
per user free/AI answers per day, per network for guests, global AI/day, monthly token cap,
5 messages/minute, 300-character messages. Ask me for any number you're unsure about.

### Phase 2 — Dish knowledge (blocker for the food talk)
A dish today is only `name, description, price, category, image, rating`, so there is nothing
to answer "what's in this?" from. Add the fields in section 0b (`ingredients`, `allergens`,
`diet`, `heat`, `servingNote`, `nutrition`, `preparation`, `nutritionSource`) to `foodModel`,
to `addFood` / `updateFood`, and to the admin dish slip (`DishFormModal`), keeping the 伝票
styling. Empty stays empty. Then I fill the menu in, dish by dish.

### Phase 3 — Backend skeleton (no Claude calls yet)
- Routes: `POST /api/assistant`, `POST /api/assistant/confirm`, `POST /api/assistant/undo`,
  `GET /api/assistant/status` (reports enabled + what's left, never calls Claude).
- `ASSISTANT_ENABLED` must be exactly `"true"` (default off); `ASSISTANT_ENGINE` =
  `rules | claude | hybrid`.
- Usage collection keyed by day; guests counted per hashed IP (`ASSISTANT_IP_SALT`, falling
  back to `JWT_SECRET`; never store raw IPs); rate limit; length cap; separate
  `ASSISTANT_GUEST_*` test limits for local only.
- Haiku-only Anthropic client with the settings above; `dns.setDefaultResultOrder("ipv4first")`;
  error logs show status / type / cause code only.

### Phase 4 — Free rules engine
Deterministic answers with no AI: cart contents, order status and history, opening hours,
delivery fee, exact menu lookups, categories, and help/FAQ from a hand-written `appHelp` file.
Match many phrasings; strip chatter ("pls", "for me", "thanksss", "…"); handle Japanese dish
spellings (ramen/raamen, gyoza/gyouza, katsudon/katsu don); case- and accent-insensitive.

Later phases follow section 9 of the context file: Claude read tools (`search_menu`,
`get_food`, `get_nutrition`, recommendations), cart proposals with confirm and undo, widget
polish, privacy/terms, go live.

---

## What changed from the first draft, and why

1. **"React admin app" is gone.** The admin lives inside the customer app at `/admin`
   (lazy-loaded). The separate `admin/dento` project, its Docker service and its Vercel
   project were deleted. Added a rule that the assistant never touches an `adminAuth` route.
2. **Scope is wider than "take orders and answer FAQs".** It now includes ingredients,
   preparation, nutrients and dishes that suit a condition — the owner's decision on
   2026-12-21, written up as section 0a.
3. **A new phase 2 for dish data.** The nutrition scope is impossible without it; Haiku would
   invent iron and sugar figures. Everything after it shifts by one.
4. **Health rules added to the absolute list** (section 0c), including the eating-disorder
   care rule and "empty field means unknown".
5. **`get_nutrition`** joins the tool list.
6. Current facts worth knowing while reading the code: guest accounts
   (`POST /api/user/guest`, 3-day TTL), order statuses Food Processing → Out for delivery →
   Delivered plus Cancelled, a `rating` field set by the admin (not customer reviews),
   icons from lucide-react, ESLint 9 flat config.
