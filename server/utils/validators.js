import { randomUUID } from "node:crypto";
import { z } from "zod";
import { isSlug, slugify } from "#shared/slug.js";
import { isEmail, isHttpUrl } from "#shared/url.js";
import { sanitizeSvg } from "./managed-content.js";
import { normalizeCategory, normalizeProficiency } from "#shared/portfolio.js";

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === "" || isHttpUrl(value), "Enter a valid http(s) URL.");

const optionalLink = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value === "" || isHttpUrl(value) || (value.startsWith("/") && !value.startsWith("//")),
    "Enter a valid URL or site path.",
  );

const token = z
  .string()
  .trim()
  .max(300)
  .transform((value) => {
    const match = value.match(/content=["']([^"']+)["']/i);
    const clean = match ? match[1].trim() : value;
    return clean.replace(/[<>"']/g, "");
  });

function fieldErrors(error) {
  const fields = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] || "form");
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

function parsed(result) {
  if (!result.success) return { ok: false, fields: fieldErrors(result.error) };
  return { ok: true, data: result.data };
}

function technologies(value) {
  const source = Array.isArray(value) ? value : String(value || "").split(",");
  const items = source.map((item) => String(item).trim().replace(/\s+/g, " ")).filter(Boolean);
  if (items.length > 24) return { error: "Use 24 technologies or fewer." };
  if (items.some((item) => item.length > 40)) return { error: "Each technology must be 40 characters or fewer." };
  const seen = new Set();
  const unique = [];
  for (const item of items) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return { items: unique };
}

const projectSchema = z.object({
  name: z.string().trim().max(120).optional().default(""),
  slug: z.string().trim().max(80).optional().default(""),
  shortDescription: z.string().trim().max(280).optional().default(""),
  detailedDescription: z.string().trim().max(20000).optional().default(""),
  technologies: z.union([z.array(z.string()), z.string()]).optional().default(""),
  status: z.enum(["IN_PROGRESS", "COMPLETED", "ARCHIVED"]).optional().default("IN_PROGRESS"),
  liveUrl: optionalUrl.optional().default(""),
  githubUrl: optionalUrl.optional().default(""),
  seoTitle: z.string().trim().max(70).optional().default(""),
  seoDescription: z.string().trim().max(180).optional().default(""),
  media: z.array(
    z.object({
      kind: z.enum(["image", "video"]),
      url: z.string().url().max(2000).refine(
        (value) => /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(value),
        "Use an uploaded Vercel Blob asset.",
      ),
      pathname: z.string().trim().min(1).max(500).refine(
        (value) => /^projects\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+$/i.test(value),
        "Media path is not valid.",
      ),
      contentType: z.enum([
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/avif",
        "image/gif",
        "video/mp4",
        "video/webm",
        "video/quicktime",
      ]),
      alt: z.string().trim().min(1, "Add a description for each media item.").max(200),
      caption: z.string().trim().max(200).optional().default(""),
    }).refine(
      (item) => item.kind === (item.contentType.startsWith("video/") ? "video" : "image"),
      { path: ["contentType"], message: "Media type must match its file." },
    ),
  ).max(12, "Add 12 media items or fewer.").optional().default([]),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(false),
  // Case-study metadata. All optional so legacy payloads keep working.
  category: z.string().trim().max(60).optional().default(""),
  diagramType: z.enum(["", "extraction", "rag", "ml", "analysis"]).optional().default(""),
  caseProblem: z.string().trim().max(6000).optional().default(""),
  caseObjective: z.string().trim().max(6000).optional().default(""),
  caseApproach: z.string().trim().max(8000).optional().default(""),
  caseImplementation: z.string().trim().max(8000).optional().default(""),
  caseChallenges: z.string().trim().max(6000).optional().default(""),
  caseResults: z.string().trim().max(6000).optional().default(""),
  caseLimitations: z.string().trim().max(6000).optional().default(""),
  caseFuture: z.string().trim().max(6000).optional().default(""),
});

export function parseProject(input) {
  const result = parsed(projectSchema.safeParse(input || {}));
  if (!result.ok) return result;
  const slug = result.data.slug || slugify(result.data.name) || `untitled-${randomUUID().slice(0, 8)}`;
  if (!isSlug(slug)) {
    return { ok: false, fields: { slug: "Use a lowercase slug with letters, numbers, and hyphens." } };
  }
  const tech = technologies(result.data.technologies);
  if (tech.error) return { ok: false, fields: { technologies: tech.error } };
  return {
    ok: true,
    data: {
      name: result.data.name,
      slug,
      shortDescription: result.data.shortDescription,
      detailedDescription: result.data.detailedDescription,
      technologies: tech.items,
      status: result.data.status,
      liveUrl: result.data.liveUrl || "",
      githubUrl: result.data.githubUrl || "",
      seoTitle: result.data.seoTitle || "",
      seoDescription: result.data.seoDescription || "",
      media: result.data.media.map((item) => ({
        ...item,
        alt: item.alt || "",
        caption: item.caption || "",
      })),
      featured: Boolean(result.data.featured),
      published: Boolean(result.data.published),
      category: normalizeCategory(result.data.category),
      diagramType: result.data.diagramType || "",
      caseProblem: result.data.caseProblem || "",
      caseObjective: result.data.caseObjective || "",
      caseApproach: result.data.caseApproach || "",
      caseImplementation: result.data.caseImplementation || "",
      caseChallenges: result.data.caseChallenges || "",
      caseResults: result.data.caseResults || "",
      caseLimitations: result.data.caseLimitations || "",
      caseFuture: result.data.caseFuture || "",
    },
  };
}

const toolSchema = z.object({
  name: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().max(400).optional().default(""),
  category: z.string().trim().max(60).optional().default(""),
  iconUrl: optionalUrl.optional().default(""),
  websiteUrl: optionalUrl.optional().default(""),
  docsUrl: optionalUrl.optional().default(""),
  proficiency: z.string().trim().max(40).optional().default(""),
});

export function parseTool(input) {
  const result = parsed(toolSchema.safeParse(input || {}));
  if (!result.ok) return result;
  return {
    ok: true,
    data: {
      ...result.data,
      iconUrl: result.data.iconUrl || "",
      docsUrl: result.data.docsUrl || "",
      proficiency: normalizeProficiency(result.data.proficiency),
    },
  };
}

const profileSchema = z.object({
  displayName: z.string().trim().max(80).optional().default(""),
  professionalTitle: z.string().trim().max(160).optional().default(""),
  shortBio: z.string().trim().max(600).optional().default(""),
  about: z.string().trim().max(8000).optional().default(""),
  currentCompany: z.string().trim().max(120).optional().default(""),
  currentCompanyRole: z.string().trim().max(120).optional().default(""),
  currentCompanyUrl: optionalUrl.optional().default(""),
  githubUrl: optionalUrl.optional().default(""),
  linkedinUrl: optionalUrl.optional().default(""),
  xUrl: optionalUrl.optional().default(""),
  mediumUrl: optionalUrl.optional().default(""),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .default("")
    .refine((value) => value === "" || isEmail(value), "Enter a valid email address."),
  available: z.boolean().optional().default(true),
  availabilityLabel: z.string().trim().max(80).optional().default(""),
  // Hero page fields
  heroName: z.string().trim().max(120).optional().default("Danni Flaire"),
  heroTitle: z.string().trim().max(160).optional().default("Software Engineer · AI Engineer"),
  heroSummary: z.string().trim().max(1000).optional().default(""),
  focusPills: z.union([z.array(z.string()), z.string()]).optional().default([]),
  heroButton1Label: z.string().trim().max(80).optional().default("Explore Projects"),
  heroButton1Url: optionalLink.optional().default("/projects"),
  heroButton2Label: z.string().trim().max(80).optional().default("Get in Touch"),
  heroButton2Url: optionalLink.optional().default("/contact"),
  heroButton3Label: z.string().trim().max(80).optional().default("GitHub"),
  heroButton3Url: optionalLink.optional().default("https://github.com/danni-flaire"),
  heroImage1: optionalUrl.optional().default(""),
  heroImage2: optionalUrl.optional().default(""),
  heroMedia: z.array(
    z.object({
      kind: z.enum(["image", "video"]),
      url: z.string().url().max(2000).refine(
        (value) => /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(value),
        "Use an uploaded Vercel Blob asset.",
      ),
      pathname: z.string().trim().min(1).max(500).refine(
        (value) => /^hero\/[a-zA-Z0-9._-]+$/i.test(value),
        "Hero media path is not valid.",
      ),
      contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "video/mp4", "video/webm", "video/quicktime"]),
      alt: z.string().trim().max(200).optional().default(""),
      caption: z.string().trim().max(200).optional().default(""),
    }).refine(
      (item) => item.kind === (item.contentType.startsWith("video/") ? "video" : "image"),
      { path: ["contentType"], message: "Media type must match its file." },
    ),
  ).max(6, "Add 6 hero media items or fewer.").optional().default([]),
  // Contact page fields
  contactTitle: z.string().trim().max(160).optional().default("Let's build something extraordinary."),
  contactSubtitle: z.string().trim().max(400).optional().default(""),
});

