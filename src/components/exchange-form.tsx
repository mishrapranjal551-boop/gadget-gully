"use client";
import { useState, type FormEvent } from "react";
import { call } from "@/lib/client";
import { Spinner } from "./icons";
import { useReady } from "@/lib/ready";
import { EXCHANGE_CONDITIONS, type ExchangeCondition, type ExchangeOffer } from "@/lib/types";

type Row = { key: number; old_model: string; condition: ExchangeCondition; discount: string };
let next = -1;

export function ExchangeForm({ offers }: { offers: ExchangeOffer[] }) {
  const [rows, setRows] = useState<Row[]>(offers.map((o, key) => ({ ...o, key, discount: `${o.discount}` })));
  const [note, setNote] = useState<{ text: string; bad?: boolean }>(), [busy, setBusy] = useState(false), ready = useReady();
  const change = (key: number, patch: Partial<Row>) => { setNote(undefined); setRows((all) => all.map((r) => (r.key === key ? { ...r, ...patch } : r))); };
  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const { error } = await call("/api/admin/exchange-offers", "PUT", { exchange_offers: rows.map((r) => ({ old_model: r.old_model, condition: r.condition, discount: r.discount === "" ? null : Number(r.discount) })) });
    setNote(error === undefined ? { text: "Saved. Shoppers see these discounts at checkout now." } : { text: error, bad: true });
    setBusy(false);
  }
  return (
    <form method="post" onSubmit={save} className="mt-4">
      <div className="card relative overflow-x-auto"><table className="sheet min-w-[36rem]"><thead><tr><th>Old phone</th><th>Condition</th><th>Discount (₹)</th><th><span className="sr-only">Remove</span></th></tr></thead>
        <tbody>{rows.map((r, i) => (
          <tr key={r.key}>
            <td><input className="field" required maxLength={80} aria-label={`Old phone, row ${i + 1}`} value={r.old_model} onChange={(e) => change(r.key, { old_model: e.target.value })} /></td>
            <td><select className="field" aria-label={`Condition, row ${i + 1}`} value={r.condition} onChange={(e) => change(r.key, { condition: e.target.value as ExchangeCondition })}>{EXCHANGE_CONDITIONS.map((c) => <option key={c}>{c}</option>)}</select></td>
            <td><input className="field" type="number" min={1} required aria-label={`Discount, row ${i + 1}`} value={r.discount} onChange={(e) => change(r.key, { discount: e.target.value })} /></td>
            <td><button type="button" className="link min-h-11" onClick={() => { setNote(undefined); setRows(rows.filter((o) => o.key !== r.key)); }}>Remove<span className="sr-only"> row {i + 1}</span></button></td>
          </tr>
        ))}</tbody></table></div>
      {!rows.length && <p className="mt-3 text-soft">No offers. The exchange option is hidden at checkout.</p>}
      <button type="button" className="btn btn-line mt-4" disabled={!ready} onClick={() => { setNote(undefined); setRows([...rows, { key: next--, old_model: rows.at(-1)?.old_model ?? "", condition: "Good", discount: "" }]); }}>Add a row</button>
      {note && <p role="status" className={`mt-4 ${note.bad ? "problem" : "font-semibold text-ok"}`}>{note.text}</p>}
      <div className="mt-6"><button className="btn" disabled={busy || !ready}>{busy && <Spinner className="size-4" />}{busy ? "Saving" : "Save offers"}</button></div>
    </form>
  );
}
