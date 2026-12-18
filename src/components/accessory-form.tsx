"use client";
import { useReady } from "@/lib/ready";
import { useState, type FormEvent } from "react";
import { call } from "@/lib/client";
import { DetailsFields, readDetails } from "./details-fields";
import { Spinner } from "./icons";
import { ACCESSORY_CATEGORIES, type AccessoryWithPhones } from "@/lib/types";

export function AccessoryForm({ accessory: a, phones }: { accessory?: AccessoryWithPhones; phones: { id: number; name: string }[] }) {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false), ready = useReady();
  const fits = new Set(a?.phones.map((p) => p.id));
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const body = { ...readDetails(form), name: form.get("name"), category: form.get("category"), image_url: form.get("image_url"), price: Number(form.get("price")), stock: Number(form.get("stock")), phone_ids: form.getAll("phone_ids").map(Number) };
    const result = await call(a ? `/api/admin/accessories/${a.id}` : "/api/admin/accessories", a ? "PUT" : "POST", body);
    if (result.error === undefined) return window.location.assign("/admin/accessories");
    setError(result.error);
    setBusy(false);
  }
  return (
    <form method="post" onSubmit={save} className="mt-6 grid grid-cols-1 gap-6">
      <div className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        <label><span className="label">Name</span><input className="field" name="name" defaultValue={a?.name} required maxLength={120} /></label>
        <label><span className="label">Category</span><select className="field" name="category" defaultValue={a?.category}>{ACCESSORY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label><span className="label">Price in ₹</span><input className="field" name="price" type="number" min={1} defaultValue={a?.price} required /></label>
        <label><span className="label">Stock</span><input className="field" name="stock" type="number" min={0} defaultValue={a?.stock ?? 10} required /></label>
        <label className="sm:col-span-2"><span className="label">Image address</span><input className="field" name="image_url" defaultValue={a?.image_url} placeholder="https://" /><span className="text-sm text-soft">Leave empty to use a drawing for the category.</span></label>
      </div>
      <DetailsFields details={a} example="Wattage: 65 W" />
      <fieldset className="card p-5 sm:p-6"><legend className="sr-only">Phones it fits</legend><p aria-hidden className="label">Phones it fits</p><div className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">{phones.map((p) => <label key={p.id} className="flex min-h-10 items-center gap-2"><input type="checkbox" className="size-5 accent-accent" name="phone_ids" value={p.id} defaultChecked={fits.has(p.id)} />{p.name}</label>)}</div></fieldset>
      {error && <p role="alert" className="problem">{error}</p>}
      <button className="btn justify-self-start" disabled={busy || !ready}>{busy && <Spinner className="size-4" />}{busy ? "Saving" : "Save accessory"}</button>
    </form>
  );
}
