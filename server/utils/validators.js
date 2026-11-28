import { z } from "zod";
import { isSlug, slugify } from "#shared/slug.js";
import { isEmail, isHttpUrl } from "#shared/url.js";

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === "" || isHttpUrl(value), "Enter a valid http(s) URL.");

const requiredUrl = z
  .string()
  .trim()
  .min(1, "A URL is required.")
  .max(500)
  .refine((value) => isHttpUrl(value), "Enter a valid http(s) URL.");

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
  name: z.string().trim().min(1, "Name is required.").max(120),
  slug: z.string().trim().max(80).optional().default(""),
  shortDescription: z.string().trim().min(1, "Short description is required.").max(280),
  detailedDescription: z.string().trim().min(1, "Detailed description is required.").max(20000),
  technologies: z.union([z.array(z.string()), z.string()]).optional().default(""),
  status: z.enum(["IN_PROGRESS", "COMPLETED", "ARCHIVED"], { errorMap: () => ({ message: "Choose a project status." }) }),
  liveUrl: optionalUrl.optional().default(""),
  githubUrl: optionalUrl.optional().default(""),
  seoTitle: z.string().trim().max(70).optional().default(""),
  seoDescription: z.string().trim().max(180).optional().default(""),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(false),
});

export function parseProject(input) {
  const result = parsed(projectSchema.safeParse(input || {}));
  if (!result.ok) return result;
  const slug = result.data.slug || slugify(result.data.name);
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
      featured: Boolean(result.data.featured),
      published: Boolean(result.data.published),
    },
  };
}

const toolSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(80),
  description: z.string().trim().min(1, "Description is required.").max(400),
  category: z.string().trim().min(1, "Category is required.").max(60),
  websiteUrl: requiredUrl,
  docsUrl: optionalUrl.optional().default(""),
});

export function parseTool(input) {
  const result = parsed(toolSchema.safeParse(input || {}));
  if (!result.ok) return result;
  return { ok: true, data: { ...result.data, docsUrl: result.data.docsUrl || "" } };
}

const profileSchema = z.object({
  displayName: z.string().trim().min(1, "Display name is required.").max(80),
  professionalTitle: z.string().trim().min(1, "Professional title is required.").max(160),
  shortBio: z.string().trim().min(1, "Short biography is required.").max(600),
  about: z.string().trim().min(1, "About section is required.").max(8000),
  currentCompany: z.string().trim().max(120).optional().default(""),
  currentCompanyRole: z.string().trim().max(120).optional().default(""),
  currentCompanyUrl: optionalUrl.optional().default(""),
  githubUrl: optionalUrl.optional().default(""),
  linkedinUrl: optionalUrl.optional().default(""),
  email: z
    .string()
    .trim()
    .max(200)
    .refine((value) => value === "" || isEmail(value), "Enter a valid email address."),
  available: z.boolean(),
  availabilityLabel: z.string().trim().min(1, "Availability label is required.").max(80),
  // Hero page fields
  heroName: z.string().trim().min(1, "Hero name is required.").max(120).optional().default("Danni Flaire"),
  heroTitle: z.string().trim().min(1, "Hero title is required.").max(160).optional().default("Software Engineer · AI Engineer"),
  heroSummary: z.string().trim().min(1, "Hero summary is required.").max(1000).optional().default(""),
  focusPills: z.union([z.array(z.string()), z.string()]).optional().default([]),
  heroButton1Label: z.string().trim().max(80).optional().default("Explore Projects"),
  heroButton1Url: optionalUrl.optional().default("/projects"),
  heroButton2Label: z.string().trim().max(80).optional().default("Get in Touch"),
  heroButton2Url: optionalUrl.optional().default("/contact"),
  heroButton3Label: z.string().trim().max(80).optional().default("GitHub"),
  heroButton3Url: optionalUrl.optional().default("https://github.com/danni-flaire"),
  heroImage1: optionalUrl.optional().default(""),
  heroImage2: optionalUrl.optional().default(""),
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
      email: result.data.email.toLowerCase(),
      focusPills: technologies(result.data.focusPills).items,
      heroImage1: result.data.heroImage1 || "",
      heroImage2: result.data.heroImage2 || "",
      contactTitle: result.data.contactTitle || "Let's build something extraordinary.",
      contactSubtitle: result.data.contactSubtitle || "",
    },
  };
}

const experienceSchema = z.object({
  company: z.string().trim().min(1, "Company is required.").max(120),
  role: z.string().trim().min(1, "Role is required.").max(120),
  period: z.string().trim().min(1, "Period is required.").max(80),
  location: z.string().trim().max(120).optional().default(""),
  description: z.string().trim().min(1, "Description is required.").max(4000),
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

const seoSchema = z.object({
  homeTitle: z.string().trim().min(1, "Homepage title is required.").max(70),
  homeDescription: z.string().trim().min(1, "Homepage description is required.").max(180),
  ogTitle: z.string().trim().min(1, "Open Graph title is required.").max(70),
  ogDescription: z.string().trim().min(1, "Open Graph description is required.").max(200),
  canonicalUrl: requiredUrl,
  indexable: z.boolean(),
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
