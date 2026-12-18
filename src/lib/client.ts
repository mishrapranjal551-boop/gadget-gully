/** Calls one of our API routes. Problems come back as { error } in words that can be shown. */
export async function call<T>(path: string, method = "GET", body?: unknown): Promise<{ data: T; error?: undefined } | { data?: undefined; error: string }> {
  try {
    const reply = await fetch(path, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    const data = await reply.json();
    if (reply.status === 401 && !path.startsWith("/api/auth")) {
      window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    }
    return reply.ok ? { data } : { error: data.error ?? "Something went wrong. Try again." };
  } catch {
    return { error: "The store could not be reached. Check your connection and try again." };
  }
}
