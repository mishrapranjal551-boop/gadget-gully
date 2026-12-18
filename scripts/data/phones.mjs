// Every phone the store starts with. Screen, battery, camera, chip and charging follow the makers' published figures
// as far as we know them, so check them before real use. Prices and stock are sample values.
const full = (brand, model, drawing, [screen, inches, hz], [battery, watts], [camera, front], [processor, os], colors, variants) =>
  ({ brand, model, drawing, screen, inches, hz, battery, watts, camera, front, processor, os, colors, variants });

/**
 * Phones of one brand, each sold in two sizes: [[ram_gb, storage_gb, price], [ram_gb, storage_gb, price]].
 * Four variants are made: the first well stocked, the second low, the last sold out, all with different prices.
 */
const brandOf = (brand, shift) => {
  let count = shift;
  return (model, drawing, screen, battery, camera, chip, colors, [small, large]) => {
    const i = count++, [a, b, c = b] = Object.keys(colors);
    const variant = (color, [ram, storage, price], stock, extra) => [color, ram, storage, price + (extra ? (price >= 50_000 ? 1000 : 500) : 0), stock];
    return full(brand, model, drawing, screen, battery, camera, chip, colors,
      [variant(a, small, 8 + (i * 7) % 13), variant(b, small, 1 + (i % 5), true), variant(a, large, 6 + (i * 5) % 11), variant(c, large, 0, true)]);
  };
};
const FHD = "Full HD+ AMOLED", QHD = "Quad HD+ AMOLED", K15 = "1.5K AMOLED", OLED = "Super Retina OLED", LCD = "Full HD+ LCD", HD = "HD+ LCD";
const samsung = brandOf("Samsung", 1), apple = brandOf("Apple", 4), oneplus = brandOf("OnePlus", 7), xiaomi = brandOf("Xiaomi", 2), google = brandOf("Google", 5);
const nothing = brandOf("Nothing", 3), realme = brandOf("Realme", 6), motorola = brandOf("Motorola", 8), vivo = brandOf("Vivo", 0), iqoo = brandOf("iQOO", 9);

