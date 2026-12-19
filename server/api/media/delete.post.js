import { del } from "@vercel/blob";
import { z } from "zod";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const parsed = z.object({
    projectId: z.string().min(1).max(40).optional(),
    target: z.enum(["project", "hero"]).default("project"),
    pathname: z.string().min(1).max(500),
  }).safeParse(await readBody(event));

  if (!parsed.success || (parsed.data.target === "project" && !parsed.data.projectId)) {
    throw createError({ statusCode: 400, statusMessage: "Choose a valid media item." });
  }

  const pathname = parsed.data.pathname;
  const expectedPrefix = parsed.data.target === "hero" ? "hero/" : `projects/${parsed.data.projectId}/`;
  if (!pathname.startsWith(expectedPrefix) || pathname.includes("..")) {
    throw createError({ statusCode: 400, statusMessage: "Media path is not valid for this destination." });
  }

  let media;
  let saveMedia;
  if (parsed.data.target === "hero") {
    const profile = await prisma.profile.findUnique({
      where: { id: "default" },
      select: { heroMedia: true },
    });
    if (!profile) throw createError({ statusCode: 404, statusMessage: "Profile not found." });
    media = Array.isArray(profile.heroMedia) ? profile.heroMedia : [];
    saveMedia = (remainingMedia) => prisma.profile.update({
      where: { id: "default" },
      data: { heroMedia: remainingMedia },
    });
  } else {
    const project = await prisma.project.findUnique({
      where: { id: parsed.data.projectId },
      select: { media: true },
    });
    if (!project) throw createError({ statusCode: 404, statusMessage: "Project not found." });
    media = Array.isArray(project.media) ? project.media : [];
    saveMedia = (remainingMedia) => prisma.project.update({
      where: { id: parsed.data.projectId },
      data: { media: remainingMedia },
    });
  }

  const remainingMedia = media.filter((item) => item.pathname !== pathname);
  if (remainingMedia.length !== media.length) {
    await saveMedia(remainingMedia);
  }

  let cleanupPending = false;
  try {
    await del(pathname, { access: "public" });
  } catch (error) {
    console.error("[media] Could not delete Vercel Blob asset.", error);
    cleanupPending = true;
  }

  return { media: remainingMedia, cleanupPending };
});
