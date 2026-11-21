export function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function isoDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
}

export function lastmod(value) {
  const iso = isoDate(value);
  return iso ? iso.slice(0, 10) : "";
}

export function latestDate(values) {
  const times = values
    .map((value) => new Date(value).getTime())
    .filter((time) => !Number.isNaN(time));
  if (!times.length) return new Date();
  return new Date(Math.max(...times));
}
