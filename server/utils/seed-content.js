import content from "../../content/site.json";

export const seedContent = content;

export function hasConfiguredDatabase() {
  return Boolean(process.env.DATABASE_URL);
}
