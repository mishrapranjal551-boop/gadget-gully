"use client";
import { useReady } from "@/lib/ready";
import { useState, type FormEvent } from "react";
import { call } from "@/lib/client";
import { DetailsFields, readDetails } from "./details-fields";
import { Spinner } from "./icons";
import type { Phone, PhoneVariant, PhoneWithVariants } from "@/lib/types";

type Row = { key: number; id?: number } & Record<"ram_gb" | "storage_gb" | "color" | "color_hex" | "price" | "stock", string>;
const toRow = (v: PhoneVariant): Row => ({ key: v.id, id: v.id, ram_gb: `${v.ram_gb}`, storage_gb: `${v.storage_gb}`, color: v.color, color_hex: v.color_hex, price: `${v.price}`, stock: `${v.stock}` });
const FIELDS: [keyof Phone, string, object?][] = [
  ["brand", "Brand"], ["model", "Model"], ["screen", "Screen type", { placeholder: "Full HD+ AMOLED" }], ["screen_inches", "Screen size in inches", { type: "number", step: "0.1" }],
  ["refresh_hz", "Refresh rate in Hz", { type: "number" }], ["battery_mah", "Battery in mAh", { type: "number" }],
  ["camera", "All cameras", { placeholder: "50 + 12 MP" }], ["camera_mp", "Main camera in MP", { type: "number" }],
];
const NUMBERS = ["screen_inches", "refresh_hz", "battery_mah", "camera_mp"];

export function PhoneForm({ phone }: { phone?: PhoneWithVariants }) {
  const [rows, setRows] = useState<Row[]>(phone?.phone_variants.map(toRow) ?? [{ key: 0, ram_gb: "8", storage_gb: "128", color: "", color_hex: "#3a3c40", price: "", stock: "10" }]);
  const [error, setError] = useState(""), [busy, setBusy] = useState(false), ready = useReady();
  const change = (key: number, patch: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const number = (text: unknown) => (String(text).trim() === "" ? null : Number(text));

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const all = new FormData(event.currentTarget), form = Object.entries(Object.fromEntries(all)).map(([k, v]) => [k, NUMBERS.includes(k) ? number(v) : v]);
    const phone_variants = rows.map((r) => ({ id: r.id, color: r.color, color_hex: r.color_hex, ram_gb: number(r.ram_gb), storage_gb: number(r.storage_gb), price: number(r.price), stock: number(r.stock) }));
    const result = await call(phone ? `/api/admin/phones/${phone.id}` : "/api/admin/phones", phone ? "PUT" : "POST", { ...Object.fromEntries(form), ...readDetails(all), phone_variants });
    if (result.error === undefined) return window.location.assign("/admin/phones");
    setError(result.error);
    setBusy(false);
  }
  return (
    <form method="post" onSubmit={save} className="mt-6 grid grid-cols-1 gap-8">
      <div className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        {FIELDS.map(([name, label, more]) => <label key={name}><span className="label">{label}</span><input className="field" name={name} defaultValue={phone?.[name]} required {...more} /></label>)}
        <label className="sm:col-span-2"><span className="label">Image address</span><input className="field" name="image_url" defaultValue={phone?.image_url} placeholder="https://" /><span className="text-sm text-soft">Leave empty to use a drawing of a phone.</span></label>
      </div>
      <DetailsFields details={phone} example="Processor: Snapdragon 8 Gen 3" />
      <section><h2>Variants</h2>
        <div className="card relative mt-3 overflow-x-auto"><table className="sheet min-w-[46rem]"><thead><tr><th>Color name</th><th>Color</th><th>RAM (GB)</th><th>Storage (GB)</th><th>Price (₹)</th><th>Stock</th><th><span className="sr-only">Remove</span></th></tr></thead>
          <tbody>{rows.map((r, i) => {
            const box = (name: "ram_gb" | "storage_gb" | "color" | "price" | "stock", label: string) => <td><input className="field" type={name === "color" ? "text" : "number"} min={name === "stock" ? 0 : 1} required aria-label={`${label}, variant ${i + 1}`} value={r[name]} onChange={(e) => change(r.key, { [name]: e.target.value })} /></td>;
            return <tr key={r.key}>{box("color", "Color name")}<td><input type="color" className="h-11 w-14" aria-label={`Color, variant ${i + 1}`} value={r.color_hex} onChange={(e) => change(r.key, { color_hex: e.target.value })} /></td>{box("ram_gb", "RAM")}{box("storage_gb", "Storage")}{box("price", "Price")}{box("stock", "Stock")}
              <td><button type="button" className="link min-h-11 disabled:opacity-40" disabled={rows.length === 1} onClick={() => setRows(rows.filter((o) => o.key !== r.key))}>Remove<span className="sr-only"> variant {i + 1}</span></button></td></tr>;
          })}</tbody></table></div>
        <button type="button" className="btn btn-line mt-4" onClick={() => setRows([...rows, { ...rows[rows.length - 1], id: undefined, key: -Date.now() }])}>Add a variant</button>
      </section>
      {error && <p role="alert" className="problem">{error}</p>}
      <button className="btn justify-self-start" disabled={busy || !ready}>{busy && <Spinner className="size-4" />}{busy ? "Saving" : "Save phone"}</button>
    </form>
  );
}
