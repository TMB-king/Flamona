"use client";
/* One way to talk to every Supabase edge function.
   invokeEdge — JSON in, JSON out (functions.invoke with the user's token).
   edgeFetch  — raw fetch for streaming (SSE) responses like flamona_chat. */
import { supabase } from "./supabase/client";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export async function authToken(): Promise<string | null> {
  try {
    const { data } = await supabase().auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}

export async function invokeEdge<T = any>(
  name: string,
  body?: unknown
): Promise<{ data: T | null; error: string | null }> {
  try {
    const token = await authToken();
    const { data, error } = await supabase().functions.invoke(name, {
      body: body ?? {},
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (error) {
      /* FunctionsHttpError carries the response — surface the server's message */
      let msg = (error as any)?.message || String(error);
      try {
        const ctx = (error as any)?.context;
        if (ctx && typeof ctx.json === "function") {
          const j = await ctx.json();
          msg = j?.error || j?.message || msg;
        }
      } catch {}
      return { data: null, error: msg };
    }
    return { data: data as T, error: null };
  } catch (e: any) {
    return { data: null, error: e?.message || "Network error" };
  }
}

/** Raw fetch to an edge function — for streaming (SSE / chunked) responses.
    A connection that is accepted and then never answers used to leave the
    caller "thinking" for ever, so one is always given a deadline. */
export async function edgeFetch(name: string, body: unknown, signal?: AbortSignal): Promise<Response> {
  const token = await authToken();
  const ac = new AbortController();
  const kill = setTimeout(() => ac.abort(), 90000);
  if (signal) {
    if (signal.aborted) ac.abort();
    else signal.addEventListener("abort", () => ac.abort(), { once: true });
  }
  try {
    return await fetch(`${URL}/functions/v1/${name}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: KEY,
        Authorization: `Bearer ${token || KEY}`,
      },
      body: JSON.stringify(body ?? {}),
      signal: ac.signal,
    });
  } finally { clearTimeout(kill); }
}

/** Read an SSE stream, calling onEvent for every `data:` payload line.

    onEvent may return false to say the conversation is over. The connection is
    then cancelled rather than waited on: a stream can stay open long after the
    model has said its last word — an idle keep-alive, a platform holding the
    socket while it finishes its own bookkeeping — and the caller should not sit
    there looking busy for a minute because of it. */
export async function readSse(
  res: Response,
  onEvent: (data: string) => boolean | void,
): Promise<void> {
  const reader = res.body?.getReader();
  if (!reader) return;
  const dec = new TextDecoder();
  let buf = "";
  const stop = async () => { try { await reader.cancel(); } catch { /* already gone */ } };
  /* a stream that goes quiet mid-answer must not hold the caller open */
  const IDLE_MS = 45000;
  for (;;) {
    const chunk = await Promise.race([
      reader.read(),
      new Promise<{ done: true; value: undefined; idle: true }>((r) =>
        setTimeout(() => r({ done: true, value: undefined, idle: true }), IDLE_MS)),
    ]);
    if ((chunk as { idle?: boolean }).idle) { await stop(); break; }
    const { done, value } = chunk;
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() || "";
    for (const line of lines) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      if (onEvent(t.slice(5).trim()) === false) { await stop(); return; }
    }
  }
  if (buf.trim().startsWith("data:")) onEvent(buf.trim().slice(5).trim());
}
