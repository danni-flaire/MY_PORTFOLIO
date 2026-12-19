import {
  effectiveWritingStatus,
  readingMinutes,
  writingPublicationDate,
} from "#shared/writing.js";
import { absolute } from "./seo.js";
import { parseWritingPost } from "./validators.js";

function invalid(fields) {
  throw createError({
    statusCode: 400,
    statusMessage: "Check the writing form and try again.",
    data: { fields },
  });
}

export function publicWritingWhere(now = new Date()) {
  return {
    OR: [
      { status: "PUBLISHED" },
      { status: "SCHEDULED", scheduledAt: { lte: now } },
    ],
  };
}

export function publicWritingPost(post, origin) {
  return {
    ...publicWritingSummary(post, origin),
    body: post.body,
    readingMinutes: readingMinutes(post.body),
  };
}

export function publicWritingSummary(post, origin) {
  const publishedAt = writingPublicationDate(post);
  return {
    title: post.title,
    slug: post.slug,
    type: post.type,
    excerpt: post.excerpt,
    status: effectiveWritingStatus(post),
    publishedAt,
    updatedAt: post.updatedAt,
    url: absolute(origin, `/writing/${post.slug}`),
  };
}

export function adminWritingPost(post, now = new Date()) {
  const status = effectiveWritingStatus(post, now);
  return {
    ...post,
    status,
    scheduledAt: status === "PUBLISHED" ? null : post.scheduledAt,
  };
}

export async function saveWritingPost(input, id) {
  const parsed = parseWritingPost(input);
  if (!parsed.ok) invalid(parsed.fields);

  const existing = id
    ? await prisma.writingPost.findUnique({ where: { id } })
    : null;
  if (id && !existing) {
    throw createError({ statusCode: 404, statusMessage: "Writing post not found." });
  }

  const data = {
    ...parsed.data,
    publishedAt:
      parsed.data.status === "PUBLISHED"
        ? existing?.publishedAt || new Date()
        : null,
    scheduledAt:
      parsed.data.status === "SCHEDULED" ? parsed.data.scheduledAt : null,
  };
  const existingSlug = await prisma.writingPost.findUnique({
    where: { slug: data.slug },
  });
  if (existingSlug && existingSlug.id !== id) {
    invalid({ slug: "That slug is already in use." });
  }

  const post = id
    ? await prisma.writingPost.update({ where: { id }, data })
    : await prisma.writingPost.create({ data });
  return post;
}
