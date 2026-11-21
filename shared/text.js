export function titleLines(value) {
  return String(value || "")
    .split(/\n| · |\s+\|\s+| \/ /)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function splitName(value) {
  const parts = String(value || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return { lead: value || "Danni Flaire", rest: "" };
  return { lead: parts[0], rest: parts.slice(1).join(" ") };
}

export function paragraphs(value) {
  return String(value || "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