export function parseProfile(input) {
  const result = parsed(profileSchema.safeParse(input || {}));
  if (!result.ok) return result;
  return {
    ok: true,
    data: {
      ...result.data,
      currentCompany: result.data.currentCompany || "",
      currentCompanyRole: result.data.currentCompanyRole || "",
      currentCompanyUrl: result.data.currentCompanyUrl || "",
      githubUrl: result.data.githubUrl || "",
      linkedinUrl: result.data.linkedinUrl || "",
      xUrl: result.data.xUrl || "",
      mediumUrl: result.data.mediumUrl || "",
      email: result.data.email.toLowerCase(),
      focusPills: technologies(result.data.focusPills).items,
      heroImage1: result.data.heroImage1 || "",
      heroImage2: result.data.heroImage2 || "",
      heroMedia: result.data.heroMedia.map((item) => ({
        ...item,
        alt: item.alt || "",
        caption: item.caption || "",
      })),
      contactTitle: result.data.contactTitle || "Let's build something extraordinary.",
      contactSubtitle: result.data.contactSubtitle || "",
    },
  };
}

const experienceSchema = z.object({
  company: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(120).optional().default(""),
  period: z.string().trim().max(80).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
  description: z.string().trim().max(4000).optional().default(""),
  technologies: z.union([z.array(z.string()), z.string()]).optional().default(""),
  current: z.boolean().optional().default(false),
  websiteUrl: optionalUrl.optional().default(""),
});

