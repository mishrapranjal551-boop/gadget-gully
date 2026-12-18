import { expect, test, type APIRequestContext } from "@playwright/test";
import pg from "pg";
import type { Advice, Cart, PhoneDetail } from "../src/lib/types";
import { accessory, add, get, logIn, newPhone, openMenu, PASSWORD, pay, phone, phones, signUp } from "./helpers";

const NEW = `${PASSWORD}-new`;
const ask = (api: APIRequestContext, email: string) => api.post("/api/auth/forgot-password", { data: { email } });
const reset = (api: APIRequestContext, email: string, code: string, password = NEW) => api.post("/api/auth/reset-password", { data: { email, code, password } });
const logInWith = async (api: APIRequestContext, email: string, password: string) => (await api.post("/api/auth/login", { data: { email, password } })).status();
async function rows<T>(sql: string, values: unknown[] = []) {
  const db = new pg.Client({ connectionString: process.env.TEST_DATABASE_URL });
  await db.connect();
  try { return (await db.query(sql, values)).rows as T[]; } finally { await db.end(); }
}

test("a forgotten password is changed through the pages, and older logins end", async ({ page, browser }) => {
  const old = (await browser.newContext()).request, { email } = await signUp(old);
  const hash = async () => (await rows<{ password_hash: string }>("select password_hash from users where email = $1", [email]))[0].password_hash;
  const before = await hash();
  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page.getByRole("heading", { name: "Forgot password" })).toBeVisible(); // the login page has an Email box too
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Get a code" }).click();
  const code = await page.getByTestId("demo-code").innerText();
  const [stored] = await rows<{ code_hash: string }>("select r.code_hash from password_resets r join users u on u.id = r.user_id where u.email = $1", [email]);
  expect(stored.code_hash).not.toContain(code);
  await page.getByLabel("6-digit code").fill(code);
  await page.getByLabel("New password").fill(NEW);
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Your password is changed.")).toBeVisible();
  await logIn(page, email, NEW);
  await openMenu(page);
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();

  const after = await hash();
  expect(after).not.toBe(before);
  expect(after).toMatch(/^\$2[aby]\$12\$/);
  expect((await old.get("/api/orders")).status()).toBe(401); // the login from before the change
  expect((await reset(old, email, code)).status()).toBe(400); // a code works once
  expect(await logInWith(old, email, PASSWORD)).toBe(401);
});

test("a reset code can't be guessed, expires, and never works for an admin or an unknown email", async ({ request }) => {
  const { email } = await signUp(request);
  const { demo_code } = await (await ask(request, email)).json(), wrong = demo_code === "000000" ? "000001" : "000000";
  expect((await reset(request, email, demo_code, "short")).status()).toBe(400);
  for (let i = 0; i < 5; i++) expect((await reset(request, email, wrong)).status()).toBe(400);
  expect((await reset(request, email, demo_code)).status()).toBe(400); // right, but after 5 wrong ones
  const late = await (await ask(request, email)).json();
  await rows("update password_resets set expires_at = now() - interval '1 second' where user_id = (select id from users where email = $1)", [email]);
  expect((await reset(request, email, late.demo_code)).status()).toBe(400);
  expect(await logInWith(request, email, PASSWORD)).toBe(200);

  const boss = process.env.TEST_ADMIN_EMAIL!;
  for (const other of [boss, "nobody@example.test"]) {
    const reply = await ask(request, other), body = await reply.json();
    expect([reply.status(), Object.keys(body)]).toEqual([200, ["demo_code", "minutes"]]); // looks the same as for a shopper
    expect((await reset(request, other, body.demo_code)).status()).toBe(400);
  }
  expect(await logInWith(request, boss, process.env.TEST_ADMIN_PASSWORD!)).toBe(200);
});

test("ten wrong passwords stop the guessing, even for the right one", async ({ request }) => {
  const { email } = await signUp(request);
  for (let i = 0; i < 10; i++) expect(await logInWith(request, email, `wrong-${i}`)).toBe(401);
  expect(await logInWith(request, email, PASSWORD)).toBe(429);
});