// These list each variant themselves: [color, ram_gb, storage_gb, price, stock].
const FIRST = [
  full("Samsung", "Galaxy S24", "triple", [FHD, 6.2, 120], [4000, 25], ["50 + 12 + 10 MP", 12], ["Exynos 2400", "Android 14"],
    { "Onyx Black": "#33353a", "Cobalt Violet": "#6f6890", "Marble Grey": "#b9babd" },
    [["Onyx Black", 8, 128, 54999, 12], ["Marble Grey", 8, 128, 55999, 4], ["Onyx Black", 8, 256, 59999, 9], ["Cobalt Violet", 8, 256, 60999, 0]]),
  full("Samsung", "Galaxy S24 Ultra", "triple", [QHD, 6.8, 120], [5000, 45], ["200 + 50 + 12 + 10 MP", 12], ["Snapdragon 8 Gen 3", "Android 14"],
    { "Titanium Grey": "#8b8782", "Titanium Black": "#3b3b3d" },
    [["Titanium Grey", 12, 256, 99999, 8], ["Titanium Black", 12, 256, 100999, 0], ["Titanium Black", 12, 512, 109999, 3]]),
  full("Samsung", "Galaxy A55", "triple", [FHD, 6.6, 120], [5000, 25], ["50 + 12 + 5 MP", 32], ["Exynos 1480", "Android 14"],
    { Iceblue: "#b7cfe0", Navy: "#2e3a55" },
    [["Iceblue", 8, 128, 32999, 14], ["Navy", 8, 256, 35999, 9], ["Iceblue", 8, 256, 36499, 0], ["Navy", 12, 256, 38999, 5]]),
  full("Samsung", "Galaxy M35", "triple", [FHD, 6.6, 120], [6000, 25], ["50 + 8 + 2 MP", 13], ["Exynos 1380", "Android 14"],
    { "Moonlight Blue": "#8fa9c9", "Dark Blue": "#33496b" },
    [["Moonlight Blue", 6, 128, 16999, 0], ["Dark Blue", 6, 128, 17499, 14], ["Moonlight Blue", 8, 128, 18499, 11], ["Dark Blue", 8, 256, 21499, 4]]),
  full("Apple", "iPhone 15", "square", [OLED, 6.1, 60], [3349, 20], ["48 + 12 MP", 12], ["Apple A16 Bionic", "iOS 17"],
    { Black: "#3a3c40", Blue: "#bcd0d9", Pink: "#e9c1c4" },
    [["Black", 6, 128, 59900, 10], ["Pink", 6, 128, 60900, 0], ["Blue", 6, 256, 69900, 4], ["Black", 6, 256, 70900, 7]]),
  full("Apple", "iPhone 16", "duo", [OLED, 6.1, 60], [3561, 20], ["48 + 12 MP", 12], ["Apple A18", "iOS 18"],
    { Ultramarine: "#8f9fdc", Teal: "#9cc6c1", Black: "#37393c" },
    [["Ultramarine", 8, 128, 69900, 9], ["Teal", 8, 128, 70900, 6], ["Black", 8, 256, 79900, 0], ["Ultramarine", 8, 256, 80900, 3]]),
  full("Apple", "iPhone 16 Pro", "square", [OLED, 6.3, 120], [3582, 20], ["48 + 48 + 12 MP", 12], ["Apple A18 Pro", "iOS 18"],
    { "Desert Titanium": "#c4ab97", "Natural Titanium": "#b5afa6" },
    [["Desert Titanium", 8, 128, 112900, 6], ["Natural Titanium", 8, 256, 122900, 2], ["Desert Titanium", 8, 256, 123900, 0]]),
  full("OnePlus", "12", "ring", [QHD, 6.8, 120], [5400, 100], ["50 + 48 + 64 MP", 32], ["Snapdragon 8 Gen 3", "Android 14"],
    { "Silky Black": "#2f3133", "Flowy Emerald": "#4f7a6c" },
    [["Silky Black", 12, 256, 59999, 8], ["Flowy Emerald", 12, 256, 60999, 0], ["Flowy Emerald", 16, 512, 64999, 5]]),
  full("OnePlus", "12R", "ring", [K15, 6.8, 120], [5500, 100], ["50 + 8 + 2 MP", 16], ["Snapdragon 8 Gen 2", "Android 14"],
    { "Iron Grey": "#55585c", "Cool Blue": "#8fb4d6" },
    [["Iron Grey", 8, 256, 38999, 11], ["Cool Blue", 8, 256, 39999, 0], ["Iron Grey", 16, 256, 42999, 4]]),
  full("OnePlus", "Nord CE4", "duo", [FHD, 6.7, 120], [5500, 100], ["50 + 8 MP", 16], ["Snapdragon 7 Gen 3", "Android 14"],
    { "Dark Chrome": "#4b4d4e", "Celadon Marble": "#b4cdbb" },
    [["Dark Chrome", 8, 128, 22999, 15], ["Celadon Marble", 8, 128, 23499, 3], ["Dark Chrome", 8, 256, 24999, 10], ["Celadon Marble", 8, 256, 25499, 0]]),
  full("Xiaomi", "14", "square", [K15, 6.4, 120], [4610, 90], ["50 + 50 + 50 MP", 32], ["Snapdragon 8 Gen 3", "Android 14"],
    { "Jade Green": "#9db8a5", "Matte Black": "#303133" },
    [["Jade Green", 12, 256, 49999, 7], ["Matte Black", 12, 256, 50999, 2], ["Matte Black", 12, 512, 54999, 8], ["Jade Green", 12, 512, 55999, 0]]),
  full("Xiaomi", "Redmi Note 13 Pro", "square", [K15, 6.7, 120], [5100, 67], ["200 + 8 + 2 MP", 16], ["Snapdragon 7s Gen 2", "Android 13"],
    { "Coral Purple": "#b9a5cf", "Midnight Black": "#303236" },
    [["Midnight Black", 8, 128, 20999, 13], ["Coral Purple", 8, 256, 22999, 5], ["Midnight Black", 8, 256, 23499, 9], ["Coral Purple", 12, 256, 24999, 0]]),
  full("Xiaomi", "Redmi 13C", "duo", [HD, 6.7, 90], [5000, 18], ["50 + 2 MP", 8], ["MediaTek Helio G85", "Android 13"],
    { "Starshine Green": "#9ec9ad", "Stardust Black": "#2f3133" },
    [["Starshine Green", 4, 128, 7999, 0], ["Stardust Black", 6, 128, 8999, 18], ["Starshine Green", 6, 128, 9299, 3], ["Stardust Black", 8, 256, 10999, 9]]),
  full("Google", "Pixel 8a", "bar", ["Full HD+ OLED", 6.1, 120], [4492, 18], ["64 + 13 MP", 13], ["Google Tensor G3", "Android 14"],
    { Bay: "#9cc3e6", Obsidian: "#36383b" },
    [["Bay", 8, 128, 39999, 8], ["Obsidian", 8, 128, 40999, 0], ["Obsidian", 8, 256, 46999, 5]]),
  full("Google", "Pixel 9", "bar", ["Full HD+ OLED", 6.3, 120], [4700, 27], ["50 + 48 MP", 10.5], ["Google Tensor G4", "Android 14"],
    { Peony: "#e79aa6", Porcelain: "#ddd8cc" },
    [["Porcelain", 12, 128, 59999, 4], ["Peony", 12, 256, 64999, 6], ["Porcelain", 12, 256, 65999, 0]]),
  full("Nothing", "Phone (2a)", "duo", [FHD, 6.7, 120], [5000, 45], ["50 + 50 MP", 32], ["MediaTek Dimensity 7200 Pro", "Android 14"],
    { Milk: "#e3e0da", Black: "#2e2f31" },
    [["Milk", 8, 128, 21999, 9], ["Black", 8, 256, 23999, 8], ["Milk", 8, 256, 24499, 0], ["Black", 12, 256, 25999, 4]]),
];

