import { lastmod } from "#shared/format.js";
import { sitemapXml } from "#shared/xml.js";
import { publicData } from "../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const { profile, seo, origin, projects, writing, research } = await publicData();
  const entries = sitemapEntries({ profile, seo, projects, writing, research, origin }).map(
    (entry) => ({
      loc: entry.loc,
      lastmod: lastmod(entry.lastmod),
    }),
  );
  setHeader(event, "content-type", "application/xml; charset=utf-8");
  return sitemapXml(entries);
});
