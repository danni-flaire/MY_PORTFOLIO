export function isWritingVisible(post, now = new Date()) {
  if (post.status === "PUBLISHED") return true;
  return (
    post.status === "SCHEDULED" &&
    post.scheduledAt &&
    new Date(post.scheduledAt).getTime() <= now.getTime()
  );
}

export function effectiveWritingStatus(post, now = new Date()) {
  return isWritingVisible(post, now) ? "PUBLISHED" : post.status;
}

export function writingPublicationDate(post) {
  return post.publishedAt || post.scheduledAt || post.updatedAt || post.createdAt;
}

export function readingMinutes(body = "") {
  const words = String(body).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}
