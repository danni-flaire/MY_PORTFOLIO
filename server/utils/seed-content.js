import content from "../../content/site.json";
import portfolio from "../../content/portfolio.json";

export const seedContent = content;

// Portfolio-specific content (interests, case-study metadata, research, stack).
// Used as the snapshot fallback when the database is unreachable and by the
// sync script that populates an empty database.
export const seedPortfolio = portfolio;

export function hasConfiguredDatabase() {
  return Boolean(process.env.DATABASE_URL);
}
