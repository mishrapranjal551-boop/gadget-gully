# GadgetGully

GadgetGully sells mobile phones and the accessories that go with them.

- **Shopper** (`user`): compares phones, picks a variant, adds accessories, buys
- **Admin** (`admin`): adds phones, variants and accessories, sees orders

## Domain rules

- Two roles, stored in `users.role`: `user` and `admin`.
- One phone has many variants: `phones` -> `phone_variants`. Each variant has its own `ram_gb`,
  `storage_gb`, `color`, `color_hex`, `price` and `stock`.
- Never put price or stock on the `phones` table.
- Accessory fit is many-to-many, through the `accessory_compatibility` table (`accessory_id`, `phone_id`).
- A phone page shows only accessories linked to that phone in `accessory_compatibility`, each with its
  category tag: Case, Screen Guard, Charger or Audio.
- Catalog cards show "From" and the lowest price among variants that are in stock.
- Table and column names are the same everywhere: schema, API routes and frontend types. `db/schema.sql`
  is the source. Use its names exactly, in snake_case, and never rename a field between layers.

## Choices made where the rules are silent

- Prices are whole rupees, stored as integers.
- When every variant is out of stock, the card says "Sold out" instead of a price.

## Feature guardrails

- **Search and filters** (`q`, `brand`, `maxPrice`, `ram`) run in SQL, joining `phones` and `phone_variants`.
  A phone matches when one in-stock variant meets both the price and RAM filter. Filters live in the URL.
- **Variant picker**: a choice that has no matching variant snaps to the nearest one that exists, so price
  and stock are always defined. Compatible accessories have a one-click Add button.
- **Compare**: up to 3 phone ids, in the URL and localStorage. A 4th is refused with a message. The best
  value in each row is highlighted.
- **Cart**: stored in `cart_items` per user. Quantities are capped at the stock in the database.
- **Checkout**: one transaction that refuses an empty cart, locks and checks stock, copies `unit_price` into
  `order_items`, reduces stock and clears `cart_items`. Payment is fake: never ask for card details.
- **Auth**: passwords hashed with bcryptjs, httpOnly cookie, `password_hash` never leaves the server. There is no
  username. Log in asks for the email, then the password. After 10 wrong passwords in an hour (per visitor and email) it stops.
- **Forgot password**: a 6-digit code, stored scrambled, for 10 minutes, 5 tries and one use. A reset ends every older
  login (`users.session_version`). No email is sent, so `DEMO_PASSWORD_RESET=on` shows the code on the page. Anyone who
  knows an email could use that, so it is off by default, never works for admins, and gives an unknown email a useless code.
- **Wishlist**: the heart on each product, stored in `wishlist` per user. A visitor is sent to log in.
- Every `/api/admin` route and admin page checks the role in the database.
- Never trust a price or total sent by the browser. Validate all input with Zod.

## Extra features

- **Use my location**: the browser's position goes to `/api/location`, which asks OpenStreetMap for the city
  and pincode. The position is never saved.
- **AI** (`src/lib/ai.ts`, Google Gemini, needs `GEMINI_API_KEY`): runs on the server only. Check every answer against the
  database before showing it. Limit calls with `countCall`. Never send names, emails or addresses. If AI fails, say so; never show a made-up answer.
- **AI guardrails**: AI may only talk about products in our database, and the advisor only about phones in stock.
  Shoppers type free text to the AI only in reviews and the question box. Every sentence passes `problemWith` in
  `src/lib/ai-guard.ts` (no links, no numbers or brands that are not in the data) before anyone sees it, and
  stock is read again after the AI answers. Review tags come from a fixed list of phone topics.
- **Question box** (`/api/ask`): the AI gets only products in stock. Each price and battery size must belong to
  the product named beside it (`mixedUp`), off-topic questions get our fixed reply, emails and long numbers are
  removed before sending, questions are never stored, and prices are read again before the answer is shown. When no phone
  is within the price limit in the question, the store answers from the database without the AI (`noneWithin`).
- **Few products to the AI**: never send the whole store. The advisor sends at most 10 scored phones, the question box at
  most 10 phones and 12 accessories (`src/lib/shortlist.ts`).
