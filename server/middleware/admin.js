export default defineEventHandler(async (event) => {
  const path = event.path || "";
  if (path.startsWith("/api/admin") || path.startsWith("/api/auth")) {
    setHeader(event, "Cache-Control", "private, no-store");
  }
  if (!path.startsWith("/api/admin")) return;
  await requireAdmin(event);
});
