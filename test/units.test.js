import test from "node:test";
import assert from "node:assert/strict";
import { slugify, isSlug } from "../shared/slug.js";
import { isHttpUrl, isEmail } from "../shared/url.js";
import { statusLabel } from "../shared/status.js";
import { formatDate, isoDate, lastmod } from "../shared/format.js";
import { sitemapXml, escapeXml } from "../shared/xml.js";
import {
  parseProject,
  parseTool,
  parseProfile,
  parseSeo,
} from "../server/utils/validators.js";
import { sitemapEntries } from "../server/utils/seo.js";

test("slugify generates clean URL-safe slugs", () => {
  assert.equal(
    slugify("Aetheria Inference Engine!"),
    "aetheria-inference-engine",
  );
  assert.equal(
    slugify("   Vortex: Real-Time Vector Indexing  "),
    "vortex-real-time-vector-indexing",
  );
  assert.equal(isSlug("aetheria-inference-engine"), true);
  assert.equal(isSlug("invalid slug with spaces"), false);
  assert.equal(isSlug("invalid/slash"), false);
});

test("url & email validation", () => {
  assert.equal(isHttpUrl("https://example.com"), true);
  assert.equal(isHttpUrl("http://localhost:3000"), true);
  assert.equal(isHttpUrl("ftp://invalid.com"), false);
  assert.equal(isHttpUrl("javascript:alert(1)"), false);
  assert.equal(isEmail("danniflaire2009@gmail.com"), true);
  assert.equal(isEmail("not-an-email"), false);
});

test("status labels conform to standard enum", () => {
  assert.equal(statusLabel("IN_PROGRESS"), "In Progress");
  assert.equal(statusLabel("COMPLETED"), "Completed");
  assert.equal(statusLabel("ARCHIVED"), "Archived");
  assert.equal(statusLabel("UNKNOWN"), "In Progress");
});

test("dates formatting produces valid standards", () => {
  const d = new Date("2026-11-21T12:00:00.000Z");
  assert.equal(formatDate(d), "21 Nov 2026");
  assert.equal(isoDate(d), "2026-11-21T12:00:00.000Z");
  assert.equal(lastmod(d), "2026-11-21");
});

test("sitemapXml builds valid XML envelope", () => {
  const entries = [
    { loc: "https://danni-flaire.vercel.app/", lastmod: "2026-11-21" },
    {
      loc: "https://danni-flaire.vercel.app/projects/aetheria-inference-engine",
      lastmod: "2026-11-21",
    },
  ];
  const xml = sitemapXml(entries);
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<loc>https:\/\/danni-flaire\.vercel\.app\/<\/loc>/);
  assert.match(
    xml,
    /<loc>https:\/\/danni-flaire\.vercel\.app\/projects\/aetheria-inference-engine<\/loc>/,
  );
});

test("sitemapEntries includes all core routes and published projects", () => {
  const profile = { updatedAt: new Date("2026-11-21T12:00:00.000Z") };
  const seo = { updatedAt: new Date("2026-11-21T12:00:00.000Z") };
  const projects = [
    { slug: "meeting-action-summarizer", updatedAt: new Date("2026-11-21T12:00:00.000Z") }
  ];
  const origin = "https://danni-flaire.vercel.app";

  const entries = sitemapEntries({ profile, seo, projects, origin });
  const urls = entries.map((e) => e.loc);

  assert.ok(urls.includes("https://danni-flaire.vercel.app/"));
  assert.ok(urls.includes("https://danni-flaire.vercel.app/projects"));
  assert.ok(urls.includes("https://danni-flaire.vercel.app/tools"));
  assert.ok(urls.includes("https://danni-flaire.vercel.app/about"));
  assert.ok(urls.includes("https://danni-flaire.vercel.app/contact"));
  assert.ok(urls.includes("https://danni-flaire.vercel.app/projects/meeting-action-summarizer"));
});

test("escapeXml sanitizes dangerous characters", () => {
  assert.equal(
    escapeXml("a & b < c > 'quote'"),
    "a &amp; b &lt; c &gt; &apos;quote&apos;",
  );
});

test("parseProject accepts optional fields and applies defaults", () => {
  const valid = parseProject({
    name: "New System",
    shortDescription: "A short summary",
    detailedDescription: "A thorough case study.",
    status: "COMPLETED",
    technologies: ["Python", "Docker"],
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data.slug, "new-system");
  assert.equal(valid.data.status, "COMPLETED");
  assert.deepEqual(valid.data.technologies, ["Python", "Docker"]);

  const optional = parseProject({
    name: "",
    shortDescription: "",
    detailedDescription: "",
  });
  assert.equal(optional.ok, true);
  assert.equal(optional.data.name, "");
  assert.equal(optional.data.status, "IN_PROGRESS");

  const invalidStatus = parseProject({ status: "INVALID" });
  assert.equal(invalidStatus.ok, false);
  assert.ok(invalidStatus.fields.status);
});

test("parseTool accepts optional values and rejects malformed URLs", () => {
  const valid = parseTool({
    name: "PyTorch",
    category: "AI",
    description: "Deep learning",
    websiteUrl: "https://pytorch.org",
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data.name, "PyTorch");

  const invalid = parseTool({
    name: "PyTorch",
    category: "AI",
    description: "Deep learning",
    websiteUrl: "not-a-valid-url",
  });
  assert.equal(invalid.ok, false);
  assert.ok(invalid.fields.websiteUrl);
});

test("parseProfile accepts optional identity values and validates supplied email", () => {
  const valid = parseProfile({
    displayName: "Danni Flaire",
    professionalTitle: "Software Engineer",
    shortBio: "Engineer bio",
    about: "Full about body text",
    email: "danniflaire2009@gmail.com",
    available: true,
    availabilityLabel: "Available",
  });
  assert.equal(valid.ok, true);

  const optional = parseProfile({
    displayName: "",
    professionalTitle: "",
    shortBio: "",
    about: "",
    availabilityLabel: "",
  });
  assert.equal(optional.ok, true);

  const invalidEmail = parseProfile({ email: "invalid-email" });
  assert.equal(invalidEmail.ok, false);
  assert.ok(invalidEmail.fields.email);
});

test("parseSeo validates URLs and canonical structure", () => {
  const valid = parseSeo({
    homeTitle: "Danni Flaire",
    homeDescription: "Portfolio",
    ogTitle: "Danni Flaire",
    ogDescription: "Portfolio",
    canonicalUrl: "https://danni-flaire.vercel.app/",
    indexable: true,
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data.canonicalUrl, "https://danni-flaire.vercel.app");
});
