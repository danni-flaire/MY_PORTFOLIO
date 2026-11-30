import { isHttpUrl } from "#shared/url.js";

const svgTags = new Set([
  "svg",
  "g",
  "path",
  "circle",
  "rect",
  "line",
  "polyline",
  "polygon",
  "ellipse",
]);
const svgAttributes = new Set([
  "xmlns",
  "viewBox",
  "width",
  "height",
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "fill-rule",
  "clip-rule",
  "d",
  "points",
  "x",
  "y",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x1",
  "y1",
  "x2",
  "y2",
  "transform",
]);

export function sanitizeSvg(source) {
  if (typeof source !== "string" || source.length > 20000) return "";
  const input = source.replace(/<!--[\s\S]*?-->/g, "").trim();
  if (!/^<svg\b/i.test(input) || !/<\/svg\s*>$/i.test(input)) return "";
  let output = "";
  let cursor = 0;
  const tagPattern = /<\/?([a-z][\w:-]*)([^<>]*?)>/gi;
  let match;
  while ((match = tagPattern.exec(input))) {
    if (input.slice(cursor, match.index).trim()) return "";
    const closing = input[match[0].startsWith("</") ? 0 : 0] === ""; // parsed below without trusting markup
    const isClosing = match[0].startsWith("</");
    const tag = match[1].toLowerCase();
    if (!svgTags.has(tag)) return "";
    if (isClosing) {
      if (match[2].trim()) return "";
      output += `</${tag}>`;
    } else {
      const selfClosing = /\/\s*$/.test(match[2]);
      const rawAttributes = match[2].replace(/\/\s*$/, "");
      let attributes = "";
      let attrCursor = 0;
      const attrPattern = /([\w:-]+)\s*=\s*(["'])(.*?)\2/g;
      let attribute;
      while ((attribute = attrPattern.exec(rawAttributes))) {
        if (rawAttributes.slice(attrCursor, attribute.index).trim()) return "";
        const name = attribute[1];
        const value = attribute[3];
        if (
          !svgAttributes.has(name) ||
          /[<>"'`]/.test(value) ||
          /(?:javascript:|data:|url\s*\()/i.test(value)
        )
          return "";
        if (!/^[#\w.,%+\-/ ()]*$/.test(value)) return "";
        attributes += ` ${name}="${value}"`;
        attrCursor = attrPattern.lastIndex;
      }
      if (rawAttributes.slice(attrCursor).trim()) return "";
      output += `<${tag}${attributes}${selfClosing ? "/" : ""}>`;
    }
    cursor = tagPattern.lastIndex;
  }
  if (
    input.slice(cursor).trim() ||
    !output.startsWith("<svg") ||
    !output.endsWith("</svg>")
  )
    return "";
  return output;
}

export function validManagedUrl(value) {
  return (
    !value ||
    isHttpUrl(value) ||
    (value.startsWith("/") && !value.startsWith("//"))
  );
}
