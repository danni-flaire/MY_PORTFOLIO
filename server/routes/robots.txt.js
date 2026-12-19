import { publicData } from "../utils/public-data.js";

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
];

export default defineEventHandler(async (event) => {
  const { seo, origin } = await publicData();
  const lines = seo.indexable
    ? [
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin",
        "Disallow: /api",
        "",
        ...AI_CRAWLERS.flatMap((bot) => [
          `User-agent: ${bot}`,
          "Allow: /",
          "Disallow: /admin",
          "Disallow: /api",
          "",
        ]),
        `Sitemap: ${origin}/sitemap.xml`,
        `# LLM context: ${origin}/llms.txt`,
        `# Full LLM context: ${origin}/llms-full.txt`,
      ]
    : ["User-agent: *", "Disallow: /"];
  setHeader(event, "content-type", "text/plain; charset=utf-8");
  return `${lines.join("\n")}\n`;
});
