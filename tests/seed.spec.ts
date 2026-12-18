import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { expect, test } from "@playwright/test";
import pg from "pg";
import { audioKind } from "../src/lib/audio";

// Uses its own database, so the store tests can't change what is checked here.
const url = new URL(process.env.TEST_DATABASE_URL!);
url.pathname = url.pathname.replace(/_test$/, "_seed_test");
const env = { ...process.env, DATABASE_URL: url.href, ADMIN_EMAIL: process.env.TEST_ADMIN_EMAIL, ADMIN_PASSWORD: process.env.TEST_ADMIN_PASSWORD };
const seed = (...args: string[]) => promisify(execFile)("node", ["scripts/seed.mjs", ...args], { env });
let db: pg.Client;

test.describe.configure({ mode: "serial" });
test.beforeAll(async () => {
  await seed("--reset");
  db = new pg.Client({ connectionString: url.href });
  await db.connect();
});
test.afterAll(() => db?.end());

test("the starting data follows the seed rules", async ({ request }) => {
  const { rows: phones } = await db.query(`select p.*,
    (select json_agg(v) from phone_variants v where v.phone_id = p.id) as variants,
    (select json_agg(a) from accessories a join accessory_compatibility c on c.accessory_id = a.id where c.phone_id = p.id) as accessories from phones p`);
  expect(phones.length).toBeGreaterThanOrEqual(50);
  expect(new Set(phones.map((p) => p.brand)).size).toBeGreaterThanOrEqual(8);
  for (const p of phones) {
    const name = `${p.brand} ${p.model}`, stocks: number[] = p.variants.map((v: { stock: number }) => v.stock);
    expect(stocks.length >= 2 && stocks.length <= 4, name).toBe(true);
    expect(new Set(p.variants.map((v: { price: number }) => v.price)).size, name).toBe(stocks.length);
    expect(stocks.includes(0) && stocks.some((s) => s > 0 && s <= 5), name).toBe(true);
    expect(new Set(p.accessories.map((a: { category: string }) => a.category)).size, name).toBe(4);
    expect(p.specs.map((s: { label: string }) => s.label), name).toEqual(expect.arrayContaining(["Processor", "Front Camera", "Charging", "Operating System"]));
  }
  const { rows: accessories } = await db.query("select * from accessories");
  const count = (category: string, kind?: string) => accessories.filter((a) => a.category === category && (!kind || audioKind(a.name) === kind)).length;
  expect(count("Audio", "Earbuds")).toBeGreaterThanOrEqual(40);
  for (const [category, kind] of [["Audio", "Speakers"], ["Audio", "Home Theatre"], ["Charger"], ["Screen Guard"], ["Case"]]) expect(count(category, kind), kind ?? category).toBeGreaterThanOrEqual(4);
  // What a shopper must be able to read about every product.
  for (const p of [...phones, ...accessories]) {
    const name = p.name ?? p.model;
    expect(p.highlights.length, name).toBeGreaterThanOrEqual(2);
    expect(p.specs.length, name).toBeGreaterThanOrEqual(3);
    for (const s of p.specs) expect(s.label && s.value, name).toBeTruthy();
    expect(p.in_the_box && p.warranty, name).toBeTruthy();
  }
  const labels = { Charger: ["Wattage", "Port Type", "Cable Included", "Safety Protection"], Earbuds: ["Driver Size", "Total Playback", "Bluetooth Version", "Water Resistance"] };
  for (const a of accessories) {
    const wanted = a.category === "Charger" ? labels.Charger : a.category === "Audio" && audioKind(a.name) === "Earbuds" && !/wired/i.test(a.name) ? labels.Earbuds : [];
    expect(a.specs.map((s: { label: string }) => s.label), a.name).toEqual(expect.arrayContaining(wanted));
  }
  for (const { image_url } of [...phones, ...accessories]) {
    expect(image_url).toMatch(/^\/images\//);
    const reply = await request.get(image_url);
    expect([reply.status(), reply.headers()["content-type"]], image_url).toEqual([200, "image/svg+xml"]);
  }
});

test("running the seed again adds only what is missing and keeps every change", async () => {
  const all = async () => {
    const rows = [];
    for (const t of ["users", "phones", "phone_variants", "accessories", "accessory_compatibility"]) rows.push((await db.query(`select * from ${t} order by 1, 2`)).rows);
    return rows;
  };
  await db.query("update phone_variants set price = 1, stock = 99 where id = 1");
  await db.query("update accessories set price = 2 where id = 1");
  await db.query("delete from accessory_compatibility where accessory_id = 1");
  const before = await all();
  await Promise.all([seed(), seed()]);
  expect(await all()).toEqual(before);

  // A shop seeded before speakers and home theatre were sold gets them, linked to every phone, and nothing else changes.
  const speakers = "(name ~ 'Speaker|Soundbar|Home Theatre')", others = async () => (await db.query(`select * from accessories where not ${speakers} order by id`)).rows;
  const old = await others();
  expect((await db.query(`delete from accessories where ${speakers}`)).rowCount).toBe(8);
  await seed();
  await seed();
  expect(await others()).toEqual(old);
  const { rows: added } = await db.query(`select category, (select count(*)::int from accessory_compatibility where accessory_id = a.id) as fits from accessories a where ${speakers}`);
  expect(added).toEqual(Array(8).fill({ category: "Audio", fits: (await db.query("select 1 from phones")).rowCount }));

  await db.query("delete from phones where model = 'Pixel 9'");
  await seed();
  const { rows } = await db.query("select (select count(*)::int from phone_variants where phone_id = p.id) as variants, (select count(*)::int from accessory_compatibility where phone_id = p.id) as fits from phones p where model = 'Pixel 9'");
  expect(rows).toEqual([{ variants: 3, fits: 62 }]);

  // A store from before products had details gets them, but text the admin wrote stays.
  await db.query("update phones set highlights = '{}', specs = '[]', in_the_box = '', warranty = '' where id <= 2");
  await db.query("update phones set warranty = 'Two years' where id = 2");
  await seed();
  const { rows: [one, two] } = await db.query("select warranty, cardinality(highlights) as highlights from phones where id <= 2 order by id");
  expect(one.highlights).toBeGreaterThanOrEqual(2);
  expect(two).toEqual({ warranty: "Two years", highlights: 0 });
});
