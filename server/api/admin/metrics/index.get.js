import { prisma } from "../../../utils/prisma.js";

export default defineEventHandler(async () => {
  const [metrics, categories] = await Promise.all([
    prisma.metric.findMany({
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.metric.findMany({
      where: { category: { not: "" } },
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    }),
  ]);
  return { metrics, categories: categories.map((item) => item.category) };
});
