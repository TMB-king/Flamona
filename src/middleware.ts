import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";

/* Edge guard for flamona.app.
   1. Scanner traps: the paths every bot probes (WordPress, phpMyAdmin, .env,
      .git …) do not exist here. They get a slow 404 and are logged, so the
      owner can see who is knocking.
   2. Obvious attack tooling in the user-agent gets the same treatment.
   3. Every response is stamped with a request id for log correlation. */

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const TRAP_PATHS = [
  /^\/wp-(admin|login|content|includes|json)/i, /^\/xmlrpc\.php$/i, /^\/wordpress/i,
  /^\/phpmyadmin/i, /^\/pma/i, /^\/mysql/i, /^\/adminer/i, /^\/dbadmin/i,
  /^\/\.env/i, /^\/\.git/i, /^\/\.aws/i, /^\/\.ssh/i, /^\/\.htaccess/i, /^\/\.DS_Store$/i,
  /^\/(config|configuration|settings)\.(php|yml|yaml|json|xml)$/i,
  /^\/cgi-bin/i, /^\/vendor\/phpunit/i, /^\/actuator/i, /^\/server-status/i, /^\/_all_dbs/i,
  /^\/(shell|cmd|eval|c99|r57|webshell)/i, /^\/administrator/i, /^\/admin\.php$/i, /^\/login\.php$/i,
  /^\/(backup|dump|db|database)\.(sql|zip|tar|gz|tgz)$/i,
  /\.(php|asp|aspx|jsp|cgi)$/i,
];
const TRAP_UA = /(sqlmap|nikto|nmap|masscan|zgrab|nuclei|acunetix|nessus|wpscan|dirbuster|gobuster|ffuf|hydra|metasploit|python-requests\/|go-http-client\/1\.1$|curl\/7\.[0-4]\d\.)/i;

async function sha(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("flamona·" + s));
  return Array.from(new Uint8Array(buf)).slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function log(kind: string, req: NextRequest, ipHash: string) {
  if (!SB_URL || !SB_KEY) return Promise.resolve();
  return fetch(`${SB_URL}/rest/v1/rpc/sec_log`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    body: JSON.stringify({
      p_kind: kind,
      p_path: req.nextUrl.pathname.slice(0, 300),
      p_ua: (req.headers.get("user-agent") || "").slice(0, 300),
      p_ip_hash: ipHash,
      p_detail: { method: req.method, q: req.nextUrl.search.slice(0, 200), ref: (req.headers.get("referer") || "").slice(0, 200) },
    }),
  }).then(() => {}, () => {});
}

export async function middleware(req: NextRequest, ev: NextFetchEvent) {
  const path = req.nextUrl.pathname;
  const ua = req.headers.get("user-agent") || "";
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "0";
  const rid = crypto.randomUUID().slice(0, 8);

  const trapped = TRAP_PATHS.some((r) => r.test(path));
  const badUa = TRAP_UA.test(ua);
  if (trapped || badUa) {
    const ipHash = await sha(ip);
    ev.waitUntil(log(trapped ? "trap_path" : "trap_ua", req, ipHash));
    /* tarpit: make each probe cost the scanner a few seconds */
    await new Promise((r) => setTimeout(r, 2500));
    return new NextResponse("Not found", {
      status: 404,
      headers: { "Content-Type": "text/plain", "Cache-Control": "no-store", "X-Request-Id": rid, "X-Robots-Tag": "noindex" },
    });
  }

  const res = NextResponse.next();
  res.headers.set("X-Request-Id", rid);
  return res;
}

export const config = {
  /* everything except Next's own static assets and the public image files */
  matcher: ["/((?!_next/static|_next/image|favicon\\.png|og\\.png|lessons/|landing/|assets/).*)"],
};
