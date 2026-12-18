import { expect, type APIRequestContext, type Browser, type Page } from "@playwright/test";
import type { AccessoryWithPhones, Cart, PhoneCard, PhoneDetail } from "../src/lib/types";

export const PASSWORD = process.env.TEST_SHOPPER_PASSWORD!;
let counter = 0;
export const openMenu = (page: Page) => page.getByRole("button", { name: "Account menu" }).click();
export const ADDRESS = { full_name: "Test Shopper", mobile: "9876543210", address: "12 Market Lane", city: "Pune", pincode: "411001", payment_method: "cod" };
export const get = async <T>(api: APIRequestContext, path: string) => (await (await api.get(path)).json()) as T;
export const phones = async (api: APIRequestContext, search = "") => (await get<{ phones: PhoneCard[] }>(api, `/api/phones${search}`)).phones;
/** Finds a phone by its model, or by brand and model where two brands share one, like "OnePlus 12" and "iQOO 12". */
export async function phone(api: APIRequestContext, model: string) {
  const id = (await phones(api)).find((p) => model === `${p.brand} ${p.model}` || model === p.model)!.id;
  return (await get<{ phone: PhoneDetail }>(api, `/api/phones/${id}`)).phone;
}
export async function accessory(api: APIRequestContext, name: string) {
  return (await get<{ accessories: AccessoryWithPhones[] }>(api, "/api/accessories")).accessories.find((a) => a.name === name)!;
}
/** Logs in through the page: the email first, then the password. */
export async function logIn(page: Page, email: string, password: string) {
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}
export async function signUp(api: APIRequestContext) {
  const email = `t${Date.now()}-${process.pid}-${counter++}@example.test`;
  const reply = await api.post("/api/auth/signup", { data: { name: "Test Shopper", email, password: PASSWORD, role: "admin" } });
  expect(reply.status()).toBe(201);
  return { email, text: await reply.text() };
}
export const admin = async (browser: Browser) => {
  const page = await (await browser.newContext()).newPage();
  expect((await page.request.post("/api/auth/login", { data: { email: process.env.TEST_ADMIN_EMAIL, password: process.env.TEST_ADMIN_PASSWORD } })).ok()).toBe(true);
  return page;
};
export const add = (api: APIRequestContext, data: object) => api.post("/api/cart", { data });
export const pay = async (api: APIRequestContext, more: object = {}) =>
  api.post("/api/checkout", { data: { ...ADDRESS, expected_total: (await get<Cart>(api, "/api/cart")).total, ...more } });

/** A new phone that only one test uses. */
export async function newPhone(browser: Browser, model: string, more: object = {}) {
  const boss = await admin(browser);
  const data = { brand: "Gully", model, image_url: "", screen: "LCD", screen_inches: 6, refresh_hz: 60, battery_mah: 4000, camera: "12 MP", camera_mp: 12, phone_variants: [{ ram_gb: 8, storage_gb: 128, color: "Red", color_hex: "#cc0000", price: 9000, stock: 50, ...more }] };
  const { id } = await (await boss.request.post("/api/admin/phones", { data })).json();
  return { boss, phone: (await get<{ phone: PhoneDetail }>(boss.request, `/api/phones/${id}`)).phone };
}
