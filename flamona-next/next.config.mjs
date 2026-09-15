/** @type {import('next').NextConfig} */
/* Content-Security-Policy: only the hosts the app really talks to.
   Next.js needs 'unsafe-inline' for its own bootstrap scripts; nothing may
   be evaluated, embedded, or posted anywhere else. */
const CSP = [
  "default-src 'self'",
  /* Listening embeds YouTube through its IFrame API, which is a SCRIPT, not just
     a frame. Without these two hosts the api script is blocked, window.YT never
     arrives, the player is never constructed and the play button does nothing at
     all — which is exactly how this broke. s.ytimg.com serves the widget api the
     first script pulls in. */
  "script-src 'self' 'unsafe-inline' https://www.youtube.com https://s.ytimg.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  /* Radio plays live streams straight from the broadcasters, and a station's
     server can be anywhere — so media has to be allowed from any https host.
     Media cannot execute, so this widens what can be HEARD, not what can run. */
  "media-src 'self' blob: data: https:",
  /* the Speaking mock talks to Gemini Live straight from the browser through
     @google/genai — both the handshake (https) and the session (wss) go to
     generativelanguage.googleapis.com, so both belong here. Leaving them out
     silently kills Speaking: the browser refuses the socket, no request is
     ever made, and nothing but a CSP violation in the console says why. */
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co " +
    "https://generativelanguage.googleapis.com wss://generativelanguage.googleapis.com " +
    "https://vitals.vercel-insights.com " +
    /* hls.js fetches its segments with XHR, so an HLS station needs its host
       here by name — connect-src stays narrow on purpose. Every station now
       plays from a plain stream, so these are kept only for the next one:
       a manifest that redirects (ABC did, to abc-cdn.net.au) needs EVERY host
       in the chain listed, which is exactly how those stations broke. */
    "https://*.akamaized.net https://liveaudio.rte.ie",
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com https://*.supabase.co",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=(), microphone=(self), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { remotePatterns: [{ protocol: 'https', hostname: '**.supabase.co' }] },
  /* the old vocabworld.app domain still points at this project: send every
     visitor (and every OAuth callback — the browser keeps the #fragment) to
     flamona.app so only one address is ever seen */
  async redirects() {
    return [
      { source: "/:path*", has: [{ type: "host", value: "vocabworld.app" }], destination: "https://flamona.app/:path*", permanent: true },
      { source: "/:path*", has: [{ type: "host", value: "www.vocabworld.app" }], destination: "https://flamona.app/:path*", permanent: true },
      { source: "/:path*", has: [{ type: "host", value: "www.flamona.app" }], destination: "https://flamona.app/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      /* every page */
      { source: "/:path*", headers: SECURITY_HEADERS },
      /* the road artwork and the landing shots never change under the same
         name, so they may be cached for a year instead of re-checked */
      { source: "/lessons/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/landing/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/assets/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/og.png", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
      { source: "/favicon.png", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
};
export default nextConfig;
