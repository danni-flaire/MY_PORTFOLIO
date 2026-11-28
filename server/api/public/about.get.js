import { jsonLdScript } from "#shared/jsonld.js";

export default defineEventHandler(async () => {
  const { profile, seo, origin } = await loadContent();
  const [projects, experiences] = await Promise.all([
    prisma.project.findMany({
      where: { published: true },
      orderBy: publishedOrder,
      take: 4,
    }),
    prisma.experience.findMany({
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const url = absolute(origin, "/about");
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
        mainEntity: {
          "@type": "Person",
          name: profile.displayName,
          jobTitle: profile.professionalTitle,
          description: profile.shortBio,
          url: origin,
          ...(profile.githubUrl ? { sameAs: [profile.githubUrl, profile.linkedinUrl].filter(Boolean) } : {}),
        },
      },
    ],
  };

  return {
    profile: publicProfile(profile),
    projects: projects.map((p) => publicProject(p, origin)),
    experiences,
    seo: {
      title: `About — ${profile.displayName}`,
      description: profile.shortBio,
      ogTitle: `About — ${profile.displayName}`,
      ogDescription: profile.shortBio,
      ogType: "website",
      url,
      indexable: seo.indexable,
      googleVerification: verificationTokens(seo).google,
      bingVerification: verificationTokens(seo).bing,
      jsonLd: jsonLdScript(graph),
    },
  };
});
