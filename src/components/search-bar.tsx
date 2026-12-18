"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { useReady } from "@/lib/ready";
import { setSearching } from "@/lib/searching";
import { Icon, Spinner } from "./icons";

/** Searches phones. On the phones page it keeps the filters that are already on. */
export function SearchBar() {
  const here = usePathname() === "/phones", params = useSearchParams(), q = here ? params.get("q") ?? "" : "";
  return <SearchField key={q} q={q} here={here} params={params.toString()} />;
}

function SearchField({ q, here, params }: { q: string; here: boolean; params: string }) {
  const router = useRouter(), [pending, start] = useTransition(), [text, setText] = useState(q), input = useRef<HTMLInputElement>(null), ready = useReady();
  useEffect(() => { setSearching(pending); return () => setSearching(false); }, [pending]);
  function go(words: string) {
    const next = new URLSearchParams(here ? params : undefined);
    next.delete("show");
    if (words) next.set("q", words); else next.delete("q");
    start(() => router.push(`/phones${next.size ? `?${next}` : ""}`));
  }
  function clear() {
    setText("");
    input.current?.focus();
    if (q) go(""); // the list was searched, so show everything again
  }
  return (
    <form role="search" action="/phones" onSubmit={(e: FormEvent) => { e.preventDefault(); go(text.trim()); }} className="relative w-full">
      <label><span className="sr-only">Search phones</span><input ref={input} type="search" name="q" value={text} onChange={(e) => setText(e.target.value)} readOnly={!ready} maxLength={80} placeholder="Search phones, like Galaxy or Pixel" className="field pr-24" /></label>
      {text && <button type="button" aria-label="Clear search" onClick={clear} className="absolute inset-y-0 right-12 grid w-10 place-items-center rounded-lg text-soft hover:text-ink"><Icon name="close" className="size-4" /></button>}
      <button type="submit" aria-label="Search" className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl bg-accent text-on-accent transition-colors hover:bg-accent-dark">{pending ? <Spinner /> : <Icon name="search" />}</button>
    </form>
  );
}
