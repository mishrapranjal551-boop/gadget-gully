/** Field names match db/schema.sql exactly. API routes return these same shapes. */
export const ACCESSORY_CATEGORIES = ["Case", "Screen Guard", "Charger", "Audio"] as const;
export type AccessoryCategory = (typeof ACCESSORY_CATEGORIES)[number];

export type User = { id: number; name: string; email: string; role: "user" | "admin" };
/** What a product page shows besides the main columns. Empty when the admin has not filled it in. */
export type Details = { highlights: string[]; specs: { label: string; value: string }[]; in_the_box: string; warranty: string };
export type Phone = {
  id: number; brand: string; model: string; image_url: string; screen: string; screen_inches: number;
  refresh_hz: number; battery_mah: number; camera: string; camera_mp: number;
};
export type PhoneVariant = {
  id: number; phone_id: number; ram_gb: number; storage_gb: number; color: string; color_hex: string; price: number; stock: number;
};
export type Accessory = { id: number; name: string; category: AccessoryCategory; image_url: string; price: number; stock: number } & Details;

/** min_price is the lowest price among in-stock variants, or null when all are sold out. */
export type PhoneCard = Phone & { min_price: number | null };
export type PhoneWithVariants = Phone & Details & { phone_variants: PhoneVariant[] };
export type PhoneDetail = PhoneWithVariants & { accessories: Accessory[] };
export type AccessoryWithPhones = Accessory & { phones: Pick<Phone, "id" | "brand" | "model">[] };

export type CartItem = {
  id: number; variant_id: number | null; accessory_id: number | null; phone_id: number | null; quantity: number;
  name: string; detail: string; image_url: string; color_hex: string | null; price: number; stock: number;
};
export type Cart = { cart_items: CartItem[]; total: number };

export const EXCHANGE_CONDITIONS = ["Like new", "Good", "Damaged"] as const;
export type ExchangeCondition = (typeof EXCHANGE_CONDITIONS)[number];
export type ExchangeOffer = { old_model: string; condition: ExchangeCondition; discount: number };

export type Review = { id: number; user_id: number; rating: number; body: string; updated_at: Date | string; user_name: string };
/** summary is null until AI has written one. */
export type ReviewSummary = { summary: string | null; tags: string[]; reviews_key: string | null };
export type PhoneReviews = { reviews: Review[]; review_count: number; average_rating: number | null; reviews_key: string };
/** phoneId, variantId and relaxedMatch are the only camelCase names: the advisor's AI contract asks for them. */
export type Recommendation = Pick<Phone, "brand" | "model" | "image_url"> & Omit<PhoneVariant, "id" | "phone_id"> & { phoneId: number; variantId: number; reason: string; reason_by: "ai" | "specs" };
export type Advice = { recommendations: Recommendation[]; relaxedMatch: boolean; notice: string | null; ai: "answered" | "unsure" | "unavailable" };

export type OrderItem = {
  id: number; order_id: number; variant_id: number | null; accessory_id: number | null; phone_id: number | null;
  name: string; detail: string; image_url: string; unit_price: number; quantity: number;
};
export type Order = {
  id: number; user_id: number; full_name: string; mobile: string; address: string; city: string; pincode: string;
  payment_method: string; total: number;
  exchange_old_model: string | null; exchange_condition: ExchangeCondition | null; exchange_discount: number; created_at: Date | string; order_items: OrderItem[];
};
export type AdminOrder = Order & { user_name: string; user_email: string };

export type StoreAnswer = {
  type: "answer" | "unknown" | "off_topic" | "unavailable" | "store"; answer: string;
  products: { name: string; detail: string; facts: string; image_url: string; color_hex: string | null; price: number; phone_id: number | null; variant_id: number | null; accessory_id: number | null }[];
};
