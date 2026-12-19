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
  const existing = id ? await prisma.project.findUnique({ where: { id } }) : null;
  if (id && !existing) throw createError({ statusCode: 404, statusMessage: "Project not found." });
  const data = existing
    ? Object.fromEntries(Object.entries(parsed.data).map(([key, value]) => [
        key,
        key === "media" && !Array.isArray(input?.media)
          ? existing.media
          : value === "" && ["name", "shortDescription", "detailedDescription"].includes(key)
          ? existing[key]
          : key === "slug" && !(typeof input?.slug === "string" && input.slug.trim()) && !(typeof input?.name === "string" && input.name.trim())
            ? existing.slug
            : value,
      ]))
    : parsed.data;
  const existingSlug = await prisma.project.findUnique({ where: { slug: data.slug } });
  if (existingSlug && existingSlug.id !== id) invalid({ slug: "That slug is already in use." });
  if (id) {
    return prisma.project.update({ where: { id }, data });
  }
  return prisma.project.create({ data });
}

export const publishedOrder = [{ featured: "desc" }, { updatedAt: "desc" }];
