import { expect, test } from "@playwright/test";
import type { Accessory, AccessoryWithPhones, AdminOrder, Cart, Order, PhoneDetail } from "../src/lib/types";
import { best } from "../src/lib/compare";
import { audioKind, audioSpecs } from "../src/lib/audio";
import { accessory, add, ADDRESS, admin, get, logIn, openMenu, PASSWORD, pay, phone, phones, signUp } from "./helpers";

test("sign up, log out and log in through the pages, with passwords kept private", async ({ page, context }) => {
  const email = `ui${Date.now()}@example.test`;
  await page.goto("/signup");
  await page.getByLabel("Name").fill("Ui Shopper");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create an account" }).click();
  await openMenu(page);
  await page.getByRole("button", { name: "Log out" }).click();
  await page.getByRole("link", { name: "Log in" }).click();
  await expect(page.getByLabel(/user ?name/i)).toHaveCount(0);
  await logIn(page, email, "wrong-password");
  await expect(page.getByText("The email or password is wrong.")).toBeVisible();
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await openMenu(page);
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
  expect((await context.cookies()).find((c) => c.name === "gg_session")?.httpOnly).toBe(true);
});

test("the API never returns password_hash and ignores a role sent at sign up", async ({ request, browser }) => {
  const { email, text } = await signUp(request);
  const me = await (await request.get("/api/auth/me")).text();
  const login = await (await request.post("/api/auth/login", { data: { email, password: PASSWORD } })).text();
  const orders = await (await (await admin(browser)).request.get("/api/admin/orders")).text();
  for (const body of [text, me, login, orders]) expect(body).not.toMatch(/password|\$2[aby]\$/);
  expect(JSON.parse(me).user.role).toBe("user");
  expect((await request.post("/api/auth/signup", { data: { name: "Again", email: email.toUpperCase(), password: PASSWORD } })).status()).toBe(409);
});

test("filters need one in-stock variant that meets price and RAM together", async ({ request }) => {
  const models = async (search: string) => (await phones(request, search)).map((p) => p.model).sort();
  expect(await models("?brand=OnePlus&ram=16&maxPrice=43000")).toEqual(["12R"]);
  expect(await models("?brand=OnePlus&ram=16&maxPrice=42000")).toEqual([]); // the 12R costs 42,999 with 16 GB
  expect(await models("?ram=4")).toEqual(["C65 5G", "Redmi 14C"]); // the 4 GB Redmi 13C is sold out
  expect(await models("?brand=Google&brand=Nothing")).toEqual(["CMF Phone 1", "Phone (2)", "Phone (2a)", "Phone (3a)", "Phone (3a) Pro", "Pixel 8", "Pixel 8a", "Pixel 9", "Pixel 9 Pro", "Pixel 9a"]);
  expect(await models("?q=redmi%20note")).toEqual(["Redmi Note 13 Pro", "Redmi Note 14", "Redmi Note 14 Pro"]);
  expect(await models("?q=%25")).toEqual([]);
  expect((await phones(request, "?maxPrice=abc&ram=x")).length).toBeGreaterThanOrEqual(50);
  // The 4 GB Redmi 13C at 7,999 is sold out, so its card starts at 8,999.
  expect((await phones(request, "?q=13C"))[0].min_price).toBe(8999);
});