const MORE = [
  samsung("Galaxy S25", "triple", [FHD, 6.2, 120], [4000, 25], ["50 + 12 + 10 MP", 12], ["Snapdragon 8 Elite", "Android 15"], { "Icy Blue": "#b5cfe2", Navy: "#2f3b57", "Silver Shadow": "#b9bcc1" }, [[12, 256, 74999], [12, 512, 86999]]),
  samsung("Galaxy S25 Ultra", "triple", [QHD, 6.9, 120], [5000, 45], ["200 + 50 + 50 + 10 MP", 12], ["Snapdragon 8 Elite", "Android 15"], { "Titanium Silverblue": "#8fa3b8", "Titanium Black": "#38393c", "Titanium Whitesilver": "#c9cac8" }, [[12, 256, 117999], [12, 512, 129999]]),
  samsung("Galaxy S24 FE", "triple", [FHD, 6.7, 120], [4700, 25], ["50 + 12 + 8 MP", 10], ["Exynos 2400e", "Android 14"], { Mint: "#a9cdbb", Graphite: "#45474b", Blue: "#5d86b8" }, [[8, 128, 39999], [8, 256, 44999]]),
  samsung("Galaxy A35", "triple", [FHD, 6.6, 120], [5000, 25], ["50 + 8 + 5 MP", 13], ["Exynos 1380", "Android 14"], { "Awesome Lilac": "#c3b1da", "Awesome Navy": "#323d5c" }, [[8, 128, 25999], [8, 256, 28999]]),
  samsung("Galaxy A16", "triple", [FHD, 6.7, 90], [5000, 25], ["50 + 5 + 2 MP", 13], ["MediaTek Dimensity 6300", "Android 14"], { Gold: "#d8c08d", "Light Green": "#b4d1bd", "Blue Black": "#2d3341" }, [[8, 128, 15999], [8, 256, 17999]]),

  apple("iPhone 15 Plus", "duo", [OLED, 6.7, 60], [4383, 20], ["48 + 12 MP", 12], ["Apple A16 Bionic", "iOS 17"], { Green: "#cad4c1", Yellow: "#e8dfae", Black: "#393b3f" }, [[6, 128, 67900], [6, 256, 77900]]),
  apple("iPhone 15 Pro", "square", [OLED, 6.1, 120], [3274, 20], ["48 + 12 + 12 MP", 12], ["Apple A17 Pro", "iOS 17"], { "Blue Titanium": "#45505f", "White Titanium": "#dcd9d2" }, [[8, 128, 94900], [8, 256, 104900]]),
  apple("iPhone 16 Plus", "duo", [OLED, 6.7, 60], [4674, 20], ["48 + 12 MP", 12], ["Apple A18", "iOS 18"], { Pink: "#ecaed0", Teal: "#9ac4c0", White: "#e8e8e6" }, [[8, 128, 79900], [8, 256, 89900]]),
  apple("iPhone 16 Pro Max", "square", [OLED, 6.9, 120], [4685, 20], ["48 + 48 + 12 MP", 12], ["Apple A18 Pro", "iOS 18"], { "Desert Titanium": "#c3a992", "Black Titanium": "#3d3c3b", "Natural Titanium": "#b4aea5" }, [[8, 256, 135900], [8, 512, 155900]]),
  apple("iPhone 16e", "duo", [OLED, 6.1, 60], [4005, 20], ["48 MP", 12], ["Apple A18", "iOS 18"], { White: "#ebebe9", Black: "#343538" }, [[8, 128, 52900], [8, 256, 62900]]),

  oneplus("13", "ring", [QHD, 6.8, 120], [6000, 100], ["50 + 50 + 50 MP", 32], ["Snapdragon 8 Elite", "Android 15"], { "Midnight Ocean": "#2f4668", "Arctic Dawn": "#d9dde0", "Black Eclipse": "#2c2d30" }, [[12, 256, 69999], [16, 512, 76999]]),
  oneplus("13R", "ring", [K15, 6.8, 120], [6000, 80], ["50 + 50 + 8 MP", 16], ["Snapdragon 8 Gen 3", "Android 15"], { "Astral Trail": "#c7cbd3", "Nebula Noir": "#2d2f33" }, [[12, 256, 42999], [16, 512, 49999]]),
  oneplus("13s", "duo", [K15, 6.3, 120], [5850, 80], ["50 + 50 MP", 32], ["Snapdragon 8 Elite", "Android 15"], { "Pink Satin": "#e5b7bd", "Black Velvet": "#2e2e31", "Green Silk": "#8fae97" }, [[12, 256, 54999], [12, 512, 59999]]),
  oneplus("Nord 4", "duo", [K15, 6.7, 120], [5500, 100], ["50 + 8 MP", 16], ["Snapdragon 7+ Gen 3", "Android 14"], { "Oasis Green": "#95b8a3", "Mercurial Silver": "#bfc2c6", "Obsidian Midnight": "#2f3135" }, [[8, 128, 28999], [8, 256, 31999]]),

  xiaomi("15", "square", [K15, 6.4, 120], [5240, 90], ["50 + 50 + 50 MP", 32], ["Snapdragon 8 Elite", "Android 15"], { Green: "#9fb7a0", White: "#e2e2df", Black: "#303134" }, [[12, 256, 64999], [12, 512, 69999]]),
  xiaomi("Redmi Note 14 Pro", "square", [K15, 6.7, 120], [5500, 45], ["50 + 8 + 2 MP", 20], ["MediaTek Dimensity 7300 Ultra", "Android 14"], { "Ivy Green": "#6f8f7b", "Phantom Purple": "#a694c4", "Titan Black": "#34353a" }, [[8, 128, 23999], [8, 256, 25999]]),
  xiaomi("Redmi Note 14", "square", [FHD, 6.7, 120], [5110, 45], ["50 + 8 + 2 MP", 20], ["MediaTek Dimensity 7025 Ultra", "Android 14"], { "Mystique White": "#dfe0e4", "Titan Black": "#34353a" }, [[6, 128, 17999], [8, 256, 20999]]),
  xiaomi("Redmi 14C", "ring", [HD, 6.9, 120], [5160, 18], ["50 MP", 8], ["Snapdragon 4 Gen 2", "Android 14"], { "Starlight Blue": "#8fb1da", "Stargaze Black": "#2f3034", "Stardust Purple": "#b3a3cf" }, [[4, 128, 10999], [6, 128, 11999]]),

  google("Pixel 9a", "bar", ["Full HD+ OLED", 6.3, 120], [5100, 23], ["48 + 13 MP", 13], ["Google Tensor G4", "Android 15"], { Iris: "#a9a7d8", Porcelain: "#dedacf", Obsidian: "#36373a" }, [[8, 128, 44999], [8, 256, 49999]]),
  google("Pixel 9 Pro", "bar", ["1.5K OLED", 6.3, 120], [4700, 27], ["50 + 48 + 48 MP", 42], ["Google Tensor G4", "Android 14"], { Hazel: "#8a9186", "Rose Quartz": "#dcb9b7" }, [[16, 256, 99999], [16, 512, 109999]]),
  google("Pixel 8", "bar", ["Full HD+ OLED", 6.2, 120], [4575, 27], ["50 + 12 MP", 10.5], ["Google Tensor G3", "Android 14"], { Rose: "#e3b8ae", Hazel: "#8d938a", Mint: "#bcd8c6" }, [[8, 128, 47999], [8, 256, 53999]]),

  nothing("Phone (3a)", "duo", [FHD, 6.8, 120], [5000, 50], ["50 + 50 + 8 MP", 32], ["Snapdragon 7s Gen 3", "Android 15"], { Blue: "#8fb0cf", White: "#e4e3df", Black: "#2e2f31" }, [[8, 128, 24999], [8, 256, 26999]]),
  nothing("Phone (3a) Pro", "ring", [FHD, 6.8, 120], [5000, 50], ["50 + 50 + 8 MP", 50], ["Snapdragon 7s Gen 3", "Android 15"], { Grey: "#a3a5a8", Black: "#2d2e30" }, [[8, 128, 29999], [8, 256, 31999]]),
  nothing("Phone (2)", "duo", [FHD, 6.7, 120], [4700, 45], ["50 + 50 MP", 32], ["Snapdragon 8+ Gen 1", "Android 13"], { White: "#e6e5e1", "Dark Grey": "#4a4c4f" }, [[8, 128, 34999], [12, 256, 39999]]),
  nothing("CMF Phone 1", "duo", [FHD, 6.7, 120], [5000, 33], ["50 + 2 MP", 16], ["MediaTek Dimensity 7300", "Android 14"], { Orange: "#ee7a3b", "Light Green": "#a9cdb4", Black: "#303134" }, [[6, 128, 14999], [8, 128, 16999]]),

  realme("GT 7 Pro", "square", [K15, 6.8, 120], [5800, 120], ["50 + 50 + 8 MP", 16], ["Snapdragon 8 Elite", "Android 15"], { "Mars Orange": "#d9703f", "Galaxy Grey": "#6b6e74" }, [[12, 256, 54999], [16, 512, 59999]]),
  realme("GT 6T", "duo", [K15, 6.8, 120], [5500, 120], ["50 + 8 MP", 32], ["Snapdragon 7+ Gen 3", "Android 14"], { "Fluid Silver": "#bcc0c5", "Razor Green": "#7f9d86", "Miracle Purple": "#a795c9" }, [[8, 128, 28999], [8, 256, 30999]]),
  realme("14 Pro+", "ring", [K15, 6.8, 120], [6000, 80], ["50 + 50 + 8 MP", 32], ["Snapdragon 7s Gen 3", "Android 15"], { "Pearl White": "#e2ddd3", "Suede Grey": "#77787c" }, [[8, 128, 29999], [8, 256, 31999]]),
  realme("13 Pro", "ring", [FHD, 6.7, 120], [5200, 45], ["50 + 8 + 2 MP", 32], ["Snapdragon 7s Gen 2", "Android 14"], { "Monet Purple": "#b7a4d2", "Emerald Green": "#4f806b", "Monet Gold": "#d9c293" }, [[8, 128, 23999], [8, 256, 26999]]),
  realme("Narzo 70 Turbo", "duo", [FHD, 6.7, 120], [5000, 45], ["50 + 2 MP", 16], ["MediaTek Dimensity 7300 Energy", "Android 14"], { "Turbo Yellow": "#e8c93f", "Turbo Green": "#6f9f7c", "Turbo Purple": "#9a86c2" }, [[6, 128, 15999], [8, 128, 17999]]),
  realme("C65 5G", "duo", [HD, 6.7, 120], [5000, 15], ["50 MP", 8], ["MediaTek Dimensity 6300", "Android 14"], { "Feather Green": "#a7cbb0", "Glowing Black": "#303236" }, [[4, 128, 10499], [6, 128, 11499]]),

  motorola("Edge 50 Pro", "square", ["1.5K pOLED", 6.7, 144], [4500, 125], ["50 + 13 + 10 MP", 50], ["Snapdragon 7 Gen 3", "Android 14"], { "Luxe Lavender": "#b4a6d0", "Moonlight Pearl": "#dcd8cf", "Black Beauty": "#323336" }, [[8, 256, 31999], [12, 256, 35999]]),
  motorola("Edge 50 Ultra", "square", ["1.5K pOLED", 6.7, 144], [4500, 125], ["50 + 50 + 64 MP", 50], ["Snapdragon 8s Gen 3", "Android 14"], { "Peach Fuzz": "#f0b795", "Forest Grey": "#5e655f", "Nordic Wood": "#a7815d" }, [[12, 256, 45999], [12, 512, 49999]]),
  motorola("Edge 50 Fusion", "duo", ["Full HD+ pOLED", 6.7, 144], [5000, 68], ["50 + 13 MP", 32], ["Snapdragon 7s Gen 2", "Android 14"], { "Hot Pink": "#e2588d", "Marshmallow Blue": "#a5c3dd", "Forest Blue": "#36506b" }, [[8, 128, 22999], [12, 256, 24999]]),
  motorola("Moto G85", "duo", ["Full HD+ pOLED", 6.7, 120], [5000, 33], ["50 + 8 MP", 32], ["Snapdragon 6s Gen 3", "Android 14"], { "Cobalt Blue": "#4468a8", "Olive Green": "#7b8060", "Urban Grey": "#6c6e72" }, [[8, 128, 17999], [12, 256, 19999]]),
  motorola("Moto G64", "duo", [LCD, 6.5, 120], [6000, 33], ["50 + 8 MP", 16], ["MediaTek Dimensity 7025", "Android 14"], { "Mint Green": "#a8d3bf", "Pearl Blue": "#8eb0d3", "Ice Lilac": "#c6b8dc" }, [[8, 128, 14999], [12, 256, 16999]]),

  vivo("X200", "ring", [K15, 6.7, 120], [5800, 90], ["50 + 50 + 50 MP", 32], ["MediaTek Dimensity 9400", "Android 15"], { "Natural Green": "#7f9c86", "Cosmos Black": "#2e2f33" }, [[12, 256, 65999], [16, 512, 71999]]),
  vivo("X100", "ring", [K15, 6.8, 120], [5000, 120], ["50 + 50 + 64 MP", 32], ["MediaTek Dimensity 9300", "Android 14"], { "Stargaze Blue": "#4b6b97", "Asteroid Black": "#303135" }, [[12, 256, 56999], [16, 512, 63999]]),
  vivo("V40", "duo", [K15, 6.8, 120], [5500, 80], ["50 + 50 MP", 50], ["Snapdragon 7 Gen 3", "Android 14"], { "Ganges Blue": "#7ea6c9", "Lotus Purple": "#b9a1cb", "Titanium Grey": "#83858a" }, [[8, 128, 34999], [8, 256, 36999]]),
  vivo("T3 Pro", "duo", [FHD, 6.8, 120], [5500, 80], ["50 + 8 MP", 16], ["Snapdragon 7 Gen 3", "Android 14"], { "Sandstone Orange": "#d98952", "Emerald Green": "#4d8069" }, [[8, 128, 24999], [8, 256, 26999]]),
  vivo("T3", "duo", [FHD, 6.7, 120], [5000, 44], ["50 + 2 MP", 16], ["MediaTek Dimensity 7200", "Android 14"], { "Crystal Flake": "#a8c8d8", "Cosmic Blue": "#39507a" }, [[8, 128, 18999], [8, 256, 20999]]),
  vivo("Y28", "duo", [HD, 6.6, 90], [5000, 15], ["50 + 2 MP", 8], ["MediaTek Dimensity 6020", "Android 13"], { "Crystal Purple": "#b29bd0", "Glitter Aqua": "#8cc6c4" }, [[6, 128, 14499], [8, 128, 15999]]),

  iqoo("13", "square", [QHD, 6.8, 144], [6000, 120], ["50 + 50 + 50 MP", 32], ["Snapdragon 8 Elite", "Android 15"], { Legend: "#e3e4e6", "Nardo Grey": "#7d8084" }, [[12, 256, 54999], [16, 512, 59999]]),
  iqoo("12", "square", [K15, 6.8, 144], [5000, 120], ["50 + 50 + 64 MP", 16], ["Snapdragon 8 Gen 3", "Android 14"], { "Legend White": "#e1e2e4", "Alpha Black": "#2c2d30", "Desert Red": "#b5413a" }, [[12, 256, 47999], [16, 512, 52999]]),
  iqoo("Neo 9 Pro", "duo", [K15, 6.8, 144], [5160, 120], ["50 + 8 MP", 16], ["Snapdragon 8 Gen 2", "Android 14"], { "Fiery Red": "#c8453c", "Conqueror Black": "#2d2e31" }, [[8, 256, 34999], [12, 256, 36999]]),
  iqoo("Z9", "duo", [FHD, 6.7, 120], [5000, 44], ["50 + 2 MP", 16], ["MediaTek Dimensity 7200", "Android 14"], { "Brushed Green": "#7fa08a", "Graphene Blue": "#4a678f" }, [[8, 128, 17999], [8, 256, 19999]]),
  iqoo("Z9x", "duo", [LCD, 6.7, 120], [6000, 44], ["50 + 2 MP", 8], ["Snapdragon 6 Gen 1", "Android 14"], { "Tornado Green": "#85ad97", "Storm Grey": "#73767b" }, [[6, 128, 12999], [8, 128, 14499]]),
];

