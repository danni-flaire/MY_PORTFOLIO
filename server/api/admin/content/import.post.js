import { prisma } from "../../../utils/prisma.js";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  if (!body || typeof body !== "object") {
    throw createError({ statusCode: 400, statusMessage: "Invalid JSON payload." });
  }

  const { profile, seo, projects, tools } = body;

  await prisma.$transaction(async (tx) => {
    if (profile && profile.displayName) {
      await tx.profile.upsert({
        where: { id: "default" },
        update: {
          displayName: profile.displayName,
          professionalTitle: profile.professionalTitle,
          shortBio: profile.shortBio,
          about: profile.about,
          githubUrl: profile.githubUrl || "",
          linkedinUrl: profile.linkedinUrl || "",
          email: profile.email || "",
          available: Boolean(profile.available),
          availabilityLabel: profile.availabilityLabel || "Available for selected work",
        },
        create: {
          id: "default",
          displayName: profile.displayName,
          professionalTitle: profile.professionalTitle,
          shortBio: profile.shortBio,
          about: profile.about,
          githubUrl: profile.githubUrl || "",
          linkedinUrl: profile.linkedinUrl || "",
          email: profile.email || "",
          available: Boolean(profile.available),
          availabilityLabel: profile.availabilityLabel || "Available for selected work",
        },
      });
    }

    if (seo && seo.homeTitle) {
      await tx.seoSettings.upsert({
        where: { id: "default" },
        update: {
          homeTitle: seo.homeTitle,
          homeDescription: seo.homeDescription,
          ogTitle: seo.ogTitle || seo.homeTitle,
          ogDescription: seo.ogDescription || seo.homeDescription,
          canonicalUrl: seo.canonicalUrl,
          indexable: Boolean(seo.indexable),
          googleVerification: seo.googleVerification || "",
          bingVerification: seo.bingVerification || "",
        },
        create: {
          id: "default",
          homeTitle: seo.homeTitle,
          homeDescription: seo.homeDescription,
          ogTitle: seo.ogTitle || seo.homeTitle,
          ogDescription: seo.ogDescription || seo.homeDescription,
          canonicalUrl: seo.canonicalUrl,
          indexable: Boolean(seo.indexable),
          googleVerification: seo.googleVerification || "",
          bingVerification: seo.bingVerification || "",
        },
      });
    }

    if (Array.isArray(projects)) {
      for (const p of projects) {
        if (!p.name || !p.slug) continue;
        await tx.project.upsert({
          where: { slug: p.slug },
          update: {
            name: p.name,
            shortDescription: p.shortDescription || "",
            detailedDescription: p.detailedDescription || "",
            technologies: Array.isArray(p.technologies) ? p.technologies : [],
            status: p.status || "IN_PROGRESS",
            liveUrl: p.liveUrl || "",
            githubUrl: p.githubUrl || "",
            seoTitle: p.seoTitle || "",
            seoDescription: p.seoDescription || "",
            featured: Boolean(p.featured),
            published: Boolean(p.published),
          },
          create: {
            name: p.name,
            slug: p.slug,
            shortDescription: p.shortDescription || "",
            detailedDescription: p.detailedDescription || "",
            technologies: Array.isArray(p.technologies) ? p.technologies : [],
            status: p.status || "IN_PROGRESS",
            liveUrl: p.liveUrl || "",
            githubUrl: p.githubUrl || "",
            seoTitle: p.seoTitle || "",
            seoDescription: p.seoDescription || "",
            featured: Boolean(p.featured),
            published: Boolean(p.published),
          },
        });
      }
    }

    if (Array.isArray(tools)) {
      for (let i = 0; i < tools.length; i++) {
        const t = tools[i];
        if (!t.name || !t.category || !t.websiteUrl) continue;
        if (t.id) {
          await tx.tool.upsert({
            where: { id: t.id },
            update: {
              name: t.name,
              description: t.description || "",
              category: t.category,
              websiteUrl: t.websiteUrl,
              docsUrl: t.docsUrl || "",
              displayOrder: typeof t.displayOrder === "number" ? t.displayOrder : i,
            },
            create: {
              name: t.name,
              description: t.description || "",
              category: t.category,
              websiteUrl: t.websiteUrl,
              docsUrl: t.docsUrl || "",
              displayOrder: typeof t.displayOrder === "number" ? t.displayOrder : i,
            },
          });
        }
      }
    }
  });

  return { ok: true, message: "Content imported successfully." };
});
