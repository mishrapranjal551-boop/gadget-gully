# GadgetGully

An online store for mobile phones and the accessories that go with them. Shoppers compare phones, pick a variant, add
accessories that fit and check out. Admins manage products, stock, exchange offers and orders.

**Live site:** https://gadgetgully.srv2182476.hstgr.cloud

A student project. Payments are simulated, nothing is delivered, and product specs and prices are sample data.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- Google Gemini for the AI features, called only from the server
- Playwright for browser and API tests
- Docker Compose on a VPS, with Traefik for HTTPS

## Database

PostgreSQL 17, used with plain SQL through `pg` (no ORM). The tables are in [db/schema.sql](db/schema.sql). One phone has
many variants, each with its own RAM, storage, color, price and stock. The `accessory_compatibility` table says which
accessories fit which phones.

## Core features

- Search and filters by brand, price and RAM, kept in the address
- Phone pages with a variant picker, stock, product details and only the accessories that fit
- Compare up to 3 phones, with the best values highlighted
- Cart and checkout in one transaction, so stock is never oversold
- Sign up and log in, with `user` and `admin` roles checked on the server
- Admin pages for phones, variants, accessories and orders

## Added beyond the minimum

- **AI Phone Advisor:** three preset answers, two phones that are in stock. Every answer is checked against the database.
- **Question box:** answers typed questions from store data only, and refuses other topics.
- **AI review summary:** starts at 3 reviews, written only from what buyers said.
- **Exchange offers**, set by the admin and applied at checkout
- **EMI preview** for 3, 6 and 9 months
- **Use my location** to fill in the city and pincode at checkout
- **Wishlist**, "Show More" lists and Add to Cart on every card
- **Forgot password** with a one-time code. The store sends no email, so the code is shown on the page in demo mode.
  Demo mode is off on the live site, because there anyone who knows an email could use it.
- 63 phones from 10 brands and 203 accessories, all with local pictures

## Checks

Run with `npm test` on a separate test database, with a stand-in for the AI.

| # | Check | Expected result | Result |
|---|-------|-----------------|--------|
| 1 | Sign up, log out, log in with a wrong then a right password | Wrong one refused, right one works | Pass |
| 2 | Reset a forgotten password, then use the code again | Password changes, the code works only once | Pass |
| 3 | Open `/admin` as a visitor and as a shopper | Visitor must log in, shopper is blocked | Pass |
| 4 | Open another shopper's order by its address | 404, nothing shown | Pass |
| 5 | Filter by brand, price and RAM together | Only phones with one in-stock variant matching both price and RAM | Pass |
| 6 | Choose a variant combination that doesn't exist | Moves to the nearest real variant, no crash | Pass |
| 7 | Add a 4th phone to compare | Refused with a message | Pass |
| 8 | Check out with an empty cart, or with more than the stock | Refused, stock and cart unchanged | Pass |
| 9 | Several shoppers buy the last item at the same moment | Only one order succeeds | Pass |
| 10 | Ask the advisor for an Apple phone under ₹25,000 | Says none is in stock and shows 2 real alternatives | Pass |

## Run it on your computer

Needs Node.js 22 or newer. Tests also need Google Chrome.

1. `npm install`
2. Copy `.env.example` to `.env` and fill it in. `GEMINI_API_KEY` is only needed for the AI features.
3. `npm run db:local` starts a local PostgreSQL. Keep it running and open a second terminal.
4. `npm run seed` creates the tables, the products and the admin account.
5. `npm run build`, then `npm start`, and open http://localhost:3000
6. `npm test` runs the checks.

## More

- [PLAN.md](PLAN.md): the build plan
- [logs/](logs): the Claude Code session, with every prompt and reply. Keys, passwords and personal details are removed.
- [CLAUDE.md](CLAUDE.md): the rules given to Claude Code, which was used to build this project
