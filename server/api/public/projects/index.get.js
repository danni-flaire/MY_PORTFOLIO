import { jsonLdScript } from "#shared/jsonld.js";
import { PROJECT_CATEGORIES } from "#shared/portfolio.js";
import { publicData } from "../../../utils/public-data.js";

export default defineEventHandler(async () => {
  const { profile, seo, origin, projects: publishedProjects } =
    await publicData();
  const url = absolute(origin, "/projects");
  const tokens = verificationTokens(seo);

  const itemListItems = publishedProjects.map((project, index) => ({
    "@type": "SoftwareSourceCode",
    position: index + 1,
    name: project.name,
    description: project.shortDescription,
    url: `${origin}/projects/${project.slug}`,
    ...(project.githubUrl ? { codeRepository: project.githubUrl } : {}),
    ...(project.technologies?.length
      ? { programmingLanguage: project.technologies }
      : {}),
  }));

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: `Projects — ${profile.displayName}`,
        description: `Machine learning, applied AI, LLM and backend engineering projects by ${profile.displayName}.`,
        isPartOf: { "@id": `${origin}/#website` },
        mainEntity: {
          "@type": "ItemList",
          name: `Projects by ${profile.displayName}`,
          itemListElement: itemListItems,
        },
      },
    ],
  };

  return {
    projects: publishedProjects.map((p) => publicProject(p, origin)),
    categories: PROJECT_CATEGORIES,
    seo: {
      title: `Projects — ${profile.displayName}`,
      description: `Machine learning, applied AI, LLM and backend engineering projects by ${profile.displayName}.`,
      ogTitle: `Projects — ${profile.displayName}`,
      ogDescription: `Machine learning, applied AI, LLM and backend engineering projects by ${profile.displayName}.`,
      ogType: "website",
      url,
      indexable: seo.indexable,
      googleVerification: tokens.google,
      bingVerification: tokens.bing,
      jsonLd: jsonLdScript(graph),
    },
  };
});
