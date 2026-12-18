import phoneImages from "./phone-images.json";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const money = (amount: number) => rupees.format(amount);
const dates = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
export const day = (value: Date | string) => dates.format(new Date(value));

const HEX = /-([0-9a-f]{6})\.svg$/i;
/** Our own phone pictures end in their color, so each variant can show its own. Other pictures stay as they are. */
export function imageInColor(image_url: string, color_hex: string | null) {
  const wanted = color_hex ? image_url.replace(HEX, `-${color_hex.slice(1).toLowerCase()}.svg`) : image_url;
  return phoneImages.includes(wanted) ? wanted : image_url;
}
/** The color in a picture's name, or null. */
export const colorOf = (image_url: string) => { const hex = HEX.exec(image_url)?.[1]; return hex ? `#${hex}` : null; };
export const tintOf = (image_url: string) => ({ "--tint": colorOf(image_url) ?? "#a1a1aa" }) as React.CSSProperties;
