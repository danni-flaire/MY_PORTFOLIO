import { parseProject } from "./validators.js";

export function invalid(fields) {
  throw createError({
    statusCode: 400,
    statusMessage: "Check the form and try again.",
    data: { fields },
  });
}

export async function saveProject(input, id) {
  const parsed = parseProject(input);
  if (!parsed.ok) invalid(parsed.fields);
  const existingSlug = await prisma.project.findUnique({ where: { slug: parsed.data.slug } });
  if (existingSlug && existingSlug.id !== id) invalid({ slug: "That slug is already in use." });
  if (id) {
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) throw createError({ statusCode: 404, statusMessage: "Project not found." });
    return prisma.project.update({ where: { id }, data: parsed.data });
  }
  return prisma.project.create({ data: parsed.data });
}

export const publishedOrder = [{ featured: "desc" }, { updatedAt: "desc" }];
