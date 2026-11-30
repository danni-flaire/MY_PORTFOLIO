import { prisma } from "../../../utils/prisma.js";

export default defineEventHandler(async () => {
  const [marqueeItems, categories] = await Promise.all([
    prisma.marqueeItem.findMany({
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.marqueeItem.findMany({
      where: { category: { not: "" } },
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    }),
  ]);
  return { marqueeItems, categories: categories.map((item) => item.category) };
});
