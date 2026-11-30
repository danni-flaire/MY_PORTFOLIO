import { prisma } from "../../../utils/prisma.js";

export default defineEventHandler(async () => {
  const [profile, seo, projects, tools, experiences, metrics, marqueeItems, sectionSettings] = await Promise.all([
    prisma.profile.findUnique({ where: { id: "default" } }),
    prisma.seoSettings.findUnique({ where: { id: "default" } }),
    prisma.project.findMany({ orderBy: [{ updatedAt: "desc" }] }),
    prisma.tool.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] }),
    prisma.experience.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] }),
    prisma.metric.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.marqueeItem.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.sectionSettings.findUnique({ where: { id: "default" } }),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    profile,
    seo,
    projects,
    tools,
    experiences,
    metrics,
    marqueeItems,
    sectionSettings,
  };
});
