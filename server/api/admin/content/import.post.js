import { prisma } from "../../../utils/prisma.js";
import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  if (!body || typeof body !== "object") {
    throw createError({ statusCode: 400, statusMessage: "Invalid JSON payload." });
  }

  const { profile, seo, projects, tools, experiences, metrics, marqueeItems, sectionSettings } = body;

  await prisma.$transaction(async (tx) => {
    if (sectionSettings) {
      await tx.sectionSettings.upsert({
        where: { id: "default" },
        update: {
          metricsHeading: sectionSettings.metricsHeading || "Engineering by the numbers.",
          metricsKicker: sectionSettings.metricsKicker || "Quantified Output",
          marqueeHeading: sectionSettings.marqueeHeading || "Built & Shipped:",
          marqueeKicker: sectionSettings.marqueeKicker || "Ecosystem & Production",
        },
        create: {
          id: "default",
          metricsHeading: sectionSettings.metricsHeading || "Engineering by the numbers.",
          metricsKicker: sectionSettings.metricsKicker || "Quantified Output",
          marqueeHeading: sectionSettings.marqueeHeading || "Built & Shipped:",
          marqueeKicker: sectionSettings.marqueeKicker || "Ecosystem & Production",
        },
      });
    }

    if (profile && profile.displayName) {
      await tx.profile.upsert({
        where: { id: "default" },
        update: {
          displayName: profile.displayName,
          professionalTitle: profile.professionalTitle,
          shortBio: profile.shortBio,
          about: profile.about,
          currentCompany: profile.currentCompany || "",
          currentCompanyRole: profile.currentCompanyRole || "",
          currentCompanyUrl: profile.currentCompanyUrl || "",
          githubUrl: profile.githubUrl || "",
          linkedinUrl: profile.linkedinUrl || "",
          xUrl: profile.xUrl || "",
          mediumUrl: profile.mediumUrl || "",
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
          currentCompany: profile.currentCompany || "",
          currentCompanyRole: profile.currentCompanyRole || "",
          currentCompanyUrl: profile.currentCompanyUrl || "",
          githubUrl: profile.githubUrl || "",
          linkedinUrl: profile.linkedinUrl || "",
          xUrl: profile.xUrl || "",
          mediumUrl: profile.mediumUrl || "",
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

    if (Array.isArray(experiences)) {
      for (let i = 0; i < experiences.length; i++) {
        const exp = experiences[i];
        if (!exp.company || !exp.role || !exp.period) continue;
        if (exp.id) {
          await tx.experience.upsert({
            where: { id: exp.id },
            update: {
              company: exp.company,
              role: exp.role,
              period: exp.period,
              location: exp.location || "",
              description: exp.description || "",
              technologies: Array.isArray(exp.technologies) ? exp.technologies : [],
              current: Boolean(exp.current),
              websiteUrl: exp.websiteUrl || "",
              displayOrder: typeof exp.displayOrder === "number" ? exp.displayOrder : i,
            },
            create: {
              company: exp.company,
              role: exp.role,
              period: exp.period,
              location: exp.location || "",
              description: exp.description || "",
              technologies: Array.isArray(exp.technologies) ? exp.technologies : [],
              current: Boolean(exp.current),
              websiteUrl: exp.websiteUrl || "",
              displayOrder: typeof exp.displayOrder === "number" ? exp.displayOrder : i,
            },
          });
        } else {
          await tx.experience.create({
            data: {
              company: exp.company,
              role: exp.role,
              period: exp.period,
              location: exp.location || "",
              description: exp.description || "",
              technologies: Array.isArray(exp.technologies) ? exp.technologies : [],
              current: Boolean(exp.current),
              websiteUrl: exp.websiteUrl || "",
              displayOrder: typeof exp.displayOrder === "number" ? exp.displayOrder : i,
            },
          });
        }
      }
    }

    if (Array.isArray(metrics)) {
      for (let i = 0; i < metrics.length; i++) {
        const m = metrics[i];
        if (!m.label || typeof m.value !== "number") continue;
        const metricData = {
          label: m.label,
          category: m.category || "",
          value: m.value,
          prefix: m.prefix || "",
          suffix: m.suffix || "",
          description: m.description || "",
          displayFormat: m.displayFormat || "number",
          decimalPlaces: typeof m.decimalPlaces === "number" ? m.decimalPlaces : 0,
          animationDuration: typeof m.animationDuration === "number" ? m.animationDuration : 1400,
          isActive: Boolean(m.isActive),
          displayOrder: typeof m.displayOrder === "number" ? m.displayOrder : i,
        };
        if (m.id) {
          await tx.metric.upsert({
            where: { id: m.id },
            update: metricData,
            create: { id: m.id, ...metricData },
          });
        } else {
          await tx.metric.create({ data: metricData });
        }
      }
    }

    if (Array.isArray(marqueeItems)) {
      for (let i = 0; i < marqueeItems.length; i++) {
        const item = marqueeItems[i];
        if (!item.name) continue;
        const itemData = {
          name: item.name,
          category: item.category || "",
          logoType: item.logoType || "text",
          logoUrl: item.logoUrl || "",
          svgContent: item.svgContent || "",
          destinationUrl: item.destinationUrl || "",
          altText: item.altText || item.name,
          isActive: Boolean(item.isActive),
          displayOrder: typeof item.displayOrder === "number" ? item.displayOrder : i,
        };
        if (item.id) {
          await tx.marqueeItem.upsert({
            where: { id: item.id },
            update: itemData,
            create: { id: item.id, ...itemData },
          });
        } else {
          await tx.marqueeItem.create({ data: itemData });
        }
      }
    }
  });

  invalidatePublicData();
  return { ok: true, message: "Content imported successfully." };
});