export const nameOf = (p) => `${p.brand} ${p.model}`;

/** Screen, rear camera, battery, RAM and storage have their own columns, so they are not repeated in specs. */
const details = (p) => ({
  highlights: [p.processor, `${p.hz} Hz ${p.screen}`, `${p.battery} mAh, ${p.watts} W charging`, `${p.front} MP front camera`],
  specs: [["Processor", p.processor], ["Front Camera", `${p.front} MP`], ["Charging", `${p.watts} W, USB-C`], ["Operating System", p.os]].map(([label, value]) => ({ label, value })),
  in_the_box: p.brand === "Apple" ? "Phone, USB-C charge cable, documentation" : "Phone, USB-C cable, SIM ejector tool, quick start guide",
  warranty: "1 year on the phone, 6 months on the items in the box",
});

/** Takes one phone of each brand in turn, so the first page shows a mix. */
const mixed = (phones) => {
  const brands = [...new Set(phones.map((p) => p.brand))].map((brand) => phones.filter((p) => p.brand === brand));
  return Array.from({ length: Math.max(...brands.map((b) => b.length)) }, (_, i) => brands.flatMap((b) => b[i] ?? [])).flat();
};
export const PHONES = mixed([...FIRST, ...MORE]).map((p) => ({ ...p, ...details(p) }));
