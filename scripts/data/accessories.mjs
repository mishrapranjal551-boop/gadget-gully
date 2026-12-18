// Cases, screen guards and chargers. fits is "all", "android", "apple" or a list of phones, by model or by brand and model.
import { AUDIO } from "./audio.mjs";
import { nameOf, PHONES } from "./phones.mjs";
import { product } from "./product.mjs";

// The first word of a case's name says what it is made of.
const MATERIALS = {
  Clear: ["Clear TPU", "Slim, see-through"], Transparent: ["Clear TPU", "Slim, see-through"], Rugged: ["TPU and polycarbonate, two layers", "Rugged"],
  Shockproof: ["TPU with air corners", "Shockproof"], Silicone: ["Liquid silicone, microfibre lining", "Slim"], Magnetic: ["Polycarbonate with a magnet ring", "Magnetic"],
  Leather: ["Leather back, polycarbonate frame", "Slim"], Sandstone: ["Textured polycarbonate", "Slim"], Matte: ["Matte TPU", "Slim"], Slim: ["Matte polycarbonate, 1.2 mm", "Slim"],
  Flip: ["PU leather with a card slot", "Folding cover"], Fabric: ["Woven fabric, polycarbonate frame", "Slim"], Soft: ["Soft-touch silicone", "Slim"],
};
const phoneCase = (name, color, price, stock, fits) => {
  const [material, fit] = MATERIALS[name.split(" ")[0]];
  return product({
    name, category: "Case", color, price, stock, fits, drawing: "case", highlights: [fit, "Raised edges"],
    specs: { Material: material, Fit: fit, Protection: "Raised edges around the screen and cameras", "Wireless Charging": /^(Flip|Rugged)/.test(name) ? "Take the case off first" : "Works through the case" },
    in_the_box: "1 case", warranty: "6 months",
  });
};
const glass = (name, color, price, stock, fits) => {
  const hidden = name.includes("Privacy");
  return product({
    name, category: "Screen Guard", color, price, stock, fits, drawing: "screen-guard", highlights: ["9H hardness", hidden ? "Privacy filter" : "Clear"],
    specs: { Material: "9H tempered glass, 0.33 mm", Finish: hidden ? "Privacy: dark from the sides" : "Clear, resists fingerprints", Fit: name.includes("Curved") ? "Curved edges" : "Full screen, works with most cases", Touch: "Full touch, works with in-screen fingerprint readers" },
    in_the_box: "1 glass, alignment frame, wet and dry wipes, dust sticker", warranty: "Replaced within 7 days if it arrives broken",
  });
};
const ANY = "Any USB-C phone. Each phone charges at its own top speed";
const charger = (name, color, price, stock, fits, watts, port, cable, compatibility = ANY) => product({
  name, category: "Charger", color, price, stock, fits, drawing: "charger", highlights: [`${watts} W`, port],
  specs: { Wattage: `${watts} W`, "Port Type": port, "Cable Included": cable, "Safety Protection": "Over-voltage, over-current, overheating and short circuit", Compatibility: compatibility },
  in_the_box: cable === "No" ? "Charger, user guide" : "Charger, cable, user guide", warranty: "1 year",
});