export function parseExperience(input) {
  const result = parsed(experienceSchema.safeParse(input || {}));
  if (!result.ok) return result;
  const tech = technologies(result.data.technologies);
  if (tech.error) return { ok: false, fields: { technologies: tech.error } };
  return {
    ok: true,
    data: {
      company: result.data.company,
      role: result.data.role,
      period: result.data.period,
      location: result.data.location || "",
      description: result.data.description,
      technologies: tech.items,
      current: Boolean(result.data.current),
      websiteUrl: result.data.websiteUrl || "",
    },
  };
}

const metricSchema = z.object({
  label: z.string().trim().min(1, "Label is required.").max(80),
  category: z.string().trim().max(60).optional().default(""),
  value: z.coerce.number().finite().min(-1_000_000_000).max(1_000_000_000),
  prefix: z.string().trim().max(12).optional().default(""),
  suffix: z.string().trim().max(16).optional().default(""),
  description: z.string().trim().max(240).optional().default(""),
  displayFormat: z.enum(["number", "currency", "percentage", "compact"]).optional().default("number"),
  decimalPlaces: z.coerce.number().int().min(0).max(6).optional().default(0),
  animationDuration: z.coerce.number().int().min(0).max(10000).optional().default(1400),
  isActive: z.boolean().optional().default(false),
  displayOrder: z.coerce.number().int().min(0).max(10000).optional().default(0),
});