- **Advisor**: 3 preset answers, 2 phones, one reason each. SQL picks the candidates (in stock, price, brand);
  with fewer than 2 it adds the closest phones and sets `relaxedMatch` with a notice. Only those records reach
  the AI. Its `phoneId` and `variantId` must match a record, then price and stock are read again. If AI fails
  or says "I don't know", the specs decide and the page says so. `phoneId`, `variantId` and `relaxedMatch` are
  the only camelCase names.
- **Exchange**: the discount comes from `exchange_offers`, which the admin edits. It needs a new phone in the
  cart, one old phone per order, and is never more than the new phones cost. Orders keep a copy.
- **EMI**: price divided by 3, 6 and 9 months, no interest, rounded up.
- **Reviews**: only buyers, one per phone, editing replaces it. From 3 reviews, `review_summaries` holds the AI
  summary. It is rewritten when `reviews_key` no longer matches the reviews.

## Design

- Colors, badges, cards and buttons are defined once in `src/app/globals.css`. The store is black with orange
  for actions and prices. Text on orange is black, because white is too faint. Emerald means "In Stock", fits or
  saves money, amber means low stock, red means out of stock.
- Every product picture stands on a `.stage`, a glow in its own color, so black products stay visible.
- Nothing may move without stopping, except the floating phone in the front page ad (`phone-ad.tsx`). A ticker
  that scrolled all the time doubled the processor use of every page.
- The ad shows a different colorful phone in stock each day. Its price, EMI and exchange amount come from the database.
- Lists show 12 products and "Show More" adds 12 (`?show=` in the address). There are no "See all" links.
- Each phone card has a heart and "Add to Cart", which adds the cheapest variant in stock. The card names that variant.
- Cards carry a brand tag, stars, 3 spec pills, color dots and the price. `src/lib/cards.ts` reads the extra
  values; it only reads, and the catalog API stays as it is.
- Every button that waits shows `Spinner`, AI answers show a skeleton, filtering shows skeleton cards, and `useToast` confirms
  what was added to the cart or to compare.
- The section bar (`mode-bar.tsx`) is on every page: Store Dashboard (`/`), Audio & Accessories (`/?tab=accessories`),
  Compare, AI Advisor, My Orders when logged in, Admin Dashboard for admins only. Every other page starts with `DashboardLink`.
- The sticky header's height is `--header` in `globals.css`. Anything sticky below it uses `--below-header`.
- Audio type (Earbuds, Speakers, Home Theatre) and spec badges come from the product name (`src/lib/audio.ts`), not from
  the database. Product names are our own, never another company's brand.
- Add buttons say "Adding...", then "Added" for 1.5 seconds. The equalizer on audio cards plays a few times and while
  hovered, and the dot on AI Advisor pulses once every 5 seconds.
- Don't add `loading.tsx` or `Suspense` around pages: streaming turns 404 pages into status 200.
- Pages must fit a screen 360 px wide. Only wide admin tables scroll sideways, inside their card.

## Starting data

- `scripts/data/` (joined in `scripts/starting-data.mjs`): at least 50 phones in 8 or more brands, from budget to flagship. Each has 2 to 4
  variants with distinct prices, one of them sold out and one low on stock (1 to 5).
- At least 40 earbuds, plus speakers, home theatre, chargers, cases and screen guards. Every phone has all four categories.
- Every product has `highlights`, `specs` (label and value), `in_the_box` and `warranty`. Phone and accessory pages show
  them, and say "Not listed" when the admin left one empty. The specs are sample data for a student store.
- `seed` is safe to run again: it adds what is missing and never changes a row that exists,
  except to fill in product details where all four are empty.
- Pictures are local files in `public/images/`. `Picture` shows a placeholder if one can't be loaded.
- Pages and API routes read the database on every request. Never cache the catalog.
- Passwords and secrets come from `process.env`. Never write one in a committed file, tests included.

## Commands

- `npm run db:local`: start the local Postgres named in `DATABASE_URL` (keep it running)
- `npm run seed`: create or update the tables (`db/schema.sql` must stay safe to run again) and add missing data
- `npm run images`: redraw `public/images` after changing `scripts/data/`
- `npm run dev`, `npm run build`, `npm test` (build first)
- `docker-compose.yml`: the live store on a server with Traefik. Its secrets are in `app.env` and `db.env` on that server
  only. Seed by hand, not on every start, or products the admin deleted would come back.
