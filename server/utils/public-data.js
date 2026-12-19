import { prisma } from "./prisma.js";
import { publishedOrder } from "./projects.js";
import {
  hasConfiguredDatabase,
  seedContent,
  seedPortfolio,
} from "./seed-content.js";
import { loadContent, siteOrigin } from "./seo.js";
import { publicWritingWhere } from "./writing.js";

/**
 * One cached read of everything the public pages need.
 *
 * Two problems this solves:
 * 1. Every page load used to run the same profile/SEO queries again, and the
 *    header and footer add another request for the same data.
 * 2. When the database is unreachable, Prisma blocks each request for its
 *    connect timeout (5s), which made every navigation feel broken.
 *
 * Reads are cached briefly and served stale-while-revalidate. A failed read
 * falls back to the bundled content snapshot and backs off before retrying, so
 * a database outage degrades to slightly old content instead of a 5s stall per
 * request.
 */

const CACHE_MS = 10_000;
const RETRY_MS = 60_000;
const INITIAL_READ_GRACE_MS = 150;

let cache = null;
let refreshing = null;
let retryAt = 0;
let warned = false;

const UNAVAILABLE_PATTERN =
  /Authentication failed|Can't reach database server|Connection refused|ECONNREFUSED|ENOTFOUND|ETIMEDOUT|connection timed out|Server has closed the connection|P1000|P1001|P1002|P1008|P1010|P1017/i;

function isUnavailable(error) {
  if (!error) return false;
  if (error.name === "PrismaClientInitializationError") return true;
  return UNAVAILABLE_PATTERN.test(String(error.message || ""));
}

// Older databases may not have the columns added by the latest migration yet.
// A missing column is reported as P2022; treat the optional portfolio columns
// as absent rather than failing the whole read. (The real fix is still to run
// `prisma migrate deploy`.)
function isMissingColumn(error) {
  return error?.code === "P2022";
}

function snapshot() {
  const { profile, seo } = seedContent;
  const portfolio = seedPortfolio || {};
  const projectMetadata = portfolio.projectMetadata || {};
  const projects = seedContent.projects
    .filter((project) => project.published)
    .map((project) => {
      const meta = projectMetadata[project.slug] || {};
      const sections = meta.sections || {};
      return {
        ...project,
        category: project.category || meta.category || "",
        diagramType: project.diagramType || meta.architecture || "",
        caseProblem: project.caseProblem || sections.problem || "",
        caseObjective: project.caseObjective || sections.objective || "",
        caseApproach: project.caseApproach || sections.technicalApproach || "",
        caseImplementation:
          project.caseImplementation || sections.implementation || "",
        caseChallenges: project.caseChallenges || sections.challenges || "",
        caseResults: project.caseResults || sections.results || "",
        caseLimitations: project.caseLimitations || sections.limitations || "",
        caseFuture: project.caseFuture || sections.futureImprovements || "",
      };
    });
  const research = (portfolio.research || [])
    .filter((entry) => entry.published !== false)
    .map((entry) => ({
      id: `seed-${entry.slug}`,
      title: entry.title,
      slug: entry.slug,
      question: entry.question || "",
      description: entry.description || "",
      dataset: entry.dataset || "",
      methodology: entry.methodology || "",
      technologies: entry.technologies || [],
      findings: entry.findings || [],
      notebookUrl: entry.notebookUrl || "",
      repositoryUrl: entry.repositoryUrl || "",
      publicationDate: entry.publicationDate
        ? new Date(entry.publicationDate)
        : null,
      status: entry.status || "Exploratory analysis",
      published: true,
      createdAt: new Date(entry.publicationDate || 0),
      updatedAt: new Date(entry.publicationDate || 0),
    }));
  return {
    profile,
    seo,
    origin: siteOrigin(seo),
    projects,
    research,
    writing: [],
    tools: seedContent.tools,
    experiences: [],
    metrics: seedContent.metrics || [],
    marqueeItems: seedContent.marqueeItems || [],
    sectionSettings: {
      metricsHeading: "",
      metricsKicker: "",
      marqueeHeading: "",
      marqueeKicker: "",
    },
    fromSnapshot: true,
  };
}

async function readDatabase() {
  const [
    { profile, seo, origin },
    projects,
    research,
    writing,
    tools,
    experiences,
    metrics,
    marqueeItems,
    sectionSettings,
  ] = await Promise.all([
    loadContent(),
    prisma.project.findMany({
      where: { published: true },
      orderBy: publishedOrder,
    }),
    prisma.research
      .findMany({
        where: { published: true },
        orderBy: [{ publicationDate: "desc" }, { createdAt: "desc" }],
      })
      .catch((error) => {
        if (isMissingColumn(error)) return [];
        throw error;
      }),
    prisma.writingPost.findMany({
      where: publicWritingWhere(),
      orderBy: [{ createdAt: "desc" }],
      select: {
        title: true,
        slug: true,
        type: true,
        excerpt: true,
        status: true,
        scheduledAt: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.tool.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    }),
    prisma.experience.findMany({
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.metric.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.marqueeItem.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.sectionSettings.findUnique({ where: { id: "default" } }),
  ]);

  return {
    profile,
    seo,
    origin,
    projects,
    research,
    writing,
    tools,
    experiences,
    metrics,
    marqueeItems,
    sectionSettings: sectionSettings || {
      metricsHeading: "",
      metricsKicker: "",
      marqueeHeading: "",
      marqueeKicker: "",
    },
    fromSnapshot: false,
  };
}

async function refresh() {
  // Deployments without a database have always rendered the bundled snapshot.
  if (!hasConfiguredDatabase()) {
    const data = snapshot();
    cache = { at: Date.now(), data };
    return data;
  }

  try {
    const data = await readDatabase();
    cache = { at: Date.now(), data };
    retryAt = 0;
    warned = false;
    return data;
  } catch (error) {
    if (!isUnavailable(error)) throw error;

    if (!warned) {
      console.warn(
        "[content] Database is unavailable; serving the bundled content snapshot.",
      );
      warned = true;
    }

    // Keep the last good read if there is one; it is at least as fresh as the
    // snapshot and already matches the current schema.
    const data = cache?.data ?? snapshot();
    cache = { at: Date.now(), data };
    retryAt = Date.now() + RETRY_MS;
    return data;
  }
}

export async function publicData() {
  const now = Date.now();

  if (!cache) {
    cache = { at: now, data: snapshot() };
    const firstRefresh = refreshInBackground();
    await Promise.race([
      firstRefresh,
      new Promise((resolve) => setTimeout(resolve, INITIAL_READ_GRACE_MS)),
    ]);
    return cache.data;
  }

  if (!refreshing && now - cache.at >= CACHE_MS && now >= retryAt) {
    refreshInBackground();
  }

  return cache.data;
}

function refreshInBackground() {
  if (refreshing) return refreshing;
  refreshing = refresh()
    .catch((error) => {
      console.error("[content] Background refresh failed.", error);
      return cache?.data;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** Drop the cache after an admin write so edits show up immediately. */
export function invalidatePublicData() {
  cache = null;
  retryAt = 0;
}
