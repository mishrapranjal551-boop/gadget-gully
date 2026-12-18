import "server-only";
import { query } from "./db";
import type { Accessory, AccessoryWithPhones, PhoneCard, PhoneDetail, PhoneWithVariants } from "./types";

export type PhoneFilters = { q: string; brand: string[]; maxPrice: number | null; ram: number[] };
type Params = { get(name: string): string | null; getAll(name: string): string[] };

/** Reads filters from the address. Anything that makes no sense is ignored. */
export function readFilters(params: Params): PhoneFilters {
  const maxPrice = params.get("maxPrice") ?? "";
  return {
    q: (params.get("q") ?? "").trim().slice(0, 80),
    brand: params.getAll("brand").filter(Boolean).slice(0, 30),
    maxPrice: /^\d{1,9}$/.test(maxPrice) ? Number(maxPrice) : null,
    ram: params.getAll("ram").filter((r) => /^\d{1,3}$/.test(r)).map(Number),
  };
}

/** Price and RAM must both be met by the same in-stock variant. */
export function listPhones({ q, brand, maxPrice, ram }: PhoneFilters) {
  const words = q.split(/\s+/).filter(Boolean).map((w) => `%${w.replace(/[\\%_]/g, "\\$&")}%`);
  return query<PhoneCard>(
    `select p.id, p.brand, p.model, p.image_url, p.screen, p.screen_inches, p.refresh_hz, p.battery_mah, p.camera, p.camera_mp,
            min(v.price) filter (where v.stock > 0) as min_price
     from phones p join phone_variants v on v.phone_id = p.id
     where (p.brand || ' ' || p.model) ilike all ($1::text[])
       and (cardinality($2::text[]) = 0 or p.brand = any ($2::text[]))
     group by p.id
     having ($3::int is null and cardinality($4::int[]) = 0)
         or bool_or(v.stock > 0 and ($3::int is null or v.price <= $3::int) and (cardinality($4::int[]) = 0 or v.ram_gb = any ($4::int[])))
     order by p.created_at desc, p.id`,
    [words, brand, maxPrice, ram],
  );
}

export async function filterOptions() {
  const [brands, rams] = await Promise.all([
    query<{ brand: string }>("select distinct brand from phones order by brand"),
    query<{ ram_gb: number }>("select distinct ram_gb from phone_variants order by ram_gb"),
  ]);
  return { brands: brands.map((b) => b.brand), rams: rams.map((r) => r.ram_gb) };
}

/** Phones with their variants, in the order the ids were given. */
export async function phonesByIds(ids: number[]): Promise<PhoneWithVariants[]> {
  if (!ids.length) return [];
  const rows = await query<PhoneWithVariants>(
    `select p.id, p.brand, p.model, p.image_url, p.screen, p.screen_inches, p.refresh_hz, p.battery_mah, p.camera, p.camera_mp, p.highlights, p.specs, p.in_the_box, p.warranty,
            coalesce(json_agg(v order by v.price, v.id) filter (where v.id is not null), '[]') as phone_variants
     from phones p left join phone_variants v on v.phone_id = p.id
     where p.id = any ($1::int[]) group by p.id`, [ids]);
  return ids.flatMap((id) => rows.find((r) => r.id === id) ?? []);
}

const ACCESSORY = "a.id, a.name, a.category, a.image_url, a.price, a.stock, a.highlights, a.specs, a.in_the_box, a.warranty";
/** A phone with its variants and only the accessories linked to it in accessory_compatibility. */
export async function getPhone(id: number): Promise<PhoneDetail | null> {
  const [[phone], accessories] = await Promise.all([
    phonesByIds([id]),
    query<Accessory>(
      `select ${ACCESSORY}
       from accessories a join accessory_compatibility c on c.accessory_id = a.id
       where c.phone_id = $1 order by a.category, a.name`, [id]),
  ]);
  return phone ? { ...phone, accessories } : null;
}

export function listAccessories({ phone_id = null, category = null, id = null }: { phone_id?: number | null; category?: string | null; id?: number | null } = {}) {
  return query<AccessoryWithPhones>(
    `select ${ACCESSORY},
            coalesce((select json_agg(json_build_object('id', p.id, 'brand', p.brand, 'model', p.model) order by p.brand, p.model)
                      from accessory_compatibility c join phones p on p.id = c.phone_id where c.accessory_id = a.id), '[]') as phones
     from accessories a
     where ($1::int is null or exists (select 1 from accessory_compatibility c where c.accessory_id = a.id and c.phone_id = $1))
       and ($2::text is null or a.category::text = $2) and ($3::int is null or a.id = $3)
     order by a.category, a.name`, [phone_id, category, id]);
}

/** Accessories for cards: how many phones each one fits, instead of all their names. */
export type AccessoryCardRow = Accessory & { phone_count: number };
export const accessoryCards = (category: string | null, ids: number[] | null = null) => query<AccessoryCardRow>(
  `select ${ACCESSORY}, (select count(*)::int from accessory_compatibility c where c.accessory_id = a.id) as phone_count
   from accessories a where ($1::text is null or a.category::text = $1) and ($2::int[] is null or a.id = any ($2)) order by a.category, a.id`, [category, ids]);

/** Lists start with 12 products. "Show More" adds 12, and the number stays in the address. */
export const PAGE_SIZE = 12;
export const readShow = (value: string | string[] | undefined) => {
  const wanted = Number([value].flat()[0]);
  return Number.isInteger(wanted) && wanted > PAGE_SIZE ? Math.min(Math.ceil(wanted / PAGE_SIZE) * PAGE_SIZE, 1200) : PAGE_SIZE;
};

export const parseIds = (text: string | null | undefined) =>
  [...new Set((text ?? "").split(",").filter((t) => /^\d{1,9}$/.test(t)).map(Number))].filter((n) => n > 0);
