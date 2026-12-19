import { jsonLdScript } from "#shared/jsonld.js";
import { publicData } from "../../utils/public-data.js";

export default defineEventHandler(async () => {
  const { profile, seo, origin, experiences } = await publicData();
  const url = absolute(origin, "/about");
  const tokens = verificationTokens(seo);

  const personGraph = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.displayName,
    jobTitle: profile.professionalTitle,
    description: profile.shortBio,
    url: origin,
    sameAs: [
      profile.githubUrl,
      profile.linkedinUrl,
      profile.xUrl,
      profile.mediumUrl,
    ].filter(Boolean),
    alternateName: "Akinlabi Daniel",
    knowsAbout: [
      ...(Array.isArray(profile.focusPills) ? profile.focusPills : []),
      "Software Engineering",
      "Machine Learning",
      "Applied AI",
    ].filter((item, index, list) => item && list.indexOf(item) === index),
  };

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${url}#page`,
        url,
        name: `About — ${profile.displayName}`,
        description: profile.shortBio,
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
          { "@type": "ListItem", position: 2, name: "About", item: url },
        ],
      },
    ],
  };

  return {
    profile: publicProfile(profile),
    seo: {
      title: `About — ${profile.displayName}`,
      description: profile.shortBio,
      ogTitle: `About — ${profile.displayName}`,
      ogDescription: profile.shortBio,
      ogType: "profile",
      url,
      indexable: seo.indexable,
      googleVerification: tokens.google,
      bingVerification: tokens.bing,
      jsonLd: jsonLdScript(graph),
    },
    experiences,
  };
});
