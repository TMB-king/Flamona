import type { MetadataRoute } from "next";

/* Public pages may be indexed; everything behind the sign-in wall may not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: "*",
      allow: ["/", "/pricing", "/terms", "/product-video", "/intro"],
      disallow: ["/dashboard", "/lessons", "/lesson", "/test", "/clock", "/chat", "/profile", "/messages",
                 "/people", "/u", "/admin", "/study", "/quiz", "/review", "/bookmarks", "/library",
                 "/speaking", "/listening", "/articles", "/planning", "/health", "/achievements",
                 "/mock", "/soon", "/destination", "/classroom", "/auth"],
    }],
    sitemap: "https://flamona.app/sitemap.xml",
    host: "https://flamona.app",
  };
}
