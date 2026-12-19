import { handleUpload } from "@vercel/blob/client";
import { toWebRequest } from "h3";
import { z } from "zod";

const allowedContentTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

const toolIconContentTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
];

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  return handleUpload({
    body,
    request: toWebRequest(event),
    onBeforeGenerateToken: async (pathname, clientPayload) => {
      await requireAdmin(event);

      let payload;
      try {
        payload = JSON.parse(clientPayload || "");
      } catch {
        throw createError({ statusCode: 400, statusMessage: "Invalid upload details." });
      }

      const parsed = z.object({
        projectId: z.string().min(1).max(40).optional(),
        target: z.enum(["project", "hero", "tool"]).default("project"),
      }).safeParse(payload);
      if (!parsed.success || (parsed.data.target === "project" && !parsed.data.projectId)) {
        throw createError({ statusCode: 400, statusMessage: "Choose a valid media destination before uploading." });
      }

      if (parsed.data.target === "project") {
        const project = await prisma.project.findUnique({
          where: { id: parsed.data.projectId },
        });
        if (!project) {
          throw createError({ statusCode: 404, statusMessage: "Project not found." });
        }
        if (!pathname.startsWith(`projects/${parsed.data.projectId}/`)) {
          throw createError({ statusCode: 400, statusMessage: "Upload path is not valid for this project." });
        }
      } else if (parsed.data.target === "tool") {
        if (!pathname.startsWith("tools/")) {
          throw createError({ statusCode: 400, statusMessage: "Upload path is not valid for stack icons." });
        }
      } else if (!pathname.startsWith("hero/")) {
        throw createError({ statusCode: 400, statusMessage: "Upload path is not valid for hero media." });
      }
      if (pathname.includes("..")) {
        throw createError({ statusCode: 400, statusMessage: "Upload path is not valid." });
      }

      return {
        allowedContentTypes:
          parsed.data.target === "tool" ? toolIconContentTypes : allowedContentTypes,
        maximumSizeInBytes:
          parsed.data.target === "tool" ? 5 * 1024 * 1024 : 500 * 1024 * 1024,
        addRandomSuffix: true,
        tokenPayload: JSON.stringify({ projectId: parsed.data.projectId || null, target: parsed.data.target }),
      };
    },
  });
});
