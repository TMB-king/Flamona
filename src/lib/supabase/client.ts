"use client";
import { createBrowserClient } from "@supabase/ssr";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/** Single shared browser client (Postgres + Auth, protected by RLS). */
let _client: ReturnType<typeof createBrowserClient> | null = null;
export function supabase() {
  if (!_client) _client = createBrowserClient(url, key);
  return _client;
}
export const hasSupabase = Boolean(url && key);