test("filters stay in the address, survive a reload, and can be cleared", async ({ page }) => {
  await page.goto("/phones");
  await page.getByLabel("Samsung", { exact: true }).check();
  await expect(page).toHaveURL(/\/phones\?brand=Samsung$/);
  await expect(page.getByTestId("result-count")).toHaveText("9 phones");
  await page.getByLabel("Highest price in ₹").fill("20000");
  await expect(page).toHaveURL(/maxPrice=20000/);
  await expect(page.getByTestId("result-count")).toHaveText("2 phones");
  await page.reload();
  await expect(page.getByLabel("Samsung", { exact: true })).toBeChecked();
  await expect(page.getByLabel("Highest price in ₹")).toHaveValue("20000");
  // The navbar search keeps the filters, and each active filter has its own chip.
  await page.getByRole("search").getByRole("searchbox").fill("M35");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/q=M35/);
  await expect(page.getByTestId("active-filter")).toHaveText(["Up to ₹20,000", "Samsung", "“M35”"]);
  await page.getByRole("button", { name: "Remove filter “M35”" }).click();
  await expect(page.getByTestId("active-filter")).toHaveCount(2);
  await page.getByLabel("Highest price in ₹").fill("1");
  await expect(page.getByRole("heading", { name: "No phones match" })).toBeVisible();
  await page.getByRole("link", { name: "Reset Filters" }).click();
  await expect(page).toHaveURL(/\/phones$/);
  await page.getByLabel("Samsung", { exact: true }).check();
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page).toHaveURL(/\/phones$/);
  await expect(page.getByLabel("Samsung", { exact: true })).not.toBeChecked();
});

test("picking a variant changes price, stock and picture, and a missing combination snaps", async ({ page, request }) => {
  const p = await phone(request, "Galaxy S24");
  await page.goto(`/phones/${p.id}`);
  await expect(page.getByTestId("price")).toHaveText("₹54,999");
  await page.getByText("256 GB", { exact: true }).click();
  await expect(page.getByTestId("price")).toHaveText("₹59,999");
  await expect(page.getByTestId("moved")).toHaveText("");
  // Marble Grey is sold only with 128 GB.
  await page.getByText("Marble Grey", { exact: true }).click();
  await expect(page.getByTestId("price")).toHaveText("₹55,999");
  await expect(page.getByTestId("moved")).toContainText("switched to 128 GB storage");
  await expect(page.getByAltText("Samsung Galaxy S24 in Marble Grey")).toHaveAttribute("src", /b9babd/);
  await page.getByText("Cobalt Violet", { exact: true }).click();
  await page.getByText("256 GB", { exact: true }).click();
  await expect(page.getByTestId("stock")).toHaveText("Out of Stock");
  await expect(page.getByRole("button", { name: "Out of Stock" })).toBeDisabled();
  await page.reload();
  await expect(page.getByTestId("price")).toHaveText("₹60,999");
});

test("every choice on every phone always leads to a real variant", async ({ page, request }) => {
  for (const model of ["Galaxy A55", "iPhone 15", "OnePlus 12"]) {
    const p = await phone(request, model);
    await page.goto(`/phones/${p.id}`);
    const radios = page.locator('main input[type="radio"]');
    for (let i = 0; i < (await radios.count()); i++) {
      await radios.nth(i).check({ force: true });
      const [color, ram, storage] = await Promise.all(["color", "ram_gb", "storage_gb"].map((n) => page.locator(`label:has(input[name="${n}"]:checked)`).innerText()));
      const v = p.phone_variants.find((x) => x.color === color.trim() && `${x.ram_gb} GB` === ram.trim() && `${x.storage_gb} GB` === storage.trim());
      expect(v, `${model}: ${color} ${ram} ${storage}`).toBeTruthy();
      expect((await page.getByTestId("price").innerText()).replace(/\D/g, "")).toBe(String(v!.price));
    }
  }
});

test("a phone page shows only its linked accessories, with categories", async ({ page, request }) => {
  const p = await phone(request, "Pixel 9");
  const all = await get<{ accessories: AccessoryWithPhones[] }>(request, "/api/accessories");
  const linked = all.accessories.filter((a) => a.phones.some((x) => x.id === p.id)).map((a) => a.name).sort();
  expect(p.accessories.map((a: Accessory) => a.name).sort()).toEqual(linked);
  expect(linked).not.toContain("Fabric Case for Pixel 8a");
  await page.goto(`/phones/${p.id}`);
  await expect(page.getByTestId("accessory")).toHaveCount(12);
  const more = page.getByRole("button", { name: "Show More" });
  while (await more.count()) await more.click();
  await expect(page.getByTestId("accessory")).toHaveCount(linked.length);
  await expect(page.getByTestId("showing")).toHaveText(`Showing ${linked.length} of ${linked.length} products`);
  await expect(page.getByTestId("accessory").filter({ hasText: "45 W USB-C Charger" }).getByText("Charger", { exact: true })).toBeVisible();
});