export function parseMetric(input) {
  const result = parsed(metricSchema.safeParse(input || {}));
  if (!result.ok) return result;
  return {
    ok: true,
    data: {
      ...result.data,
      prefix: result.data.prefix || "",
      suffix: result.data.suffix || "",
      description: result.data.description || "",
    },
  };
}

const marqueeSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  category: z.string().trim().max(60).optional().default(""),
  logoType: z.enum(["text", "svg", "url"]).optional().default("text"),
  logoUrl: z.string().trim().max(2000).optional().default(""),
  svgContent: z.string().max(20000).optional().default(""),
  destinationUrl: optionalLink.optional().default(""),
  altText: z.string().trim().max(180).optional().default(""),
  isActive: z.boolean().optional().default(false),
  displayOrder: z.coerce.number().int().min(0).max(10000).optional().default(0),
});

export function parseMarqueeItem(input) {
  const result = parsed(marqueeSchema.safeParse(input || {}));
  if (!result.ok) return result;
  const data = result.data;
  if (data.logoType === "url" && (!data.logoUrl || !isHttpUrl(data.logoUrl))) {
    return { ok: false, fields: { logoUrl: "Enter a valid http(s) logo URL." } };
  }
  if (data.logoType === "svg") {
    const svgContent = sanitizeSvg(data.svgContent);
    if (!svgContent) {
      return { ok: false, fields: { svgContent: "SVG contains unsupported or unsafe markup." } };
    }
    data.svgContent = svgContent;
  } else {
    data.svgContent = "";
  }
  if (data.logoType !== "url") data.logoUrl = "";
  return {
    ok: true,
    data: {
      ...data,
      logoUrl: data.logoUrl || "",
      destinationUrl: data.destinationUrl || "",
      altText: data.altText || data.name,
    },
  };
}

const seoSchema = z.object({
  homeTitle: z.string().trim().max(70).optional().default(""),
  homeDescription: z.string().trim().max(180).optional().default(""),
  ogTitle: z.string().trim().max(70).optional().default(""),
  ogDescription: z.string().trim().max(200).optional().default(""),
  canonicalUrl: optionalUrl.optional().default(""),
  indexable: z.boolean().optional().default(true),
  googleVerification: token.optional().default(""),
  bingVerification: token.optional().default(""),
});

export function parseSeo(input) {
  const result = parsed(seoSchema.safeParse(input || {}));
  if (!result.ok) return result;
  return {
    ok: true,
    data: {
      ...result.data,
      canonicalUrl: result.data.canonicalUrl.replace(/\/$/, ""),
      googleVerification: result.data.googleVerification || "",
      bingVerification: result.data.bingVerification || "",
    },
  };
}

export function parseLogin(input) {
  return parsed(
    z
      .object({
        email: z.string().trim().email("Enter a valid email address.").max(200),
        password: z.string().min(1, "Password is required.").max(200),
      })
      .safeParse(input || {}),
  );
}

export function parsePasswordChange(input) {
  return parsed(
    z
      .object({
        currentPassword: z.string().min(1, "Current password is required.").max(200),
        newPassword: z.string().min(8, "Use at least 8 characters.").max(200),
      })
      .safeParse(input || {}),
  );
}

export function parseReorder(input) {
  return parsed(
    z
      .object({
        ids: z.array(z.string().trim().min(1).max(40)).min(1).max(200),
      })
      .safeParse(input || {}),
  );
}

const writingDateTime = z
  .string()
  .trim()
  .max(40)
  .refine(
    (value) =>
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
      !Number.isNaN(Date.parse(value)),
    "Choose a valid publication date.",
  );

const writingSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(160),
  slug: z.string().trim().max(100).optional().default(""),
  type: z.enum(["BLOG", "ESSAY"]).optional().default("BLOG"),
  excerpt: z.string().trim().max(320).optional().default(""),
  body: z.string().trim().min(1, "Write the article before saving.").max(50000),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED"]).optional().default("DRAFT"),
  scheduledAt: z.union([writingDateTime, z.null()]).optional().default(null),
});

