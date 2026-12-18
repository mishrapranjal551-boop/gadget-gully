# GadgetGully: build plan

Stack: Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL with plain SQL (`pg`), bcryptjs.
There is no ORM, so table and column names stay the same from the schema to the pages.

1. Domain rules and database schema (done)
2. Starting data: 50 or more phones, 40 or more earbuds and other accessories, local pictures, a seed that is safe to run again (done)
3. Sign up, log in, log out, roles
4. Catalog with search and filters kept in the URL
5. Phone page: variant picker, matching accessories with one-click add
6. Compare up to 3 phones, best specs highlighted
7. Cart in the database, checkout in one transaction, order history
8. Admin: add and edit phones, variants and accessories; see orders
9. Browser tests for each feature and for wrong use
10. Extra features: use my location, AI phone advisor, exchange offer, EMI, reviews with AI summary (done)
11. Wishlist, "Show More" lists, product details, forgot password (done)
12. Live URL on a VPS with Docker, public GitHub repo (done)
13. Later: returns
