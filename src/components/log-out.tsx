"use client";
import { useReady } from "@/lib/ready";
import { useState } from "react";
import { call } from "@/lib/client";
import { Spinner } from "./icons";

export function LogOut({ className }: { className?: string }) {
  const ready = useReady(), [busy, setBusy] = useState(false);
  return <button type="button" disabled={!ready || busy} className={className} onClick={async () => { setBusy(true); await call("/api/auth/logout", "POST"); window.location.assign("/"); }}>Log out{busy && <Spinner className="ml-2 size-4" />}</button>;
}