test("compares 3 phones, blocks a 4th with a message, and highlights the best values", async ({ page }) => {
  await page.goto("/phones?show=72");
  for (const name of ["Samsung Galaxy S24", "Samsung Galaxy M35", "Google Pixel 8a"]) await page.getByLabel(`Compare ${name}`, { exact: true }).check();
  await page.getByLabel("Compare Apple iPhone 15", { exact: true }).click();
  await expect(page.getByText("You can compare 3 phones at most. Remove one to add another.")).toBeVisible();
  await expect(page.getByLabel("Compare Apple iPhone 15", { exact: true })).not.toBeChecked();
  await expect(page.getByTestId("toast")).toContainText("Added to compare");
  await page.reload(); // the list is kept in the browser
  await expect(page.getByTestId("compare-count")).toHaveText("3/3 selected");
  await expect(page.getByTestId("compare-badge")).toHaveText("3/3");
  await page.getByRole("link", { name: "Compare Now" }).click();
  await expect(page.locator("thead th")).toHaveCount(3);
  const bestIn = (row: string) => page.getByRole("row", { name: new RegExp(`^${row}`) }).locator("td[data-best]");
  await expect(bestIn("Battery")).toHaveText(/6000 mAh/);
  await expect(bestIn("Price from")).toHaveText(/17,499/);
  await expect(bestIn("Main camera")).toHaveText(/64 MP/);
  await expect(bestIn("Refresh rate")).toHaveCount(0); // all equal
  await page.getByRole("link", { name: "Remove Samsung Galaxy M35" }).click();
  await expect(page.locator("thead th")).toHaveCount(2);
  await page.goto("/compare"); // without ids, the saved list is used
  await expect(page).toHaveURL(/ids=\d+,\d+$/);
  await page.goto("/compare?ids=1,2,3,4");
  await expect(page.locator("thead th")).toHaveCount(3);
  await expect(page.getByText("only the first 3 are shown")).toBeVisible();
  expect((await page.request.get("/api/compare?ids=1,2,3,4")).status()).toBe(400);
  expect(best([1, 3, 3], "high")).toEqual([false, true, true]);
});

test("the phone page leads back to the page the shopper came from", async ({ page, request }) => {
  const ids = [(await phone(request, "Galaxy S24")).id, (await phone(request, "Pixel 8a")).id];
  await page.goto(`/compare?ids=${ids.join()}`);
  await page.locator("thead").getByRole("link", { name: /Google Pixel 8a/ }).first().click();
  await expect(page.getByRole("heading", { name: "Google Pixel 8a", level: 1 })).toBeVisible();
  await page.getByText("256 GB", { exact: true }).click(); // choosing a variant changes the address, but not where "back" goes
  await page.reload();
  await page.getByRole("link", { name: "Back to compare" }).click();
  await expect(page).toHaveURL(new RegExp(`/compare\\?ids=${ids.join("(,|%2C)")}$`));
  await expect(page.locator("thead th")).toHaveCount(2);

  await page.goto("/phones?brand=Google");
  await page.getByRole("link", { name: "Google Pixel 9", exact: true }).click();
  await page.getByRole("link", { name: "Back to phones" }).click();
  await expect(page).toHaveURL(/\/phones\?brand=Google$/); // the filter is kept

  const fresh = await (await page.context().browser()!.newContext()).newPage(); // opened from a shared link
  await fresh.goto(`/phones/${ids[0]}`);
  await fresh.getByRole("link", { name: "Back to phones" }).click();
  await expect(fresh).toHaveURL(/\/phones$/);
});

