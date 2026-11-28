import { jsonLdScript } from "#shared/jsonld.js";

export default defineEventHandler(async () => {
  const { seo, origin } = await loadContent();
  const url = absolute(origin, "/tools");
  const tokens = verificationTokens(seo);

  const tools = await prisma.tool.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  const itemListItems = tools.map((tool, index) => ({
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.description,
    url:
      tool.websiteUrl ||
      `${origin}/tools#${encodeURIComponent(tool.name.toLowerCase().replace(/\s+/g, "-"))}`,
    applicationCategory: tool.category || "Developer Tools",
    operatingSystem: "Platform independent",
  }));

  const graph = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Tools & Technologies — Danni Flaire",
    description:
      "Technologies, frameworks, runtime environments and models used by Danni Flaire.",
    itemListElement: itemListItems,
  };

  return {
    tools,
    seo: {
      title: "Tools & Technologies — Danni Flaire",
      description:
        "Technologies, frameworks, runtime environments and models used by Danni Flaire for software engineering and applied AI.",
      ogTitle: "Tools & Technologies — Danni Flaire",
      ogDescription:
        "Technologies, frameworks, runtime environments and models used by Danni Flaire for software engineering and applied AI.",
      ogType: "website",
      url,
      indexable: seo.indexable,
      googleVerification: tokens.google,
      bingVerification: tokens.bing,
      jsonLd: jsonLdScript(graph),
    },
  };
});
