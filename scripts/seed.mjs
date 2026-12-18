// Creates or updates the tables, then adds any phone, accessory or admin account that is missing.
// Safe to run again: rows that already exist are never changed, so admin edits and sold stock are kept.
// With --reset it first rebuilds the database, but only a local one whose name ends in _test.
import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import pg from "pg";
import { ACCESSORIES, accessoryImage, EXCHANGE_OFFERS, nameOf, phoneImage, PHONES } from "./starting-data.mjs";

const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!DATABASE_URL) throw new Error("Set DATABASE_URL first.");
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (10 characters or more) first.");

if (process.argv.includes("--reset")) {
  const url = new URL(DATABASE_URL);
  const name = url.pathname.slice(1);
  if (url.hostname !== "localhost" || !/^[a-z_]+_test$/.test(name)) throw new Error("Refusing: not a local test database.");
  url.pathname = "/postgres";
  const root = new pg.Client({ connectionString: url.href });
  await root.connect();
  await root.query(`drop database if exists ${name} with (force)`);
  await root.query(`create database ${name}`);
  await root.end();
}

const db = new pg.Client({ connectionString: DATABASE_URL });
await db.connect();
try {
  await db.query("begin");
  await db.query("select pg_advisory_xact_lock(7201)"); // two seeds at once take turns
  await db.query(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));

  const email = ADMIN_EMAIL.trim().toLowerCase();
  const { rows: [account] } = await db.query("select role from users where lower(email) = $1", [email]);
  if (!account) await db.query("insert into users (name, email, password_hash, role) values ('Store admin', $1, $2, 'admin')", [email, await bcrypt.hash(ADMIN_PASSWORD, 12)]);
  else if (account.role !== "admin") console.warn("ADMIN_EMAIL already belongs to a shopper, so no admin account was added.");

  // Fills in the details of rows made before the store had them. Details the admin wrote are left alone.
  const addDetails = (table, id, p) => db.query(
    `update ${table} set highlights = $2, specs = $3, in_the_box = $4, warranty = $5
     where id = $1 and highlights = '{}' and specs = '[]' and in_the_box = '' and warranty = ''`, [id, p.highlights, JSON.stringify(p.specs), p.in_the_box, p.warranty]);

  const newPhones = new Set(), phoneIds = {};
  for (const p of PHONES) {
    const { rows: [added] } = await db.query(
      `insert into phones (brand, model, image_url, screen, screen_inches, refresh_hz, battery_mah, camera, camera_mp)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict (brand, model) do nothing returning id`,
      [p.brand, p.model, phoneImage(p, p.variants[0][0]), p.screen, p.inches, p.hz, p.battery, p.camera, parseInt(p.camera)]);
    const id = phoneIds[nameOf(p)] = added?.id ?? (await db.query("select id from phones where brand = $1 and model = $2", [p.brand, p.model])).rows[0].id;
    await addDetails("phones", id, p);
    if (!added) continue;
    newPhones.add(nameOf(p));
    await db.query(
      `insert into phone_variants (phone_id, ram_gb, storage_gb, color, color_hex, price, stock) select $1, ram_gb, storage_gb, color, color_hex, price, stock
       from json_to_recordset($2) as v (ram_gb int, storage_gb int, color text, color_hex text, price int, stock int)`,
      [id, JSON.stringify(p.variants.map(([color, ram_gb, storage_gb, price, stock]) => ({ color, color_hex: p.colors[color], ram_gb, storage_gb, price, stock })))]);
  }

  let newAccessories = 0;
  for (const a of ACCESSORIES) {
    const { name, category, price, stock, fits } = a;
    const { rows: [added] } = await db.query(
      "insert into accessories (name, category, image_url, price, stock) values ($1,$2,$3,$4,$5) on conflict (name) do nothing returning id",
      [name, category, accessoryImage(name), price, stock]);
    const id = added?.id ?? (await db.query("select id from accessories where name = $1", [name])).rows[0].id;
    if (added) newAccessories++;
    await addDetails("accessories", id, a);
    // Link only new rows, so a link the admin removed does not come back.
    const links = fits.filter((phone) => added || newPhones.has(phone)).map((phone) => phoneIds[phone]);
    if (links.length) await db.query("insert into accessory_compatibility (accessory_id, phone_id) select $1, unnest($2::int[]) on conflict do nothing", [id, links]);
  }
  // The admin owns this table, so it is filled only while it is empty.
  const { rowCount: hasOffers } = await db.query("select 1 from exchange_offers limit 1");
  if (!hasOffers) for (const [old_model, ...discounts] of EXCHANGE_OFFERS) for (const [i, condition] of ["Like new", "Good", "Damaged"].entries())
    await db.query("insert into exchange_offers (old_model, condition, discount) values ($1,$2,$3)", [old_model, condition, discounts[i]]);
  await db.query("commit");
  console.log(`Added ${newPhones.size} phones and ${newAccessories} accessories. Already there: ${PHONES.length - newPhones.size} phones and ${ACCESSORIES.length - newAccessories} accessories.`);
} catch (error) {
  await db.query("rollback");
  throw error;
} finally {
  await db.end();
}
