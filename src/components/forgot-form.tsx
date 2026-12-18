"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { call } from "@/lib/client";
import { useReady } from "@/lib/ready";
import { Spinner } from "./icons";

/** Email, then the one-time code and a new password. The store sends no email, so the demo shows the code here. */
export function ForgotForm() {
  const [email, setEmail] = useState(""), [sent, setSent] = useState<{ demo_code: string; minutes: number } | null>(null), [error, setError] = useState(""), [busy, setBusy] = useState(false), ready = useReady();
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = Object.fromEntries(new FormData(event.currentTarget));
    if (!sent) {
      const { data, error } = await call<{ demo_code: string; minutes: number }>("/api/auth/forgot-password", "POST", { email });
      if (data) setSent(data); else setError(error);
    } else {
      const { error } = await call("/api/auth/reset-password", "POST", { email, code: form.code, password: form.password });
      if (error === undefined) return window.location.assign("/login?changed=1");
      setError(error);
    }
    setBusy(false);
  }
  return (
    <>
      <form key={String(Boolean(sent))} method="post" onSubmit={send} className="mt-6 grid gap-4">
        {!sent ? <label><span className="label">Email</span><input className="field" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label> : <>
          <div role="status" className="rounded-xl bg-accent-soft px-4 py-3"><p>A real store would email this code to <b className="wrap-anywhere">{email}</b>. This demo shows it here:</p><p className="mt-2 text-3xl font-bold tracking-[0.2em] text-accent" data-testid="demo-code">{sent.demo_code}</p><p className="mt-1 text-sm text-soft">It works for {sent.minutes} minutes, once, and only if this email has a shopper account.</p></div>
          <label><span className="label">6-digit code</span><input className="field" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required /></label>
          <label><span className="label">New password</span><input className="field" name="password" type="password" autoComplete="new-password" minLength={8} required /><span className="text-sm text-soft">At least 8 characters</span></label>
        </>}
        {error && <p role="alert" className="problem">{error}</p>}
        <button className="btn" disabled={busy || !ready}>{busy && <Spinner className="size-4" />}{busy ? "Please wait" : sent ? "Change password" : "Get a code"}</button>
        {sent && <button type="button" className="link justify-self-start" onClick={() => { setSent(null); setError(""); }}>Get a new code</button>}
      </form>
      <p className="mt-6"><Link className="link" href="/login">Back to log in</Link></p>
    </>
  );
}
