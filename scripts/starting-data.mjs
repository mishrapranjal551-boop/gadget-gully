// Everything the store starts with. Phones, accessories and audio each have their own file in scripts/data.
export { ACCESSORIES } from "./data/accessories.mjs";
export { nameOf, PHONES } from "./data/phones.mjs";

// [old phone, discount when like new, when good, when damaged]
export const EXCHANGE_OFFERS = [
  ["Apple iPhone 12", 14000, 11000, 4500],
  ["Apple iPhone 13", 20000, 16500, 7000],
  ["Samsung Galaxy S21", 11000, 8500, 3000],
  ["Samsung Galaxy A52", 6000, 4500, 1500],
  ["OnePlus 9", 10000, 7500, 2500],
  ["OnePlus Nord 2", 6500, 5000, 1500],
  ["Xiaomi Redmi Note 10", 3500, 2500, 800],
  ["Google Pixel 6a", 9000, 7000, 2500],
];

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const phoneImage = (p, color) => `/images/phones/${slug(`${p.brand} ${p.model}`)}-${p.colors[color].slice(1)}.svg`;
export const accessoryImage = (name) => `/images/accessories/${slug(name)}.svg`;
