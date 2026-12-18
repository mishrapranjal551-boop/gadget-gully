import "server-only";
import { query } from "./db";
import type { PhoneVariant } from "./types";

/** What a phone card shows besides the phone itself. Read only, so the catalog query and API stay as they are. */
export type CardExtras = { id: number; average_rating: number | null; review_count: number; colors: { color: string; color_hex: string }[]; highlights: string[];
  /** The cheapest variant in stock, the one "From" shows. "Add to Cart" on the card adds it. */
  default_variant: Pick<PhoneVariant, "id" | "ram_gb" | "storage_gb" | "color" | "stock"> | null };
export async function cardExtras(ids: number[]) {
  const rows = await query<CardExtras>(
    `select p.id, (select round(avg(rating), 1)::float8 from reviews where phone_id = p.id) as average_rating,
            (select count(*)::int from reviews where phone_id = p.id) as review_count,
            coalesce((select json_agg(json_build_object('color', c.color, 'color_hex', c.color_hex) order by c.first) from
              (select color, color_hex, min(id) as first from phone_variants where phone_id = p.id group by color, color_hex) c), '[]') as colors, p.highlights,
            (select json_build_object('id', v.id, 'ram_gb', v.ram_gb, 'storage_gb', v.storage_gb, 'color', v.color, 'stock', v.stock)
             from phone_variants v where v.phone_id = p.id and v.stock > 0 order by v.price, v.id limit 1) as default_variant
     from phones p where p.id = any ($1::int[])`, [ids]);
  return new Map(rows.map((r) => [r.id, r]));
}
/** The numbers at the top of the admin pages. Low stock counts anything with 5 or fewer left, sold out included. */
export async function adminNumbers() {
  const [row] = await query<{ phones: number; orders: number; low_stock: number; sold_out: number }>(
    `select (select count(*)::int from phones) as phones, (select count(*)::int from orders) as orders,
            (select count(*)::int from phone_variants where stock <= 5) + (select count(*)::int from accessories where stock <= 5) as low_stock,
            (select count(*)::int from phone_variants where stock = 0) + (select count(*)::int from accessories where stock = 0) as sold_out`);
  return row;
}
/** RAM sizes that at least one variant in stock has, so a quick filter never leads to an empty page. */
export const ramsInStock = async () => (await query<{ ram_gb: number }>("select distinct ram_gb from phone_variants where stock > 0 order by ram_gb")).map((r) => r.ram_gb);
