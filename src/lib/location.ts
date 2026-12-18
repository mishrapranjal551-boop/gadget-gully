import "server-only";
import { z } from "zod";
import { ApiError } from "./api";

export const Position = z.object({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) });

/** Looks up the city and pincode of a position with OpenStreetMap. The position is not saved. */
export async function findAddress({ latitude, longitude }: z.infer<typeof Position>) {
  const url = new URL(process.env.GEOCODER_URL || "https://nominatim.openstreetmap.org/reverse");
  url.search = new URLSearchParams({ format: "jsonv2", addressdetails: "1", zoom: "18", "accept-language": "en", lat: latitude.toFixed(4), lon: longitude.toFixed(4) }).toString();
  const reply = await fetch(url, { headers: { "User-Agent": "student-shop-demo/1.0" }, signal: AbortSignal.timeout(8000), cache: "no-store" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`status ${r.status}`))))
    .catch((error) => { console.error("Location lookup failed:", error.message); throw new ApiError(503, "We couldn't look up your location. Type your city and pincode."); });
  const a: Record<string, string | undefined> = reply.address ?? {};
  const city = a.city ?? a.town ?? a.municipality ?? a.village ?? a.state_district ?? a.county ?? null;
  const digits = (a.postcode ?? "").replace(/\s/g, "");
  const pincode = a.country_code === "in" && /^[1-9]\d{5}$/.test(digits) ? digits : null;
  if (a.country_code !== "in" || (!city && !pincode)) throw new ApiError(404, "We couldn't find an Indian address for your location. Type your city and pincode.");
  return { city: city?.slice(0, 80) ?? null, pincode };
}
