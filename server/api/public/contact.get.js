import { jsonLdScript } from "#shared/jsonld.js";

export default defineEventHandler(async () => {
  const { profile, seo, origin } = await loadContent();

  const url = absolute(origin, "/contact");
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${url}#page`,
        url,
        name: `Contact — ${profile.displayName}`,
        description: `Get in touch with ${profile.displayName}.`,
        isPartOf: { "@id": `${origin}/#website` },
      },
    ],
  };

  return {
    profile: publicProfile(profile),
    seo: {
      title: `Contact — ${profile.displayName}`,
      description: `Get in touch with ${profile.displayName} for engineering work, collaborations, and inquiries.`,
      ogTitle: `Contact — ${profile.displayName}`,
      ogDescription: `Contact ${profile.displayName}.`,
      ogType: "website",
      url,
      indexable: seo.indexable,
      googleVerification: verificationTokens(seo).google,
      bingVerification: verificationTokens(seo).bing,
      jsonLd: jsonLdScript(graph),
    },
  };
});
