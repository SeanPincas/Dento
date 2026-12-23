# DENTO AI assistant — scope and budget (Phase 1)

Decided 2026-12-21 with the owner. This is the contract for the build: the numbers here go
into code in Phase 3, not into a later guess. Read it with `DENTO AI Assistant Context.md`
(0a scope, 0b dish data, 0c health rules).

**This is a portfolio project.** The assistant exists to be tried a few times by a recruiter
or a friend, not to serve a restaurant. Every number below is set to the smallest value that
still demonstrates the feature, and the free rules carry as much of the load as possible.

## 1. Decisions

| Question | Decision |
| --- | --- |
| Who can use it | Guests and signed-in customers |
| Engine | `hybrid` — rules answer first, Claude only for what they cannot |
| Model | `claude-haiku-5-5`, enforced in code |
| Cart changes | Proposals only, confirmed by a button, re-validated server-side, with Undo |
| Nutrition with no data | Say the kitchen hasn't listed it. Never guess, never estimate |
| Default state | Off. `ASSISTANT_ENABLED` must be exactly `"true"` |

## 2. What it may do

- **Read:** search the menu, explain a dish, filter (vegetarian, no pork, not spicy, under
  ₱200), show the cart, show order status and history, answer site questions (delivery area,
  hours, fees, payment, guest accounts) from a hand-written `appHelp` file.
- **Talk about food:** ingredients, preparation, taste, what goes together, portion size,
  allergens, nutrients, and which dishes suit someone who names a condition — all from dish
  data only, under the rules in section 0c.
- **Write:** add to cart and remove from cart, as proposals.

## 3. What it never does

Places an order · touches payment or Stripe · changes an address or account · invents a
price, a promo code or a nutrition figure · calls an admin route or sees another customer's
orders · asks for a card number, password or address · diagnoses, comments on medicines or
tells anyone to change a treatment · helps anyone eat less when the message sounds like an
eating disorder.

## 4. Free rules vs Claude

**Free (no AI call), must cover the common path:**
cart contents · order status and history · opening hours · delivery fee · exact dish lookup
by name · category listings ("show me the rolls") · help and FAQ · greetings and thanks.

**Claude (counts against the caps):**
vague wants ("something warm and light") · recommendations and pairings · dietary and
nutrition questions · anything multi-step or unclear.

If a rule can answer it, the rule answers it. Every new phrasing that reaches Claude twice is
a candidate for a rule.

## 5. Limits

| Limit | Value | Why |
| --- | --- | --- |
| Free rule answers / user / day | 5 | Cheap, but stops a loop hammering the DB |
| AI answers / user / day | 3 | Enough to see what it does |
| AI answers / hashed IP / day (guests) | 3 | Same budget per network, not per fresh guest account |
| **Global AI answers / day** | **25** | The real ceiling. A demo never needs more |
| **Monthly token cap** | **50,000** | Hard stop; the month's worth of a demo |
| Rate limit | 5 messages / minute / user | |
| Message length | 300 characters | |
| `max_tokens` per reply | 500 | Replies are 1–3 sentences; 500 is already generous |
| Tool calls per message | 3 | |
| Timeout / retries | 20 s / `maxRetries: 0` | A retry is a second bill |

When a cap is reached the assistant stays up and the free rules keep answering. It says so
plainly: "the demo's AI budget is used up for today — I can still check your cart and orders."

Guests are counted per hashed IP (`ASSISTANT_IP_SALT`, falling back to `JWT_SECRET`); raw IPs
are never stored. Separate `ASSISTANT_GUEST_*` test limits exist for local work only and are
never set on Render — local testing burns the same counters otherwise.

## 6. Spending controls outside the code

- Anthropic: **prepaid credits, auto-reload OFF**, and the account spend limit set to the
  lowest amount you are comfortable losing. Check the current Haiku price in the Console
  before topping up; don't rely on a figure written here.
- `ANTHROPIC_API_KEY` only in `backend/.env` and the Render environment.
- `GET /api/assistant/status` reports whether it is on and what is left **without calling
  Claude**, so production can be checked for free.
- Logs record token counts only, never message text.
- If the month's cap is hit twice in a row, that is a signal to move more phrasings into the
  rules engine, not to raise the cap.

## 7. Dish data this depends on (Phase 2)

Points 3 and 4 of the scope are blocked until `foodModel` carries `ingredients`, `allergens`,
`diet`, `heat`, `servingNote`, `preparation`, `nutrition` and `nutritionSource` (section 0b),
and the admin can fill them in on the dish slip. Until a dish has them, the assistant answers
"the kitchen hasn't listed that for this dish" and offers what it does know.

Filling 82 dishes is manual work. The assistant can ship with only some dishes filled in;
answers simply narrow to those.

## 8. Still to decide (not blocking Phase 2)

- Whether the widget appears on every page or only on the menu and order pages.
- Whether to keep a short conversation history per user (cost vs context).
- Whether to cache identical questions for a day to save tokens.
