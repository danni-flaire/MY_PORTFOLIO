import { prisma } from "../../../utils/prisma.js";

export default defineEventHandler(async () => {
  const [profile, seo, projects, tools] = await Promise.all([
    prisma.profile.findUnique({ where: { id: "default" } }),
    prisma.seoSettings.findUnique({ where: { id: "default" } }),
    prisma.project.findMany({ orderBy: [{ updatedAt: "desc" }] }),
    prisma.tool.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] }),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    profile,
    seo,
    projects,
    tools,
  };
});
