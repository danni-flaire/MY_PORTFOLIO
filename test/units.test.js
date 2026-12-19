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
  parseWritingPost,
} from "../server/utils/validators.js";
import { sitemapEntries } from "../server/utils/seo.js";
import {
  effectiveWritingStatus,
  isWritingVisible,
  readingMinutes,
} from "../shared/writing.js";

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

test("sitemapEntries includes core routes, published projects, and writing", () => {
  const profile = { updatedAt: new Date("2026-11-21T12:00:00.000Z") };
  const seo = { updatedAt: new Date("2026-11-21T12:00:00.000Z") };
  const projects = [
    { slug: "meeting-action-summarizer", updatedAt: new Date("2026-11-21T12:00:00.000Z") }
  ];
  const writing = [
    { slug: "building-reliable-systems", updatedAt: new Date("2026-11-21T12:00:00.000Z") },
  ];
  const origin = "https://danni-flaire.vercel.app";

  const entries = sitemapEntries({ profile, seo, projects, writing, origin });
  const urls = entries.map((e) => e.loc);

  assert.ok(urls.includes("https://danni-flaire.vercel.app/"));
  assert.ok(urls.includes("https://danni-flaire.vercel.app/projects"));
  assert.ok(urls.includes("https://danni-flaire.vercel.app/writing"));
  assert.ok(urls.includes("https://danni-flaire.vercel.app/writing/building-reliable-systems"));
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

  test("parseProject accepts only Vercel Blob media with accessible descriptions", () => {
    const parsedMedia = parseProject({
      name: "Media project",
      media: [
        {
          kind: "image",
          url: "https://abc123.public.blob.vercel-storage.com/projects/project123/cover.webp",
          pathname: "projects/project123/cover.webp",
          contentType: "image/webp",
          alt: "A screen showing the project dashboard",
        },
      ],
    });
    assert.equal(parsedMedia.ok, true);
    assert.equal(parsedMedia.data.media[0].kind, "image");

    const remoteMedia = parseProject({
      name: "Media project",
      media: [
        {
          kind: "image",
          url: "https://example.com/cover.webp",
          pathname: "projects/project123/cover.webp",
          contentType: "image/webp",
          alt: "Project preview",
        },
      ],
    });
    assert.equal(remoteMedia.ok, false);

    const mismatchedMedia = parseProject({
      name: "Media project",
      media: [
        {
          kind: "image",
          url: "https://abc123.public.blob.vercel-storage.com/projects/project123/demo.mp4",
          pathname: "projects/project123/demo.mp4",
          contentType: "video/mp4",
          alt: "Project demo",
        },
      ],
    });
    assert.equal(mismatchedMedia.ok, false);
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

test("parseProfile accepts Vercel Blob hero images and videos with descriptions", () => {
  const valid = parseProfile({
    heroMedia: [
      {
        kind: "video",
        url: "https://abc123.public.blob.vercel-storage.com/hero/intro.mp4",
        pathname: "hero/intro.mp4",
        contentType: "video/mp4",
        alt: "An animated product interface walkthrough",
        caption: "Product motion study",
      },
    ],
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data.heroMedia[0].kind, "video");

  const wrongPath = parseProfile({
    heroMedia: [{
      kind: "image",
      url: "https://abc123.public.blob.vercel-storage.com/projects/abc/cover.webp",
      pathname: "projects/abc/cover.webp",
      contentType: "image/webp",
      alt: "Project cover",
    }],
  });
  assert.equal(wrongPath.ok, false);

  const mismatchedType = parseProfile({
    heroMedia: [{
      kind: "image",
      url: "https://abc123.public.blob.vercel-storage.com/hero/demo.mp4",
      pathname: "hero/demo.mp4",
      contentType: "video/mp4",
      alt: "A video",
    }],
  });
  assert.equal(mismatchedType.ok, false);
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

test("parseWritingPost validates content, format, and scheduled publication", () => {
  const draft = parseWritingPost({
    title: "Building reliable systems",
    body: "A first paragraph.\n\nA second paragraph.",
    type: "ESSAY",
  });
  assert.equal(draft.ok, true);
  assert.equal(draft.data.slug, "building-reliable-systems");
  assert.equal(draft.data.status, "DRAFT");
  assert.equal(draft.data.type, "ESSAY");

  const missingSchedule = parseWritingPost({
    title: "Scheduled note",
    body: "Content.",
    status: "SCHEDULED",
  });
  assert.equal(missingSchedule.ok, false);
  assert.ok(missingSchedule.fields.scheduledAt);

  const malformedSchedule = parseWritingPost({
    title: "Malformed schedule",
    body: "Content.",
    status: "SCHEDULED",
    scheduledAt: "2030",
  });
  assert.equal(malformedSchedule.ok, false);
  assert.ok(malformedSchedule.fields.scheduledAt);

  const scheduledAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const scheduled = parseWritingPost({
    title: "Scheduled note",
    body: "Content.",
    status: "SCHEDULED",
    scheduledAt,
  });
  assert.equal(scheduled.ok, true);
  assert.equal(scheduled.data.scheduledAt.toISOString(), scheduledAt);

  const invalid = parseWritingPost({
    title: "Unsafe slug",
    slug: "not a slug",
    body: "Content.",
  });
  assert.equal(invalid.ok, false);
  assert.ok(invalid.fields.slug);
});

test("scheduled writing becomes public only when its scheduled time arrives", () => {
  const post = {
    status: "SCHEDULED",
    scheduledAt: new Date("2026-06-01T12:00:00.000Z"),
  };
  assert.equal(isWritingVisible(post, new Date("2026-06-01T11:59:59.000Z")), false);
  assert.equal(isWritingVisible(post, new Date("2026-06-01T12:00:00.000Z")), true);
  assert.equal(effectiveWritingStatus(post, new Date("2026-06-01T12:00:00.000Z")), "PUBLISHED");
  assert.equal(readingMinutes("one two three"), 1);
  assert.equal(readingMinutes(Array(441).fill("word").join(" ")), 3);
});