test("a phone and a matching case are bought in one order, through the pages", async ({ page, browser }) => {
  const p = await phone(page.request, "Pixel 8a"), before = await accessory(page.request, "Fabric Case for Pixel 8a");
  await page.goto(`/phones/${p.id}`);
  await page.getByRole("button", { name: "Add to cart" }).click(); // logged out, so it asks to log in
  await expect(page).toHaveURL(/\/login\?next=/);
  await signUp(page.request);
  await page.goto(`/phones/${p.id}`);
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByTestId("toast")).toContainText("Added to cart");
  await expect(page.getByTestId("cart-count")).toHaveText("1");
  await page.getByRole("button", { name: "Add Fabric Case for Pixel 8a" }).click();
  await expect(page.getByTestId("cart-count")).toHaveText("2");
  await page.getByRole("link", { name: /^Cart/ }).click();
  await expect(page.getByTestId("total")).toHaveText("₹41,998");
  await page.getByRole("link", { name: "Check out" }).click();
  await page.getByLabel("Mobile number").fill("9876543210");
  await page.getByLabel("House number and street").fill("12 Market Lane");
  await page.getByLabel("City").fill("Pune");
  await page.getByLabel("Pincode").fill("411001");
  await page.getByText("Test a declined payment").click();
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("The test payment was declined.")).toBeVisible();
  await page.getByText("Test UPI payment").click();
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Order placed")).toBeVisible();
  await expect(page.getByTestId("cart-count")).toHaveCount(0);
  await openMenu(page);
  await page.getByRole("link", { name: "Orders", exact: true }).click();
  await expect(page.getByText("Google Pixel 8a, Fabric Case for Pixel 8a")).toBeVisible();

  const after = await phone(page.request, "Pixel 8a");
  expect(after.phone_variants[0].stock).toBe(p.phone_variants[0].stock - 1);
  expect((await accessory(page.request, "Fabric Case for Pixel 8a")).stock).toBe(before.stock - 1);
  const { orders } = await get<{ orders: Order[] }>(page.request, "/api/orders");
  expect(orders[0].order_items.map((i) => i.unit_price)).toEqual([39999, 1999]);
  const boss = await admin(browser);
  await boss.goto("/admin");
  const n = (await phones(boss.request)).length;
  expect(Number(await boss.getByTestId("kpi").first().innerText())).toBeGreaterThanOrEqual(n);
  await expect(boss.getByRole("row").filter({ hasText: "Fabric Case for Pixel 8a" }).first()).toContainText("Test Shopper");
});

test("quantities stop at the stock in the database", async ({ page }) => {
  await signUp(page.request);
  const v = (await phone(page.request, "Galaxy S24 Ultra")).phone_variants.find((x) => x.storage_gb === 512)!;
  expect(v.stock).toBe(3);
  for (const status of [201, 201, 201, 409]) expect((await add(page.request, { variant_id: v.id })).status()).toBe(status);
  const [item] = (await get<Cart>(page.request, "/api/cart")).cart_items;
  const reply = await (await page.request.patch(`/api/cart/${item.id}`, { data: { quantity: 99 } })).json();
  expect(reply.cart_items[0].quantity).toBe(3);
  expect(reply.message).toContain("Only 3 in stock");
  for (const quantity of [0, -1, 1.5, "2"]) expect((await page.request.patch(`/api/cart/${item.id}`, { data: { quantity } })).status()).toBe(400);
  await page.goto("/cart");
  await expect(page.getByRole("button", { name: /^One more/ })).toBeDisabled();
  await page.getByRole("button", { name: /^One less/ }).click();
  await expect(page.getByLabel(/^Quantity of/)).toHaveText("2");
  await page.getByRole("button", { name: /^Remove/ }).click();
  await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
});

