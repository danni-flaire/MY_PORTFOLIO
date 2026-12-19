export default defineEventHandler(async () => {
  const projects = await prisma.project.findMany({
    orderBy: [{ updatedAt: "desc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      featured: true,
      published: true,
      media: true,
      updatedAt: true,
    },
  });
  return { projects };
});
