import { publicData } from "../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const { seo, origin } = await publicData();
  const lines = seo.indexable
    ? ["User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /api", "", `Sitemap: ${origin}/sitemap.xml`]
    : ["User-agent: *", "Disallow: /"];
  setHeader(event, "content-type", "text/plain; charset=utf-8");
  return `${lines.join("\n")}\n`;
});