test("checkout refuses an empty cart, a false total and a bad address, and keeps the cart", async ({ request }) => {
  await signUp(request);
  const empty = await pay(request);
  expect([empty.status(), (await empty.json()).error]).toEqual([400, "Your cart is empty. Add something before you check out."]);
  const a = await accessory(request, "Noise Cancelling Earbuds");
  await add(request, { accessory_id: a.id });
  expect((await pay(request, { expected_total: 1 })).status()).toBe(409);
  expect((await pay(request, { pincode: "12" })).status()).toBe(400);
  expect((await pay(request, { payment_method: "declined_test" })).status()).toBe(402);
  expect((await get<Cart>(request, "/api/cart")).cart_items).toHaveLength(1);
  expect((await get<{ orders: Order[] }>(request, "/api/orders")).orders).toHaveLength(0);
  expect((await accessory(request, "Noise Cancelling Earbuds")).stock).toBe(a.stock);
});

test("the last item can't be sold twice, and a double click places one order", async ({ browser }) => {
  const boss = await admin(browser), a = await accessory(boss.request, "Silicone Case for Galaxy A55");
  const set = (stock: number) => boss.request.put(`/api/admin/accessories/${a.id}`, { data: { name: a.name, category: a.category, image_url: a.image_url, price: a.price, stock, phone_ids: a.phones.map((p) => p.id) } });
  expect((await set(1)).ok()).toBe(true);
  const shoppers = await Promise.all([0, 1, 2].map(async () => (await browser.newContext()).request));
  for (const s of shoppers) { await signUp(s); expect((await add(s, { accessory_id: a.id })).status()).toBe(201); }
  expect((await Promise.all(shoppers.map((s) => pay(s)))).map((r) => r.status()).sort()).toEqual([201, 409, 409]);
  expect((await accessory(boss.request, a.name)).stock).toBe(0);

  await set(10);
  const one = (await browser.newContext()).request;
  await signUp(one);
  await add(one, { accessory_id: a.id });
  const data = { ...ADDRESS, expected_total: a.price };
  expect((await Promise.all([1, 2].map(() => one.post("/api/checkout", { data })))).map((r) => r.status()).sort()).toEqual([201, 400]);
  expect((await accessory(boss.request, a.name)).stock).toBe(9);
});

test("a shopper can't read or change another shopper's cart or orders", async ({ browser }) => {
  const [one, two] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()));
  await signUp(one.request); await signUp(two.request);
  const a = await accessory(one.request, "USB-C Wired Earphones");
  await add(one.request, { accessory_id: a.id });
  const [item] = (await get<Cart>(one.request, "/api/cart")).cart_items;
  expect((await two.request.patch(`/api/cart/${item.id}`, { data: { quantity: 2 } })).status()).toBe(404);
  await two.request.delete(`/api/cart/${item.id}`);
  expect((await get<Cart>(one.request, "/api/cart")).cart_items).toHaveLength(1);
  const { order_id } = await (await pay(one.request)).json();
  expect((await one.request.get(`/api/orders/${order_id}`)).status()).toBe(200);
  expect((await two.request.get(`/api/orders/${order_id}`)).status()).toBe(404);
  expect((await two.goto(`/orders/${order_id}`))?.status()).toBe(404);
});

test("admin pages and routes are closed to visitors and shoppers", async ({ page }) => {
  const calls = () => Promise.all([page.request.get("/api/admin/orders"), page.request.put("/api/admin/exchange-offers", { data: { exchange_offers: [] } }), ...["phones", "accessories"].flatMap((t) => [page.request.post(`/api/admin/${t}`, { data: {} }), page.request.put(`/api/admin/${t}/1`, { data: {} })])]);
  for (const r of await calls()) expect(r.status()).toBe(401);
  for (const path of ["/admin", "/admin/phones/new", "/admin/exchange", "/cart", "/checkout", "/orders", "/orders/1"]) { await page.goto(path); await expect(page).toHaveURL(/\/login\?next=/); }
  await signUp(page.request);
  for (const r of await calls()) expect(r.status()).toBe(403);
  for (const path of ["/admin", "/admin/exchange", "/admin/phones", "/admin/phones/1", "/admin/accessories/new"]) { await page.goto(path); await expect(page.getByRole("heading", { name: "Admins only" })).toBeVisible(); }
});

