"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { call } from "@/lib/client";
import { useReady } from "@/lib/ready";
import { DashboardLink } from "./back-link";
import { Spinner } from "./icons";

/** Sign up asks for name, email and password. Log in asks for the email first, then the password. */
export function AccountForm({ isNew, next, changed = false }: { isNew: boolean; next: string; changed?: boolean }) {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false), [email, setEmail] = useState(""), [second, setSecond] = useState(isNew), ready = useReady();
  const title = isNew ? "Create an account" : "Log in";
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!second) return setSecond(true); // whether the email has an account is never said here
    setBusy(true);
    const result = await call(`/api/auth/${isNew ? "signup" : "login"}`, "POST", Object.fromEntries(new FormData(event.currentTarget)));
    if (result.error === undefined) return window.location.assign(next);
    setError(result.error);
    setBusy(false);
  }
  const emailBox = <label key="email"><span className="label">Email</span><input className="field" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus={!isNew && ready} required /></label>;
  return (
    <div className="wrap max-w-md pt-4"><DashboardLink /><div className="card mt-4 p-6 sm:p-8">
      <h1>{title}</h1>
      {changed && <p role="status" className="mt-4 rounded-xl bg-ok-soft px-4 py-3 font-medium text-ok-dark">Your password is changed. Log in with the new one.</p>}
      {next !== "/" && <p className="mt-4 rounded-xl bg-accent-soft px-4 py-3">Log in or create an account to continue.</p>}
      <form method="post" onSubmit={send} className="mt-6 grid gap-4">
        {isNew && <label><span className="label">Name</span><input className="field" name="name" autoComplete="name" required maxLength={60} /></label>}
        {isNew || !second ? emailBox : <div className="flex items-center justify-between gap-3 rounded-xl bg-mist px-4 py-2"><input type="hidden" name="email" value={email} /><span className="min-w-0 truncate font-medium">{email}</span><button type="button" className="link min-h-9 text-sm" onClick={() => { setSecond(false); setError(""); }}>Change<span className="sr-only"> email</span></button></div>}
        {second && <label><span className="label">Password</span><input className="field" name="password" type="password" autoComplete={isNew ? "new-password" : "current-password"} minLength={isNew ? 8 : undefined} autoFocus={!isNew} required />{isNew && <span className="text-sm text-soft">At least 8 characters</span>}</label>}
        {error && <p role="alert" className="problem">{error}</p>}
        <button className="btn" disabled={busy || !ready}>{busy && <Spinner className="size-4" />}{busy ? "Please wait" : second ? title : "Continue"}</button>
        {!isNew && <Link className="link justify-self-start" href="/forgot-password">Forgot password?</Link>}
      </form>
      <p className="mt-6">{isNew ? "Already have an account? " : "New here? "}<Link className="link" href={`/${isNew ? "login" : "signup"}?next=${encodeURIComponent(next)}`}>{isNew ? "Log in" : "Create an account"}</Link></p>
    </div></div>
  );
}
