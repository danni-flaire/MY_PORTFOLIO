import { jsonLdScript } from "#shared/jsonld.js";
import { publicData } from "../../utils/public-data.js";

export default defineEventHandler(async () => {
  const { profile, seo, origin, tools } = await publicData();
  const url = absolute(origin, "/contact");
  const tokens = verificationTokens(seo);

  const focusAreas = [
    ...(Array.isArray(profile.focusPills) ? profile.focusPills : []),
    "Software Engineering",
    "LLM Systems",
    "Applied AI",
  ].filter((item, index, list) => item && list.indexOf(item) === index);

  const personGraph = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.displayName,
    alternateName: "Akinlabi Daniel",
    jobTitle: profile.professionalTitle,
    description: profile.shortBio,
    url: origin,
    sameAs: [
      profile.githubUrl,
      profile.linkedinUrl,
      profile.xUrl,
      profile.mediumUrl,
    ].filter(Boolean),
    knowsAbout: focusAreas,
  };

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${url}#page`,
        url,
        name: `Contact — ${profile.displayName}`,
        description: `Get in touch with ${profile.displayName} for AI/ML internships, engineering opportunities and technical collaborations.`,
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
    tools: tools || [],
    seo: {
      title: `Contact — ${profile.displayName}`,
      description: `Get in touch with ${profile.displayName} for AI/ML internships, engineering opportunities and technical collaborations.`,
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
