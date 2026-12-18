// Earbuds, speakers and home theatre. The names are our own, never another company's. They connect over Bluetooth,
// so they work with every phone, unless the row says otherwise.
import { product } from "./product.mjs";

const COLORS = ["2f3136", "dcd6ea", "3f6ea8", "c94f3d", "5a8f7b", "e0b04a", "8b6fb8", "d88aa0"];
const FAST = { TWS: "10 min gives 2 hours", ANC: "10 min gives 3 hours", Gaming: "10 min gives 2 hours", Budget: "15 min gives 1 hour", Flagship: "5 min gives 1 hour" };

// Each row is one model: [number, price, driver in mm, noise cancelling in dB (0: none), hours with the case, Bluetooth, water rating]
const SERIES = [
  { type: "TWS", name: (n) => `Gully Flow T${n} True Wireless Earbuds`, drawing: "audio", rows: [
    [10, 999, 10, 0, 28, "5.2", "IPX4"], [12, 1199, 10, 0, 32, "5.3", "IPX4"], [15, 1399, 11, 0, 36, "5.3", "IPX4"], [18, 1799, 12, 0, 40, "5.3", "IPX5"],
    [20, 1999, 12, 0, 42, "5.3", "IPX5"], [22, 2299, 12, 0, 45, "5.3", "IPX5"], [25, 2499, 13, 0, 48, "5.3", "IPX5"], [28, 2799, 13, 0, 50, "5.4", "IPX5"]] },
  { type: "ANC", name: (n) => `Gully Hush N${n} ANC Earbuds`, drawing: "round", rows: [
    [20, 2599, 10, 25, 30, "5.3", "IPX4"], [25, 2899, 10, 28, 32, "5.3", "IPX4"], [30, 3299, 11, 32, 36, "5.3", "IPX4"], [35, 3799, 11, 35, 38, "5.3", "IPX4"],
    [40, 4299, 11, 40, 40, "5.3", "IPX5"], [45, 4799, 12, 42, 42, "5.3", "IPX5"], [50, 5299, 12, 45, 44, "5.4", "IPX5"], [55, 5999, 12, 48, 46, "5.4", "IPX5"]] },
  { type: "Gaming", name: (n) => `Gully Rush G${n} Gaming Earbuds`, drawing: "round", rows: [
    [10, 1299, 13, 0, 30, "5.2", "IPX4"], [15, 1599, 13, 0, 34, "5.3", "IPX4"], [20, 1699, 13, 0, 38, "5.3", "IPX4"], [25, 2099, 13, 0, 40, "5.3", "IPX4"],
    [30, 2399, 13, 0, 42, "5.3", "IPX5"], [35, 2999, 13, 25, 44, "5.3", "IPX5"], [40, 3399, 14, 30, 45, "5.3", "IPX5"], [45, 3999, 14, 32, 48, "5.4", "IPX5"]] },
  { type: "Budget", name: (n) => `Gully Lite B${n} Earbuds`, drawing: "audio", rows: [
    [1, 499, 10, 0, 18, "5.0", "IPX2"], [2, 549, 10, 0, 20, "5.1", "IPX2"], [3, 599, 10, 0, 20, "5.1", "IPX4"], [4, 649, 10, 0, 22, "5.2", "IPX4"],
    [5, 679, 10, 0, 24, "5.2", "IPX4"], [6, 749, 10, 0, 24, "5.3", "IPX4"], [7, 799, 10, 0, 26, "5.3", "IPX4"], [8, 899, 10, 0, 28, "5.3", "IPX4"]] },
  { type: "Flagship", name: (n) => `Gully Prime F${n} Flagship Earbuds`, drawing: "round", rows: [
    [1, 8999, 11, 45, 36, "5.3", "IPX4"], [2, 9999, 11, 46, 38, "5.3", "IPX4"], [3, 10999, 11, 48, 40, "5.3", "IPX5"], [4, 11999, 12, 48, 40, "5.4", "IPX5"],
    [5, 13499, 12, 50, 42, "5.4", "IPX5"], [6, 14999, 12, 50, 44, "5.4", "IPX5"], [7, 16999, 12, 52, 46, "5.4", "IPX7"], [8, 19999, 12, 55, 48, "5.4", "IPX7"]] },
];