const OWN = [
  phoneCase("Clear Case for Galaxy S24", "a9c6de", 499, 40, ["Galaxy S24"]),
  phoneCase("Rugged Case for Galaxy S24 Ultra", "3e4650", 1499, 25, ["Galaxy S24 Ultra"]),
  phoneCase("Silicone Case for Galaxy A55", "31507c", 999, 30, ["Galaxy A55"]),
  phoneCase("Shockproof Case for Galaxy M35", "4d6a8f", 449, 36, ["Galaxy M35"]),
  phoneCase("Magnetic Case for iPhone 15", "d8616b", 1799, 35, ["iPhone 15"]),
  phoneCase("Magnetic Case for iPhone 16", "5d73c9", 1899, 35, ["iPhone 16"]),
  phoneCase("Leather Case for iPhone 16 Pro", "8a5a3c", 2999, 14, ["iPhone 16 Pro"]),
  phoneCase("Sandstone Case for OnePlus 12 and 12R", "4a4a48", 1299, 28, ["OnePlus 12", "OnePlus 12R"]),
  phoneCase("Matte Case for OnePlus Nord CE4", "6f9480", 599, 32, ["Nord CE4"]),
  phoneCase("Slim Case for Xiaomi 14", "5f7f6c", 899, 20, ["Xiaomi 14"]),
  phoneCase("Flip Cover for Redmi Phones", "7b4b2d", 599, 50, ["Redmi Note 13 Pro", "Redmi 13C"]),
  phoneCase("Fabric Case for Pixel 8a", "86a7c4", 1999, 15, ["Pixel 8a"]),
  phoneCase("Soft Touch Case for Pixel 9", "cf7f8d", 2199, 12, ["Pixel 9"]),
  phoneCase("Transparent Case for Nothing Phone (2a)", "d9d9d6", 799, 26, ["Phone (2a)"]),
  glass("Tempered Glass for iPhone 15 and 16", "8fb8c9", 399, 80, ["iPhone 15", "iPhone 16"]),
  glass("Tempered Glass for iPhone 16 Pro", "8fb8c9", 499, 60, ["iPhone 16 Pro"]),
  glass("Tempered Glass for Galaxy S24", "8fb8c9", 449, 55, ["Galaxy S24"]),
  glass("Tempered Glass for Galaxy A55 and M35", "8fb8c9", 349, 80, ["Galaxy A55", "Galaxy M35"]),
  glass("Privacy Glass for Galaxy S24 Ultra", "4b5563", 1199, 18, ["Galaxy S24 Ultra"]),
  glass("Curved Glass for OnePlus 12 and 12R", "8fb8c9", 699, 34, ["OnePlus 12", "OnePlus 12R"]),
  charger("45 W USB-C Charger", "e4e6ea", 2499, 40, "android", 45, "USB-C PD", "Yes, 1 m USB-C"),
  charger("20 W USB-C Adapter", "ecebe6", 1900, 45, "apple", 20, "USB-C PD", "No", "iPhone 15 and later"),
  charger("Magnetic Wireless Charger", "d3d9e0", 2999, 22, "apple", 15, "Wireless pad", "Yes, 1 m USB-C, fixed", "iPhones that charge wirelessly"),
  charger("25 W USB-C PD Charger", "dfe3ea", 1299, 48, "all", 25, "USB-C PD", "No"),
  charger("30 W GaN USB-C Charger", "3c3f48", 1799, 36, "all", 30, "USB-C PD, GaN", "No"),
  charger("33 W USB-C Fast Charger", "f0ece2", 999, 52, "android", 33, "USB-C PD", "Yes, 1 m USB-C"),
  charger("65 W GaN Charger with 2 USB-C Ports", "2f333d", 2999, 30, "all", 65, "2 USB-C PD, GaN", "Yes, 1.5 m USB-C"),
  charger("67 W USB-C Fast Charger", "e7e9ee", 2199, 28, "android", 67, "USB-C PD", "Yes, 1 m USB-C"),
  charger("80 W USB-C Fast Charger", "d9dde4", 2699, 18, "android", 80, "USB-C PD", "Yes, 1 m USB-C"),
  charger("100 W GaN Charger with 3 Ports", "34373f", 4499, 12, "all", 100, "2 USB-C PD, 1 USB-A, GaN", "Yes, 1.5 m USB-C"),
];

/** The full names of the phones an accessory fits. An unknown or unclear phone stops the seed. */
const namesOf = (fits) => {
  if (!Array.isArray(fits)) return PHONES.filter((p) => fits === "all" || (p.brand === "Apple") === (fits === "apple")).map(nameOf);
  return fits.map((wanted) => {
    const found = PHONES.filter((p) => nameOf(p) === wanted || p.model === wanted);
    if (found.length !== 1) throw new Error(`"${wanted}" matches ${found.length} phones.`);
    return nameOf(found[0]);
  });
};

// Every phone gets a case and a screen guard. Phones from 50,000 rupees also get a privacy glass.
const covered = (category) => new Set(OWN.filter((a) => a.category === category).flatMap((a) => namesOf(a.fits)));
const cased = covered("Case"), guarded = covered("Screen Guard"), hidden = namesOf(["Galaxy S24 Ultra"]);
const STYLES = [["Clear", 449], ["Rugged", 999], ["Silicone", 799], ["Matte", 599], ["Shockproof", 699]], TINTS = ["6f8fb0", "4c525c", "b5626b", "6a8f7a", "8a79ad", "b98a55"];
const MADE = PHONES.flatMap((p, i) => {
  const name = nameOf(p), price = p.variants[0][3], extra = price >= 50_000 ? 300 : 0, [style, cost] = STYLES[i % STYLES.length];
  return [
    ...(cased.has(name) ? [] : [phoneCase(`${style} Case for ${name}`, TINTS[i % TINTS.length], cost + extra, 12 + (i * 7) % 30, [name])]),
    ...(guarded.has(name) ? [] : [glass(`9H Tempered Glass for ${name}`, "8fb8c9", 349 + extra, 20 + (i * 5) % 40, [name])]),
    ...(price >= 50_000 && !hidden.includes(name) ? [glass(`9H Privacy Glass for ${name}`, "4b5563", 899 + extra, 8 + (i * 3) % 20, [name])] : []),
  ];
});
export const ACCESSORIES = [...OWN, ...AUDIO, ...MADE].map((a) => ({ ...a, fits: namesOf(a.fits) }));