test("the admin adds and edits a phone, and it appears on the store", async ({ browser }) => {
  const page = await admin(browser);
  await page.goto("/admin/phones/new");
  for (const [label, value] of Object.entries({ Brand: "Gully", Model: "One", "Screen type": "AMOLED", "Screen size in inches": "6.4", "Refresh rate in Hz": "120", "Battery in mAh": "5000", "All cameras": "50 MP", "Main camera in MP": "50", "Color name, variant 1": "Yellow", "Price, variant 1": "12345" }))
    await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByRole("button", { name: "Add a variant" }).click();
  await page.getByRole("button", { name: "Save phone" }).click();
  await expect(page.getByText("Two variants have the same color, RAM and storage.")).toBeVisible();
  await page.getByLabel("RAM, variant 2").fill("12");
  await page.getByLabel("Price, variant 2").fill("15000");
  await page.getByRole("button", { name: "Save phone" }).click();
  await page.getByRole("link", { name: "Gully One" }).click();
  await page.getByLabel("Price, variant 1").fill("11000");
  await page.getByRole("button", { name: "Save phone" }).click();
  await expect(page).toHaveURL(/\/admin\/phones$/);
  await page.goto("/phones?q=gully");
  await expect(page.getByText("From ₹11,000")).toBeVisible();
  await page.getByRole("link", { name: /Gully One/ }).click();
  await expect(page.getByRole("heading", { name: "Gully One", level: 1 })).toBeVisible();
  await page.getByText("12 GB", { exact: true }).click();
  await expect(page.getByTestId("price")).toHaveText("₹15,000");
});

test("a store page that is already open shows a phone the admin has just added", async ({ page, browser }) => {
  const boss = await admin(browser);
  await page.goto("/phones");
  await page.getByRole("link", { name: "Audio & Accessories" }).click();
  await expect(page).toHaveURL(/\/\?tab=accessories$/);
  const data = { brand: "Gully", model: "Fresh", image_url: "/images/accessories/wireless-earbuds.svg", screen: "LCD", screen_inches: 6, refresh_hz: 60, battery_mah: 4000, camera: "12 MP", camera_mp: 12, phone_variants: [{ ram_gb: 8, storage_gb: 128, color: "Red", color_hex: "#cc0000", price: 5000, stock: 5 }] };
  const { id } = await (await boss.request.post("/api/admin/phones", { data })).json();
  await page.getByRole("navigation", { name: "Shop", exact: true }).getByRole("link", { name: "Phones" }).click(); // no reload
  await expect(page.getByRole("link", { name: /Gully Fresh/ })).toBeVisible();
  await page.route("**/wireless-earbuds.svg", (route) => route.abort()); // a picture that can't be loaded
  await page.goto(`/phones/${id}`);
  await expect(page.getByAltText("Gully Fresh in Red")).toHaveAttribute("src", "/images/placeholder.svg");
  expect((await page.request.get("/api/phones")).headers()["cache-control"]).toBe("no-store");
});

test("an edited price or removed variant never changes an old order", async ({ browser }) => {
  const boss = await admin(browser), shopper = (await browser.newContext()).request;
  const v = { ram_gb: 8, storage_gb: 128, color: "Red", color_hex: "#cc0000", price: 5000, stock: 5 };
  const base = { brand: "Gully", model: "Snapshot", image_url: "", screen: "LCD", screen_inches: 6, refresh_hz: 60, battery_mah: 4000, camera: "12 MP", camera_mp: 12 };
  const { id } = await (await boss.request.post("/api/admin/phones", { data: { ...base, phone_variants: [v] } })).json();
  const { phone: p } = await get<{ phone: PhoneDetail }>(shopper, `/api/phones/${id}`);
  await signUp(shopper);
  await add(shopper, { variant_id: p.phone_variants[0].id });
  const { order_id } = await (await pay(shopper)).json();
  expect((await boss.request.put(`/api/admin/phones/${id}`, { data: { ...base, model: "Renamed", phone_variants: [{ ...v, color: "Blue", price: 9000 }] } })).ok()).toBe(true);
  const { order } = await get<{ order: Order }>(shopper, `/api/orders/${order_id}`);
  expect(order.order_items[0]).toMatchObject({ name: "Gully Snapshot", unit_price: 5000, variant_id: null });
  expect((await get<{ orders: AdminOrder[] }>(boss.request, "/api/admin/orders")).orders.some((o) => o.id === order_id)).toBe(true);
});

