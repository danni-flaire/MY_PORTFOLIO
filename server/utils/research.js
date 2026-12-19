import { parseResearch } from "./validators.js";

function invalid(fields) {
  throw createError({
    statusCode: 400,
    statusMessage: "Check the research form and try again.",
    data: { fields },
  });
}

export async function saveResearch(input, id) {
  const parsed = parseResearch(input);
  if (!parsed.ok) invalid(parsed.fields);
  const existing = id
    ? await prisma.research.findUnique({ where: { id } })
    : null;
  if (id && !existing) {
    throw createError({
      statusCode: 404,
      statusMessage: "Research entry not found.",
    });
  }
  const data = existing
    ? Object.fromEntries(
        Object.entries(parsed.data).map(([key, value]) => [
          key,
          value === "" && ["title", "slug"].includes(key)
            ? existing[key]
            : key === "findings" && !Array.isArray(input?.findings)
              ? existing.findings
              : value,
        ]),
      )
    : parsed.data;
  const slugOwner = await prisma.research.findUnique({
    where: { slug: data.slug },
  });
  if (slugOwner && slugOwner.id !== id) {
    invalid({ slug: "That slug is already in use." });
  }
  return id
    ? prisma.research.update({ where: { id }, data })
    : prisma.research.create({ data });
}

export const researchOrder = [
  { publicationDate: "desc" },
  { createdAt: "desc" },
];
