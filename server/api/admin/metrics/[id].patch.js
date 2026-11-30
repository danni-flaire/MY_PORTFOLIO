import { prisma } from "../../../utils/prisma.js";
import { invalidatePublicData } from "../../../utils/public-data.js";
import { parseMetric } from "../../../utils/validators.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.metric.findUnique({ where: { id } });
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: "Metric not found." });
  }

  const parsed = parseMetric(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);

  const metric = await prisma.metric.update({
    where: { id },
    data: {
      ...parsed.data,
      isActive: Boolean(parsed.data.category && parsed.data.isActive),
    },
  });
  invalidatePublicData();
  return { metric };
});