test("Show More adds 12 products at a time, on every list", async ({ page }) => {
  for (const [path, item, kind] of [["/", "phone-card", "phones"], ["/phones", "phone-card", "phones"], ["/?tab=accessories", "accessory", "accessories"], ["/accessories", "accessory", "accessories"]] as const) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: /see all/i })).toHaveCount(0);
    const cards = page.getByTestId(item), showing = page.getByTestId("showing");
    await expect(cards, path).toHaveCount(12);
    await expect(showing).toHaveText(/^Showing 12 of \d+ products$/);
    const first = await cards.first().innerText();
    await page.getByRole("button", { name: "Show More" }).click();
    await expect(cards, path).toHaveCount(24);
    await expect(showing).toHaveText(/^Showing 24 of/);
    await page.reload(); // the number is kept in the address
    await expect(cards, kind).toHaveCount(24);
    if (path === "/accessories") expect(await cards.first().innerText()).toBe(first);
  }
  await page.goto("/phones?show=9999");
  await expect(page.getByTestId("showing")).not.toHaveText(/^Showing 12 of/);
  const total = await page.getByTestId("phone-card").count();
  expect(total).toBeGreaterThanOrEqual(50);
  await expect(page.getByTestId("showing")).toHaveText(`Showing ${total} of ${total} products`);
  await expect(page.getByRole("button", { name: "Show More" })).toHaveCount(0);
  await page.getByLabel("Samsung", { exact: true }).check(); // a new filter starts at 12 again
  await expect(page).toHaveURL(/\/phones\?brand=Samsung$/);
  for (const bad of ["abc", "-5", "0"]) { await page.goto(`/phones?show=${bad}`); await expect(page.getByTestId("phone-card")).toHaveCount(12); }
});

test("the heart saves a product for this shopper only, and asks a visitor to log in", async ({ page, browser }) => {
  const s24 = await phone(page.request, "Galaxy S24"), buds = await accessory(page.request, "Wireless Earbuds");
  await page.goto("/phones?q=Galaxy%20S24");
  await page.getByRole("button", { name: "Like Samsung Galaxy S24", exact: true }).click();
  await expect(page).toHaveURL(/\/login\?next=/);
  expect((await page.request.get("/api/wishlist")).status()).toBe(401);

  await signUp(page.request);
  await page.goto("/phones?q=Galaxy%20S24");
  const heart = page.getByRole("button", { name: "Like Samsung Galaxy S24", exact: true });
  await expect(heart).toHaveAttribute("aria-pressed", "false");
  await heart.click();
  await expect(page.getByText("Saved to your wishlist")).toBeVisible();
  expect((await page.request.post("/api/wishlist", { data: { accessory_id: buds.id, liked: true } })).ok()).toBe(true);
  await page.reload();
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  await openMenu(page);
  await page.getByRole("link", { name: "Wishlist" }).click();
  await expect(page.getByTestId("phone-card")).toHaveCount(1);
  await expect(page.getByTestId("accessory")).toHaveCount(1);
  await page.getByRole("button", { name: "Like Wireless Earbuds" }).click();
  await expect(page.getByTestId("accessory")).toHaveCount(0);
  expect(await (await page.request.get("/api/wishlist")).json()).toEqual({ phone_ids: [s24.id], accessory_ids: [] });

  const other = (await browser.newContext()).request;
  await signUp(other);
  expect(await (await other.get("/api/wishlist")).json()).toEqual({ phone_ids: [], accessory_ids: [] });
  expect((await other.post("/api/wishlist", { data: { phone_id: 999999, liked: true } })).status()).toBe(404);
  for (const bad of [{ liked: true }, { phone_id: 1, accessory_id: 1, liked: true }, { phone_id: "x", liked: true }]) expect((await other.post("/api/wishlist", { data: bad })).status()).toBe(400);
});

test("Add to Cart on a phone card adds the variant the card shows", async ({ page }) => {
  await page.goto("/phones?q=13C"); // its cheapest variant is sold out, so the next one is shown
  const card = page.getByTestId("phone-card"), button = card.getByRole("button", { name: "Add to Cart Xiaomi Redmi 13C" });
  await expect(card).toContainText("From ₹8,999");
  await expect(card).toContainText("6 GB RAM, 128 GB, Stardust Black");
  await button.click();
  await expect(page).toHaveURL(/\/login\?next=/);
  await signUp(page.request);
  await page.goto("/phones?q=13C");
  await button.click();
  await expect(card.getByText("Added", { exact: true })).toBeVisible();
  await expect(page.getByTestId("cart-count")).toHaveText("1");
  const { cart_items } = await get<Cart>(page.request, "/api/cart");
  expect(cart_items[0]).toMatchObject({ price: 8999, quantity: 1 });
});

test("the search bar has a search button and a clear button", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("search"), box = search.getByRole("searchbox");
  await expect(search.getByRole("button", { name: "Clear search" })).toHaveCount(0);
  await box.fill("pixel");
  await search.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\/phones\?q=pixel$/);
  await expect(page.getByTestId("result-count")).toHaveText("5 phones");
  await search.getByRole("button", { name: "Clear search" }).click();
  await expect(page).toHaveURL(/\/phones$/);
  await expect(box).toHaveValue("");
});