export function parseWritingPost(input) {
  const result = parsed(writingSchema.safeParse(input || {}));
  if (!result.ok) return result;

  const scheduledAt = result.data.scheduledAt
    ? new Date(result.data.scheduledAt)
    : null;

  if (result.data.status === "SCHEDULED" && !scheduledAt) {
    return {
      ok: false,
      fields: { scheduledAt: "Choose when this post should publish." },
    };
  }
  if (
    result.data.status === "SCHEDULED" &&
    scheduledAt.getTime() <= Date.now()
  ) {
    return {
      ok: false,
      fields: { scheduledAt: "Choose a future publication time." },
    };
  }

  const slug =
    result.data.slug ||
    slugify(result.data.title) ||
    `untitled-${randomUUID().slice(0, 8)}`;
  if (!isSlug(slug)) {
    return {
      ok: false,
      fields: { slug: "Use a lowercase slug with letters, numbers, and hyphens." },
    };
  }

  return {
    ok: true,
    data: {
      ...result.data,
      slug,
      excerpt: result.data.excerpt || "",
      scheduledAt,
    },
  };
}

const researchDate = z
  .string()
  .trim()
  .max(40)
  .refine(
    (value) =>
      value === "" ||
      (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))),
    "Choose a valid publication date.",
  );

// Findings are optional numeric comparisons shown as a small bar chart. Each
// entry is either fully numeric (label + value) or descriptive (label + note).
const findingSchema = z
  .object({
    label: z.string().trim().min(1).max(80),
    value: z
      .union([z.coerce.number().finite().min(-1_000_000).max(1_000_000), z.literal("")])
      .optional()
      .default(""),
    unit: z.string().trim().max(12).optional().default(""),
    comparison: z.string().trim().max(120).optional().default(""),
    note: z.string().trim().max(240).optional().default(""),
  })
  .refine(
    (item) => item.value !== "" || item.note || item.comparison,
    "Add a value or a short note for each finding.",
  );

const researchSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(160),
  slug: z.string().trim().max(100).optional().default(""),
  question: z.string().trim().max(400).optional().default(""),
  description: z.string().trim().max(1200).optional().default(""),
  dataset: z.string().trim().max(400).optional().default(""),
  methodology: z.string().trim().max(4000).optional().default(""),
  technologies: z.union([z.array(z.string()), z.string()]).optional().default(""),
  findings: z.array(findingSchema).max(12, "Add 12 findings or fewer.").optional().default([]),
  notebookUrl: optionalUrl.optional().default(""),
  repositoryUrl: optionalUrl.optional().default(""),
  publicationDate: researchDate.optional().default(""),
  status: z.string().trim().max(60).optional().default("Exploratory analysis"),
  published: z.boolean().optional().default(false),
});

export function parseResearch(input) {
  const result = parsed(researchSchema.safeParse(input || {}));
  if (!result.ok) return result;
  const slug =
    result.data.slug ||
    slugify(result.data.title) ||
    `research-${randomUUID().slice(0, 8)}`;
  if (!isSlug(slug)) {
    return {
      ok: false,
      fields: { slug: "Use a lowercase slug with letters, numbers, and hyphens." },
    };
  }
  const tech = technologies(result.data.technologies);
  if (tech.error) return { ok: false, fields: { technologies: tech.error } };
  return {
    ok: true,
    data: {
      title: result.data.title,
      slug,
      question: result.data.question || "",
      description: result.data.description || "",
      dataset: result.data.dataset || "",
      methodology: result.data.methodology || "",
      technologies: tech.items,
      findings: result.data.findings.map((item) => ({
        label: item.label,
        value: item.value === "" || item.value === null ? null : Number(item.value),
        unit: item.unit || "",
        comparison: item.comparison || "",
        note: item.note || "",
      })),
      notebookUrl: result.data.notebookUrl || "",
      repositoryUrl: result.data.repositoryUrl || "",
      publicationDate: result.data.publicationDate
        ? new Date(`${result.data.publicationDate}T00:00:00.000Z`)
        : null,
      status: result.data.status || "Exploratory analysis",
      published: Boolean(result.data.published),
    },
  };
}
