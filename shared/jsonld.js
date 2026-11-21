export function jsonLdScript(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
