import { jsonLdScript } from "#shared/jsonld.js";

export default defineEventHandler(async () => {
  const { profile, seo, origin } = await loadContent();
  const tools = await prisma.tool.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  const url = absolute(origin, "/tools");
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: `Tools — ${profile.displayName}`,
        description: `Technologies and tools used by ${profile.displayName}.`,
        isPartOf: { "@id": `${origin}/#website` },
      },
    ],
  };

  return {
    profile: publicProfile(profile),
    tools,
    seo: meta({
      title: `Tools — ${profile.displayName}`,
      description: `Technologies and tools used by ${profile.displayName} for software engineering, AI, and machine learning.`,
      ogTitle: `Tools — ${profile.displayName}`,
      ogDescription: seo.ogDescription,
      url,
      indexable: seo.indexable,
      tokens: verificationTokens(seo),
      graph,
    }),
  };
});

function meta({ title, description, ogTitle, ogDescription, url, indexable, tokens, graph }) {
  return {
    title,
    description,
    ogTitle,
    ogDescription,
    ogType: "website",
    url,
    indexable,
    googleVerification: tokens.google,
    bingVerification: tokens.bing,
    jsonLd: jsonLdScript(graph),
  };
}