test("product pages show the details a shopper needs", async ({ page, request }) => {
  const rowsOf = () => page.getByTestId("specs").locator("th").allInnerTexts();
  await page.goto(`/phones/${(await phone(request, "Galaxy S24")).id}`);
  expect(await rowsOf()).toEqual(expect.arrayContaining(["Display", "Processor", "Rear Camera", "Front Camera", "Battery & Charging", "RAM", "Storage", "Operating System", "In the Box", "Warranty"]));
  await expect(page.getByTestId("highlights")).toBeVisible();
  const charger = await accessory(request, "45 W USB-C Charger");
  await page.goto("/accessories?category=Charger");
  await page.getByRole("link", { name: charger.name, exact: true }).click();
  await expect(page.getByRole("heading", { name: charger.name, level: 1 })).toBeVisible();
  expect(await rowsOf()).toEqual(expect.arrayContaining(["Wattage", "Port Type", "Cable Included", "Safety Protection", "In the Box", "Warranty"]));
  await expect(page.getByRole("link", { name: "Samsung Galaxy S24", exact: true })).toBeVisible();
  expect((await page.goto("/accessories/999999"))?.status()).toBe(404);
  expect((await page.goto("/accessories/abc"))?.status()).toBe(404);
});

test("the admin writes product details, and an edit without them keeps them", async ({ browser }) => {
  const { boss, phone: p } = await newPhone(browser, "Detailed");
  await boss.goto(`/admin/phones/${p.id}`);
  await boss.getByLabel(/^Highlights/).fill("Bright screen\nLight body");
  await boss.getByLabel(/^Specs/).fill("Processor: Gully One\nno colon here");
  await boss.getByRole("button", { name: "Save phone" }).click();
  await expect(boss.locator("main").getByRole("alert")).toBeVisible();
  await boss.getByLabel(/^Specs/).fill("Processor: Gully One");
  await boss.getByRole("button", { name: "Save phone" }).click();
  await expect(boss).toHaveURL(/\/admin\/phones$/);
  await boss.goto(`/phones/${p.id}`);
  await expect(boss.getByRole("row", { name: "Processor Gully One" })).toBeVisible();
  await expect(boss.getByRole("row", { name: "Warranty Not listed" })).toBeVisible();
  const { id: _, accessories: _a, highlights: _h, specs: _s, in_the_box: _b, warranty: _w, ...rest } = p;
  expect((await boss.request.put(`/api/admin/phones/${p.id}`, { data: { ...rest, model: "Detailed Two" } })).ok()).toBe(true);
  expect((await get<{ phone: PhoneDetail }>(boss.request, `/api/phones/${p.id}`)).phone.highlights).toEqual(["Bright screen", "Light body"]);
});

test("checkout is refused when the stock fell below the cart, and nothing changes", async ({ request, browser }) => {
  const { boss, phone: p } = await newPhone(browser, "Scarce", { stock: 3 }), v = p.phone_variants[0];
  await signUp(request);
  for (let i = 0; i < 3; i++) expect((await add(request, { variant_id: v.id })).status()).toBe(201);
  const { id: _, accessories: _a, ...rest } = p;
  expect((await boss.request.put(`/api/admin/phones/${p.id}`, { data: { ...rest, phone_variants: [{ ...v, stock: 2 }] } })).ok()).toBe(true);
  expect((await pay(request, { expected_total: 27000 })).status()).toBe(409);
  const now = (await get<{ phone: PhoneDetail }>(request, `/api/phones/${p.id}`)).phone.phone_variants[0];
  expect(now.stock).toBe(2);
  expect((await get<{ orders: unknown[] }>(request, "/api/orders")).orders).toHaveLength(0);
  expect((await get<Cart>(request, "/api/cart")).cart_items).toHaveLength(1);
});

test("impossible wishes still give 2 real phones in stock, with a notice", async ({ request }) => {
  const all = await phones(request);
  for (const brand of new Set(all.map((p) => p.brand).filter((b) => b !== "Gully"))) {
    const reply = await request.post("/api/advisor", { data: { budget: "under_25k", main_use: "gaming", brand } });
    expect(reply.status(), brand).toBe(200);
    const { recommendations, relaxedMatch, notice } = (await reply.json()) as Advice;
    expect(recommendations).toHaveLength(2);
    expect(Boolean(notice)).toBe(relaxedMatch);
    if (["Apple", "Google"].includes(brand)) expect(relaxedMatch, brand).toBe(true);
    for (const r of recommendations) {
      const { phone: p } = await get<{ phone: PhoneDetail }>(request, `/api/phones/${r.phoneId}`), v = p.phone_variants.find((x) => x.id === r.variantId);
      expect(v, brand).toMatchObject({ price: r.price });
      expect(v!.stock).toBeGreaterThan(0);
    }
  }
});

test("a new phone and accessory from the admin are on the front page at once", async ({ page, browser }) => {
  const { boss } = await newPhone(browser, "Today");
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Gully Today", exact: true })).toBeVisible();
  const data = { name: "Today Stand", category: "Charger", image_url: "", price: 500, stock: 5, phone_ids: [1] };
  expect((await boss.request.post("/api/admin/accessories", { data })).status()).toBe(201);
  await page.goto("/?tab=accessories&category=Charger");
  await expect(page.getByTestId("accessory").filter({ hasText: "Today Stand" })).toBeVisible();
});
