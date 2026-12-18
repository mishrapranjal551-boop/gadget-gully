// Draws every product picture into public/images, so the store needs no outside image links.
// Run `npm run images` after adding a phone, color or accessory in scripts/data.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { ACCESSORIES, accessoryImage, phoneImage, PHONES } from "./starting-data.mjs";

const shade = (hex, by) => {
  const n = parseInt(hex, 16);
  const mix = (c) => Math.round(by > 0 ? c + (255 - c) * by : c * (1 + by));
  return `rgb(${mix(n >> 16)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
};
const lens = (x, y, r = 17) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#14151b"/><circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="#2b3142"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.28}" r="${r * 0.2}" fill="#b5c8ea"/>`;

const CAMERAS = {
  triple: () => lens(98, 72) + lens(98, 116) + lens(98, 160),
  duo: (_, l) => `<rect x="74" y="46" width="46" height="98" rx="23" fill="${l}"/>` + lens(97, 70) + lens(97, 120),
  square: (_, l) => `<rect x="72" y="46" width="96" height="96" rx="24" fill="${l}"/>` + lens(97, 71) + lens(143, 71) + lens(97, 117),
  ring: (d) => `<circle cx="140" cy="104" r="55" fill="${d}"/><circle cx="140" cy="104" r="48" fill="#20222b"/>` + lens(121, 85, 15) + lens(159, 85, 15) + lens(121, 123, 15),
  bar: (d) => `<rect x="62" y="74" width="156" height="42" fill="${d}"/>` + lens(98, 95, 14) + lens(134, 95, 14),
};
function drawPhone(camera, hex) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="385" viewBox="40 10 200 385"><defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="${shade(hex, 0.18)}"/><stop offset=".55" stop-color="#${hex}"/><stop offset="1" stop-color="${shade(hex, -0.14)}"/></linearGradient></defs>
<rect x="218" y="122" width="6" height="46" rx="2" fill="${shade(hex, -0.35)}"/><rect x="60" y="22" width="160" height="360" rx="30" fill="${shade(hex, -0.3)}"/><rect x="62.500" y="24.500" width="155" height="355" rx="28" fill="url(#b)"/>${CAMERAS[camera](shade(hex, -0.22), shade(hex, 0.28))}</svg>`;
}

const cone = (x, y, r, c, d) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#17181d" stroke="${d}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * 0.68}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="#17181d"/>`;
const bar = (y, c, d) => `<rect x="46" y="${y}" width="188" height="34" rx="12" fill="${c}" stroke="${d}" stroke-width="3"/><path d="M62 ${y + 17}h156" stroke="#17181d" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 15"/><circle cx="140" cy="${y + 28}" r="2.500" fill="#ff5500"/>`;
const box = (x, y, w, h, c, d) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c}" stroke="${d}" stroke-width="3"/>`;
const SHAPES = {
  round: (c, d, l) => `<rect x="58" y="118" width="164" height="124" rx="58" fill="${c}" stroke="${d}" stroke-width="3"/><path d="M60 164h160" stroke="${d}" stroke-width="4"/><circle cx="140" cy="200" r="5" fill="${l}"/>${[98, 182].map((x) => `<circle cx="${x}" cy="70" r="32" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="${x}" cy="70" r="15" fill="${d}"/><circle cx="${x}" cy="70" r="5" fill="#ff5500"/>`).join("")}`,
  speaker: (c, d, l) => `<path d="M92 92c0-44 96-44 96 0" fill="none" stroke="${d}" stroke-width="9" stroke-linecap="round"/><rect x="50" y="90" width="180" height="104" rx="50" fill="${c}" stroke="${d}" stroke-width="3"/>${cone(98, 142, 33, d, l)}${cone(182, 142, 33, d, l)}<path d="M132 108h16" stroke="${l}" stroke-width="6" stroke-linecap="round"/>`,
  retro: (c, d, l) => `<path d="M84 78c0-30 112-30 112 0" fill="none" stroke="#c9a46a" stroke-width="8"/><rect x="50" y="76" width="180" height="136" rx="16" fill="${c}" stroke="${d}" stroke-width="3"/><rect x="62" y="108" width="156" height="92" rx="8" fill="#2a2521"/>${cone(104, 154, 34, "#5c5147", "#c9a46a")}${cone(176, 154, 34, "#5c5147", "#c9a46a")}<g fill="#e6c88f"><circle cx="78" cy="92" r="7"/><circle cx="100" cy="92" r="7"/><circle cx="122" cy="92" r="7"/></g><path d="M170 92h34" stroke="${l}" stroke-width="5" stroke-linecap="round"/>`,
  tower: (c, d, l) => `${box(88, 22, 104, 236, c, d)}${cone(140, 66, 25, d, "#ff5500")}${cone(140, 138, 38, d, "#ff5500")}${cone(140, 212, 32, d, l)}`,
  soundbar: (c, d, l) => `${bar(122, c, d)}<path d="M96 100c24-18 64-18 88 0M112 108c16-10 40-10 56 0" fill="none" stroke="${l}" stroke-width="5" stroke-linecap="round"/>`,
  subwoofer: (c, d, l) => `${box(90, 46, 100, 112, c, d)}${cone(140, 102, 36, d, l)}${bar(184, c, d)}`,
  theatre: (c, d, l) => `${box(46, 40, 36, 152, c, d)}${box(198, 40, 36, 152, c, d)}${[66, 108, 152].map((y) => cone(64, y, 12, d, l) + cone(216, y, 12, d, l)).join("")}${box(96, 34, 34, 44, c, d)}${box(150, 34, 34, 44, c, d)}${cone(113, 56, 11, d, l)}${cone(167, 56, 11, d, l)}${box(98, 94, 84, 98, c, d)}${cone(140, 143, 32, d, "#ff5500")}${bar(206, c, d)}`,
  case: (c, d, l) => `<rect x="76" y="30" width="128" height="220" rx="24" fill="${d}"/><rect x="84" y="38" width="112" height="204" rx="18" fill="${c}"/><rect x="96" y="50" width="50" height="62" rx="15" fill="#fff" stroke="${d}" stroke-width="4"/><path d="M104 226h72" stroke="${l}" stroke-width="4" stroke-linecap="round"/>`,
  "screen-guard": (c, d) => `<g stroke="${d}" stroke-width="3" fill="${c}"><rect x="94" y="28" width="116" height="206" rx="16" opacity=".5"/><rect x="72" y="44" width="116" height="206" rx="16" opacity=".6"/></g><path d="M92 120l48-54M92 152l70-80" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  charger: (c, d) => `<path d="M114 40v38M166 40v38" stroke="#7c7f90" stroke-width="12" stroke-linecap="round"/><rect x="72" y="74" width="136" height="150" rx="28" fill="${c}" stroke="${d}" stroke-width="4"/><rect x="118" y="186" width="44" height="15" rx="7.500" fill="#33303f"/>`,
  audio: (c, d, l) => `<rect x="62" y="128" width="156" height="112" rx="44" fill="${c}" stroke="${d}" stroke-width="3"/><path d="M63 168h154" stroke="${d}" stroke-width="4"/><g fill="${d}"><rect x="92" y="66" width="16" height="54" rx="8"/><rect x="172" y="66" width="16" height="54" rx="8"/></g><circle cx="106" cy="60" r="23" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="174" cy="60" r="23" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="106" cy="60" r="9" fill="${l}"/><circle cx="174" cy="60" r="9" fill="${l}"/>`,
};
const drawAccessory = (shape, hex) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260" viewBox="40 10 200 260">${SHAPES[shape](`#${hex}`, shade(hex, -0.28), shade(hex, 0.5))}</svg>`;

const root = new URL("../public", import.meta.url);
const save = (path, svg) => writeFileSync(new URL(`.${path}`, `${root}/`), svg + "\n");
for (const folder of ["phones", "accessories"]) {
  rmSync(new URL(`./images/${folder}`, `${root}/`), { recursive: true, force: true });
  mkdirSync(new URL(`./images/${folder}`, `${root}/`), { recursive: true });
}
const shape = (category) => category.toLowerCase().replace(" ", "-");
const phoneImages = PHONES.flatMap((p) => Object.entries(p.colors).map(([color, hex]) => {
  save(phoneImage(p, color), drawPhone(p.drawing, hex.slice(1)));
  return phoneImage(p, color);
}));
for (const a of ACCESSORIES) save(accessoryImage(a.name), drawAccessory(a.drawing, a.color));

// Used when the admin gives no picture, or when a picture can't be loaded.
save("/images/placeholder.svg", drawPhone("triple", "a79bc0"));
for (const category of new Set(ACCESSORIES.map((a) => a.category))) save(`/images/placeholder-${shape(category)}.svg`, drawAccessory(shape(category), "a79bc0"));

// The store reads this list to know which phone colors have their own picture.
writeFileSync(new URL("../src/lib/phone-images.json", import.meta.url), JSON.stringify(phoneImages, null, 2) + "\n");
console.log(`Drew ${phoneImages.length} phone pictures, ${ACCESSORIES.length} accessory pictures and the placeholders.`);