test("the admin adds an accessory for chosen phones only", async ({ browser }) => {
  const page = await admin(browser);
  await page.goto("/admin/accessories/new");
  await page.getByLabel("Name", { exact: true }).fill("Test Grip");
  await page.getByLabel("Price in ₹").fill("250");
  await page.getByRole("button", { name: "Save accessory" }).click();
  await expect(page.getByText("Choose at least one phone it fits.")).toBeVisible();
  await page.getByLabel("Xiaomi 14", { exact: true }).check();
  await page.getByRole("button", { name: "Save accessory" }).click();
  await expect(page.getByRole("link", { name: "Test Grip" })).toBeVisible();
  expect((await phone(page.request, "Xiaomi 14")).accessories.map((a) => a.name)).toContain("Test Grip");
  expect((await phone(page.request, "Pixel 9")).accessories.map((a) => a.name)).not.toContain("Test Grip");
});

test("buttons stay off until the page is ready, so an early click can't be lost or leak a password", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); // the page as it is before its scripts run
  for (const path of ["/login", "/signup", "/forgot-password"]) {
    await page.goto(path);
    await expect(page.locator("main form button")).toBeDisabled();
    await expect(page.locator("main form")).toHaveAttribute("method", "post");
  }
  await signUp(page.request);
  await page.goto("/phones/1");
  await expect(page.getByRole("button", { name: "Account menu" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeDisabled();
});

test("the front page ad shows a phone in stock with its real price, and leads to it", async ({ page }) => {
  await page.goto("/");
  const ad = page.getByTestId("phone-ad"), name = await ad.getByRole("heading").innerText();
  const p = (await phones(page.request)).find((x) => `${x.brand} ${x.model}` === name)!;
  await expect(ad).toContainText(`From ₹${p.min_price!.toLocaleString("en-IN")}`);
  await expect(ad).toContainText(`₹${Math.ceil(p.min_price! / 9).toLocaleString("en-IN")} a month for 9 months`);
  await ad.getByRole("link", { name: /^Shop now/ }).click();
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
});

test("every page shows the store sections for the visitor's role, and a way back to the front page", async ({ page, browser, request }) => {
  const sections = (p: typeof page) => p.getByRole("navigation", { name: "Store sections" });
  const open = async (p: typeof page, path: string, active: string | null) => {
    await p.goto(path);
    if (active) await expect(sections(p).locator("[aria-current=page]"), path).toHaveText(active);
    else await expect(sections(p).locator("[aria-current=page]"), path).toHaveCount(0);
    if (!/^\/(\?|$)/.test(path)) await expect(p.locator("main").getByRole("link", { name: /^(Back to )?Store Dashboard$/ }), path).toHaveAttribute("href", "/");
  };
  await open(page, "/", "Store Dashboard");
  await open(page, "/?tab=accessories", "Audio & Accessories");
  await open(page, "/accessories", "Audio & Accessories");
  await open(page, "/accessories/1", "Audio & Accessories");
  for (const path of ["/phones", "/login", "/signup", "/forgot-password", "/no-access"]) await open(page, path, null);
  await open(page, "/compare", "Compare 0/3");
  await open(page, "/advisor", "AI Advisor");
  await open(page, `/phones/${(await phone(request, "Pixel 9")).id}`, null);
  await expect(page.getByRole("link", { name: "Back to Store Dashboard" })).toBeVisible();
  await expect(sections(page).getByRole("link")).toHaveCount(4);

  await signUp(page.request);
  await add(page.request, { accessory_id: (await accessory(page.request, "Wireless Earbuds")).id });
  for (const path of ["/cart", "/checkout", "/wishlist"]) { await open(page, path, null); await expect(page.getByRole("link", { name: "Back to Store Dashboard" })).toBeVisible(); }
  await open(page, "/orders", "My Orders");
  await expect(sections(page).getByRole("link", { name: "Admin Dashboard" })).toHaveCount(0);

  const boss = await admin(browser);
  await open(boss, "/admin/phones", "Admin Dashboard");
  await boss.getByRole("link", { name: "Admin Overview" }).click();
  await expect(boss).toHaveURL(/\/admin$/);
  await boss.locator("main").getByRole("link", { name: "Store Dashboard" }).click();
  await expect(boss).toHaveURL(/:\d+\/$/);
});

test("the audio filters, badges and the Add button that says Added", async ({ page }) => {
  expect(["Mini Bluetooth 5.3 Speaker", "160 W 2.1 Soundbar with Subwoofer", "360 W 5.1 Home Theatre System", "Wireless Earbuds"].map((n) => [audioKind(n), ...audioSpecs(n)]))
    .toEqual([["Speakers", "BT 5.3"], ["Home Theatre", "2.1 Channel", "160W"], ["Home Theatre", "5.1 Surround", "360W"], ["Earbuds"]]);
  await signUp(page.request);
  await page.goto("/");
  await page.getByRole("navigation", { name: "Phones or accessories" }).getByRole("link", { name: "Audio & Accessories" }).click();
  const cards = page.getByTestId("accessory"), only = async (chip: string, count: number) => { await page.getByRole("link", { name: chip, exact: true }).click(); await expect(page.getByTestId("showing")).toHaveText(`Showing ${Math.min(12, count)} of ${count} products`); await expect(cards).toHaveCount(Math.min(12, count)); };
  await only("All Audio", 51);
  await only("Earbuds", 43);
  await only("Speakers", 4);
  await only("Home Theatre", 4);
  await expect(page).toHaveURL(/tab=accessories&category=Audio&audio=Home\+Theatre$/);
  const card = cards.filter({ hasText: "360 W 5.1 Home Theatre System" }), button = card.locator(".btn");
  await expect(card.getByText("5.1 Surround")).toBeVisible();
  await page.route("**/api/cart", async (route) => { await new Promise((done) => setTimeout(done, 400)); await route.continue(); });
  await button.click();
  await expect(button).toHaveText("Adding...");
  await expect(button).toHaveText("Added");
  await expect(page.getByTestId("toast")).toContainText("Added to cart");
  await expect(button).toHaveText("Add 360 W 5.1 Home Theatre System to Cart");
  await expect(page.getByTestId("cart-count")).toHaveText("1");
});

test("login never sends anyone to another site", async ({ page }) => {
  const { email } = await signUp(page.request);
  await page.request.post("/api/auth/logout");
  await page.goto("/login?next=//example.com");
  await logIn(page, email, PASSWORD);
  await openMenu(page);
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
  expect(new URL(page.url()).hostname).toBe("localhost");
});

test("pages fit a small phone and load without errors", async ({ page, browser }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ["/", "/phones", "/phones/1", "/accessories", "/?tab=accessories", "/compare?ids=1,2,3", "/advisor", "/login", "/forgot-password", "/accessories/1"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(360);
  }
  await signUp(page.request);
  await add(page.request, { variant_id: (await phone(page.request, "Galaxy S24")).phone_variants[0].id });
  const boss = await admin(browser);
  await boss.setViewportSize({ width: 360, height: 740 });
  for (const [who, paths] of [[page, ["/cart", "/checkout", "/orders", "/wishlist"]], [boss, ["/admin", "/admin/phones", "/admin/phones/1", "/admin/accessories", "/admin/accessories/1", "/admin/exchange"]]] as const)
    for (const path of paths) { await who.goto(path); expect(await who.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(360); }
  expect(errors).toEqual([]);
});