const earbuds = (name, color, price, stock, fits, drawing, { type, driver, anc = 0, hours = 0, bluetooth, water, fast, box }) => product({
  name, category: "Audio", color, price, stock, fits, drawing, warranty: "1 year",
  highlights: [anc ? `${anc} dB ANC` : type === "Gaming" ? "Low latency" : `${driver} mm driver`, hours ? `${hours} h playback` : "No charging", water && `${water} water resistant`],
  specs: {
    Type: type, "Driver Size": `${driver} mm`, "Noise Cancelling": anc ? `ANC up to ${anc} dB, ENC for calls` : hours ? "ENC for calls, no ANC" : "None",
    "Total Playback": hours ? `${hours} hours with the case` : "Powered by the phone", ...(bluetooth ? { "Bluetooth Version": bluetooth } : { Connection: "Wired, USB-C" }),
    "Water Resistance": water ?? "Not rated", "Fast Charge": fast ?? "Not needed",
  },
  in_the_box: box ?? "Earbuds, charging case, ear tips in 3 sizes, USB-C cable, user guide",
});
const speaker = (name, color, price, stock, drawing, highlights, specs, in_the_box) =>
  product({ name, category: "Audio", color, price, stock, fits: "all", drawing, highlights, specs, in_the_box, warranty: "1 year" });

export const AUDIO = [
  earbuds("Wireless Earbuds", "2f3136", 1499, 70, "all", "audio", { type: "TWS", driver: 10, hours: 30, bluetooth: "5.3", water: "IPX4", fast: FAST.TWS }),
  earbuds("Noise Cancelling Earbuds", "dcd6ea", 4999, 24, "all", "audio", { type: "ANC", driver: 11, anc: 42, hours: 36, bluetooth: "5.3", water: "IPX4", fast: FAST.ANC }),
  earbuds("USB-C Wired Earphones", "b4232a", 699, 60, "android", "audio", { type: "Wired", driver: 10, box: "Earphones, ear tips in 3 sizes" }),

  speaker("Mini Bluetooth 5.3 Speaker", "e0582a", 1299, 45, "speaker", ["BT 5.3", "10 h playback"],
    { "Output Power": "8 W", Channels: "Mono", "Bluetooth Version": "5.3", Playback: "10 hours", "Water Resistance": "IPX5" }, "Speaker, USB-C cable, user guide"),
  speaker("40 W Deep Bass Portable Speaker", "2f6fa3", 6999, 26, "speaker", ["40W Bass", "16 h playback"],
    { "Output Power": "40 W", Channels: "2.0 stereo", "Bluetooth Version": "5.3", Playback: "16 hours", "Water Resistance": "IPX7" }, "Speaker, USB-C cable, carry strap, user guide"),
  speaker("30 W Retro Bluetooth 5.3 Speaker", "8a5a3c", 8999, 14, "retro", ["30W", "BT 5.3"],
    { "Output Power": "30 W", Channels: "2.0 stereo", "Bluetooth Version": "5.3", Playback: "18 hours", "Water Resistance": "Not rated" }, "Speaker, USB-C cable, user guide"),
  speaker("100 W Party Tower Speaker", "3a3d47", 14999, 9, "tower", ["100W", "12 h playback"],
    { "Output Power": "100 W", Channels: "2.1", "Bluetooth Version": "5.3", Playback: "12 hours", "Water Resistance": "IPX4" }, "Speaker, power cable, wireless microphone, user guide"),
  speaker("80 W Bluetooth 5.3 Soundbar", "565c6b", 5499, 20, "soundbar", ["80W", "BT 5.3"],
    { "Output Power": "80 W", Channels: "2.0 stereo", "Bluetooth Version": "5.3", Inputs: "HDMI ARC, optical, AUX", Power: "Wall socket" }, "Soundbar, remote, HDMI cable, wall brackets"),
  speaker("160 W 2.1 Soundbar with Subwoofer", "3f4450", 11999, 16, "subwoofer", ["2.1 Channel", "160W"],
    { "Output Power": "160 W", Channels: "2.1 with a wired subwoofer", "Bluetooth Version": "5.3", Inputs: "HDMI ARC, optical, AUX, USB", Power: "Wall socket" }, "Soundbar, subwoofer, remote, HDMI cable, wall brackets"),
  speaker("360 W 5.1 Home Theatre System", "4a3f3a", 22999, 8, "theatre", ["5.1 Surround", "360W"],
    { "Output Power": "360 W", Channels: "5.1 surround", "Bluetooth Version": "5.3", Inputs: "HDMI ARC, optical, AUX, USB", Power: "Wall socket" }, "Soundbar, subwoofer, 4 satellite speakers, remote, cables"),
  speaker("500 W 5.1 Wireless Surround Home Theatre", "34373f", 34999, 4, "theatre", ["5.1 Surround", "500W"],
    { "Output Power": "500 W", Channels: "5.1 surround, wireless rear speakers", "Bluetooth Version": "5.3", Inputs: "HDMI eARC, optical, USB", Power: "Wall socket" }, "Soundbar, wireless subwoofer, 2 front and 2 wireless rear speakers, remote, cables"),

  ...SERIES.flatMap(({ type, name, drawing, rows }, s) => rows.map(([number, price, driver, anc, hours, bluetooth, water], i) =>
    earbuds(name(number), COLORS[(s * 3 + i) % COLORS.length], price, 12 + ((s * 8 + i) * 7) % 40, "all", drawing, { type, driver, anc, hours, bluetooth, water, fast: FAST[type] }))),
];
