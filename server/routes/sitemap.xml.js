import { lastmod } from "#shared/format.js";
import { sitemapXml } from "#shared/xml.js";

export default defineEventHandler(async (event) => {
  const { profile, seo, origin } = await loadContent();
  const projects = await prisma.project.findMany({
    where: { published: true },
    orderBy: publishedOrder,
    select: { slug: true, updatedAt: true },
  });
  const entries = sitemapEntries({ profile, seo, projects, origin }).map((entry) => ({
    loc: entry.loc,
    lastmod: lastmod(entry.lastmod),
  }));
  setHeader(event, "content-type", "application/xml; charset=utf-8");
  return sitemapXml(entries);
});
