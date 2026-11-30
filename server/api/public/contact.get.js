import { jsonLdScript } from "#shared/jsonld.js";
import { publicData } from "../../utils/public-data.js";

export default defineEventHandler(async () => {
  const { profile, seo, origin } = await publicData();
  const url = absolute(origin, "/contact");
  const tokens = verificationTokens(seo);

  const personGraph = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.displayName,
    jobTitle: profile.professionalTitle,
    description: profile.shortBio,
    url: origin,
    sameAs: [profile.githubUrl, profile.linkedinUrl].filter(Boolean),
    knowsAbout: [
      "Software Engineering",
      "AI Engineering",
      "LLM Systems",
      "Machine Learning",
    ],
  };

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${url}#page`,
        url,
        name: `Contact — ${profile.displayName}`,
        description: `Get in touch with ${profile.displayName} for engineering roles, technical collaboration, and consulting.`,
        isPartOf: { "@id": `${origin}/#website` },
        mainEntity: personGraph,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${origin}/`,
          },
          { "@type": "ListItem", position: 2, name: "Contact", item: url },
        ],
      },
    ],
  };

  return {
    profile: publicProfile(profile),
    seo: {
      title: `Contact — ${profile.displayName}`,
      description: `Get in touch with ${profile.displayName} for engineering roles, technical collaboration, and consulting.`,
      ogTitle: `Contact — ${profile.displayName}`,
      ogDescription: `Contact ${profile.displayName}.`,
      ogType: "website",
      url,
      indexable: seo.indexable,
      googleVerification: tokens.google,
      bingVerification: tokens.bing,
      jsonLd: jsonLdScript(graph),
    },
  };
});
