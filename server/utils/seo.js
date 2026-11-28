import { latestDate } from "#shared/format.js";
import { jsonLdScript } from "#shared/jsonld.js";
import { statusLabel } from "#shared/status.js";
import { titleLines } from "#shared/text.js";
import { isEmail, isHttpUrl } from "#shared/url.js";

export function siteOrigin(seo) {
  const config = useRuntimeConfig();
  const canonical = String(seo?.canonicalUrl || "").replace(/\/$/, "");
  const configured = String(
    config.public?.siteUrl ||
    process.env.NUXT_PUBLIC_SITE_URL ||
    ""
  ).replace(/\/$/, "");
  return canonical || configured || "https://danni-flaire.vercel.app";
}

export function absolute(origin, path) {
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

function safeToken(value) {
  const token = String(value || "").trim();
  if (!token) return "";
  const match = token.match(/content=["']([^"']+)["']/i);
  const clean = match ? match[1].trim() : token;
  return clean.replace(/[<>"']/g, "").slice(0, 200);
}

export function verificationTokens(seo) {
  const config = useRuntimeConfig();
  return {
    google: safeToken(
      seo?.googleVerification ||
      config.googleSiteVerification ||
      process.env.NUXT_GOOGLE_SITE_VERIFICATION ||
      process.env.GOOGLE_SITE_VERIFICATION
    ),
    bing: safeToken(
      seo?.bingVerification ||
      config.bingSiteVerification ||
      process.env.NUXT_BING_SITE_VERIFICATION ||
      process.env.BING_SITE_VERIFICATION
    ),
  };
}

function sameAs(profile) {
  return [profile.githubUrl, profile.linkedinUrl].filter((url) => isHttpUrl(url));
}

function personNode(profile, origin) {
  const person = {
    "@type": "Person",
    "@id": `${origin}/#person`,
    name: profile.displayName,
    jobTitle: titleLines(profile.professionalTitle),
    url: origin,
    description: profile.shortBio,
  };
  if (isEmail(profile.email)) person.email = profile.email;
  const profiles = sameAs(profile);
  if (profiles.length) person.sameAs = profiles;
  return person;
}

export async function loadContent() {
  const [profile, seo] = await Promise.all([
    prisma.profile.findUnique({ where: { id: "default" } }),
    prisma.seoSettings.findUnique({ where: { id: "default" } }),
  ]);
  if (!profile || !seo) {
    throw createError({ statusCode: 500, statusMessage: "Site content is not initialized." });
  }
  return { profile, seo, origin: siteOrigin(seo) };
}

export function publicProfile(profile) {
  return {
    displayName: profile.displayName,
    professionalTitle: profile.professionalTitle,
    shortBio: profile.shortBio,
    about: profile.about,
    currentCompany: profile.currentCompany || "",
    currentCompanyRole: profile.currentCompanyRole || "",
    currentCompanyUrl: profile.currentCompanyUrl || "",
    githubUrl: profile.githubUrl,
    linkedinUrl: profile.linkedinUrl,
    email: profile.email,
    available: profile.available,
    availabilityLabel: profile.availabilityLabel,
    // Hero page customizable fields
    heroName: profile.heroName || "Danni Flaire",
    heroTitle: profile.heroTitle || "Software Engineer · AI Engineer",
    heroSummary: profile.heroSummary || "",
    focusPills: Array.isArray(profile.focusPills) ? profile.focusPills : [],
    heroButton1Label: profile.heroButton1Label || "Explore Projects",
    heroButton1Url: profile.heroButton1Url || "/projects",
    heroButton2Label: profile.heroButton2Label || "Get in Touch",
    heroButton2Url: profile.heroButton2Url || "/contact",
    heroButton3Label: profile.heroButton3Label || "GitHub",
    heroButton3Url: profile.heroButton3Url || "https://github.com/danni-flaire",
    heroImage1: profile.heroImage1 || "",
    heroImage2: profile.heroImage2 || "",
    // Contact page fields
    contactTitle: profile.contactTitle || "Let's build something extraordinary.",
    contactSubtitle: profile.contactSubtitle || "",
    updatedAt: profile.updatedAt,
  };
}

export function publicProject(project, origin) {
  return {
    name: project.name,
    slug: project.slug,
    shortDescription: project.shortDescription,
    detailedDescription: project.detailedDescription,
    technologies: project.technologies,
    status: project.status,
    statusLabel: statusLabel(project.status),
    liveUrl: project.liveUrl,
    githubUrl: project.githubUrl,
    featured: project.featured,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    url: absolute(origin, `/projects/${project.slug}`),
  };
}

export function homeMeta({ profile, seo, origin }) {
  const tokens = verificationTokens(seo);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      personNode(profile, origin),
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: origin,
        name: profile.displayName,
        description: seo.homeDescription,
        inLanguage: "en",
        publisher: { "@id": `${origin}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${origin}/#profile`,
        url: origin,
        name: seo.homeTitle,
        description: seo.homeDescription,
        dateModified: profile.updatedAt,
        inLanguage: "en",
        isPartOf: { "@id": `${origin}/#website` },
        mainEntity: { "@id": `${origin}/#person` },
      },
    ],
  };
  return meta({
    title: seo.homeTitle,
    description: seo.homeDescription,
    ogTitle: seo.ogTitle,
    ogDescription: seo.ogDescription,
    url: origin,
    indexable: seo.indexable,
    tokens,
    graph,
  });
}

export function projectsMeta({ profile, seo, projects, origin }) {
  const url = absolute(origin, "/projects");
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: `Projects — ${profile.displayName}`,
        description: `Published projects by ${profile.displayName}.`,
        isPartOf: { "@id": `${origin}/#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: projects.map((project, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: project.name,
            url: absolute(origin, `/projects/${project.slug}`),
          })),
        },
      },
    ],
  };
  return meta({
    title: `Projects — ${profile.displayName}`,
    description: `Published projects by ${profile.displayName}, a software engineer and AI/ML engineer.`,
    ogTitle: `Projects — ${profile.displayName}`,
    ogDescription: seo.ogDescription,
    url,
    indexable: seo.indexable,
    tokens: verificationTokens(seo),
    graph,
  });
}

export function projectMeta({ project, profile, seo, origin }) {
  const url = absolute(origin, `/projects/${project.slug}`);
  const title = project.seoTitle || `${project.name} — ${profile.displayName}`;
  const description = project.seoDescription || project.shortDescription;
  const creative = project.githubUrl
    ? {
        "@type": "SoftwareSourceCode",
        name: project.name,
        description: project.shortDescription,
        url: project.liveUrl || url,
        codeRepository: project.githubUrl,
        ...(project.technologies.length ? { programmingLanguage: project.technologies } : {}),
        author: { "@type": "Person", name: profile.displayName, url: origin },
        dateModified: project.updatedAt,
      }
    : project.liveUrl
      ? {
          "@type": "SoftwareApplication",
          name: project.name,
          description: project.shortDescription,
          url: project.liveUrl,
          author: { "@type": "Person", name: profile.displayName, url: origin },
          dateModified: project.updatedAt,
        }
      : {
          "@type": "CreativeWork",
          name: project.name,
          description: project.shortDescription,
          url,
          author: { "@type": "Person", name: profile.displayName, url: origin },
          dateModified: project.updatedAt,
        };

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      creative,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: "Projects", item: absolute(origin, "/projects") },
          { "@type": "ListItem", position: 3, name: project.name, item: url },
        ],
      },
    ],
  };

  return meta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: "article",
    url,
    indexable: seo.indexable,
    tokens: verificationTokens(seo),
    graph,
  });
}

function meta({ title, description, ogTitle, ogDescription, url, indexable, tokens, graph, ogType = "website" }) {
  return {
    title,
    description,
    ogTitle,
    ogDescription,
    ogType,
    url,
    indexable,
    googleVerification: tokens.google,
    bingVerification: tokens.bing,
    jsonLd: jsonLdScript(graph),
  };
}

export function sitemapEntries({ profile, seo, projects, origin }) {
  const dates = [profile.updatedAt, seo.updatedAt, ...projects.map((project) => project.updatedAt)];
  return [
    { loc: `${origin}/`, lastmod: latestDate(dates) },
    { loc: absolute(origin, "/projects"), lastmod: projects[0]?.updatedAt || seo.updatedAt },
    { loc: absolute(origin, "/tools"), lastmod: seo.updatedAt },
    { loc: absolute(origin, "/about"), lastmod: profile.updatedAt },
    { loc: absolute(origin, "/contact"), lastmod: profile.updatedAt },
    ...projects.map((project) => ({
      loc: absolute(origin, `/projects/${project.slug}`),
      lastmod: project.updatedAt,
    })),
  ];
}
