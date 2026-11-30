export default defineEventHandler(async () => {
  const [
    projects,
    published,
    completed,
    inProgress,
    tools,
    featured,
    experiences,
    totalMetrics,
    activeMetrics,
    totalMarqueeItems,
    activeMarqueeItems,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { published: true } }),
    prisma.project.count({ where: { status: "COMPLETED" } }),
    prisma.project.count({ where: { status: "IN_PROGRESS" } }),
    prisma.tool.count(),
    prisma.project.count({ where: { featured: true } }),
    prisma.experience.count(),
    prisma.metric.count(),
    prisma.metric.count({ where: { isActive: true } }),
    prisma.marqueeItem.count(),
    prisma.marqueeItem.count({ where: { isActive: true } }),
  ]);
  return {
    stats: {
      totalProjects: projects,
      publishedProjects: published,
      featuredProjects: featured,
      inProgressProjects: inProgress,
      completedProjects: completed,
      totalTools: tools,
      totalExperiences: experiences,
      totalMetrics,
      activeMetrics,
      totalMarqueeItems,
      activeMarqueeItems,
    },
  };
});
