"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { call } from "@/lib/client";
import { useReady } from "@/lib/ready";
import { Icon, Spinner } from "./icons";
import { useToast } from "./toast";

type Product = { variant_id: number } | { accessory_id: number };
export function AddButton({ product, stock, children = "Add to Cart", className = "btn" }: { product: Product; stock: number; children?: ReactNode; className?: string }) {
  const router = useRouter(), ready = useReady(), toast = useToast(), [state, setState] = useState<"idle" | "adding" | "added">("idle");
  useEffect(() => {
    if (state !== "added") return;
    const timer = setTimeout(() => setState("idle"), 1500);
    return () => clearTimeout(timer);
  }, [state]);
  async function add() {
    setState("adding");
    const { error } = await call("/api/cart", "POST", product);
    if (error === undefined) { toast({ text: "Added to cart", cart: true }); router.refresh(); setState("added"); }
    else { toast({ text: error, bad: true }); setState("idle"); }
  }
  const busy = state === "adding", added = state === "added";
  return (
    <button type="button" className={`${className} ${added ? "border-ok bg-ok text-on-accent shadow-none hover:border-ok hover:bg-ok" : ""}`} onClick={add} disabled={!ready || busy || stock === 0} aria-busy={busy}>
      {busy ? <><Spinner className="size-4" />Adding...</> : added ? <><Icon name="check" className="size-4" />Added</> : stock === 0 ? "Out of Stock" : children}
    </button>
  );
}

/** The small "+ Add" button. Its full name says which product it adds. */
export const AddSmall = ({ product, stock, name, className = "btn btn-line" }: { product: Product; stock: number; name: string; className?: string }) =>
  <AddButton product={product} stock={stock} className={`min-w-34 px-3 ${className}`}><Icon name="plus" className="size-4" /><span>Add<span className="sr-only"> {name}</span><span className="max-sm:hidden"> to Cart</span></span></AddButton>;
