import { base, canIndex } from "../lib/seo";
export const dynamic = "force-dynamic";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      disallow: canIndex ? ["/admin", "/konto", "/api/", "/demo/"] : ["/"],
    },
    sitemap: base + "/sitemap.xml",
  };
}
