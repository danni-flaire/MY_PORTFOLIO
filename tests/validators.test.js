import test from "node:test";
import assert from "node:assert/strict";
import {
  parseExperience,
  parseProfile,
  parseProject,
  parseSeo,
  parseTool,
  parseMetric,
  parseMarqueeItem,
} from "../server/utils/validators.js";

test("admin content validators accept empty forms", () => {
  const experience = parseExperience({});
  const profile = parseProfile({});
  const project = parseProject({});
  const seo = parseSeo({});
  const tool = parseTool({});

  assert.equal(experience.ok, true);
  assert.equal(profile.ok, true);
  assert.equal(project.ok, true);
  assert.equal(seo.ok, true);
  assert.equal(tool.ok, true);
  assert.match(project.data.slug, /^untitled-[a-f0-9-]+$/);
});

test("parseExperience accepts valid experience data", () => {
  const valid = parseExperience({
    company: "OpenAI",
    role: "Research Engineer",
    period: "2024 — Present",
    location: "San Francisco, CA",
    current: true,
    websiteUrl: "https://openai.com",
    description: "Architecting large-scale reasoning models.",
    technologies: "Python, PyTorch, CUDA",
  });

  assert.equal(valid.ok, true);
  assert.equal(valid.data.company, "OpenAI");
  assert.equal(valid.data.role, "Research Engineer");
  assert.equal(valid.data.current, true);
  assert.deepEqual(valid.data.technologies, ["Python", "PyTorch", "CUDA"]);
});

test("parseProfile accepts currentCompany and currentCompanyRole", () => {
  const result = parseProfile({
    displayName: "Danni Flaire",
    professionalTitle: "Software Engineer",
    shortBio: "Building software systems.",
    about: "Detailed background about software and systems.",
    currentCompany: "Google DeepMind",
    currentCompanyRole: "AI Engineer",
    currentCompanyUrl: "https://deepmind.google",
    xUrl: "https://x.com/danni-flaire",
    mediumUrl: "https://medium.com/@danni-flaire",
    email: "test@example.com",
    available: true,
    availabilityLabel: "Available",
  });

  assert.equal(result.ok, true);
  assert.equal(result.data.currentCompany, "Google DeepMind");
  assert.equal(result.data.currentCompanyRole, "AI Engineer");
  assert.equal(result.data.currentCompanyUrl, "https://deepmind.google");
  assert.equal(result.data.xUrl, "https://x.com/danni-flaire");
  assert.equal(result.data.mediumUrl, "https://medium.com/@danni-flaire");
});

test("parseProfile rejects non-HTTP social profile URLs", () => {
  const result = parseProfile({ xUrl: "javascript:alert(1)" });

  assert.equal(result.ok, false);
  assert.ok(result.fields.xUrl);
});

test("parseMetric validates and sanitizes metric configurations", () => {
  const invalid = parseMetric({});
  assert.equal(invalid.ok, false);
  assert.ok(invalid.fields.label);

  const valid = parseMetric({
    label: "Inference Latency",
    category: "LLM Performance",
    value: 12,
    prefix: "",
    suffix: "+",
    description: "Evaluated inference performance",
    displayFormat: "number",
    decimalPlaces: 0,
    animationDuration: 1500,
    isActive: true,
  });

  assert.equal(valid.ok, true);
  assert.equal(valid.data.label, "Inference Latency");
  assert.equal(valid.data.category, "LLM Performance");
  assert.equal(valid.data.value, 12);
  assert.equal(valid.data.suffix, "+");
  assert.equal(valid.data.isActive, true);
  assert.equal(valid.data.animationDuration, 1500);
});

test("parseMarqueeItem validates wordmarks, sanitized SVGs, and logo URLs", () => {
  const invalid = parseMarqueeItem({});
  assert.equal(invalid.ok, false);
  assert.ok(invalid.fields.name);

  // Text logo
  const textItem = parseMarqueeItem({
    name: "PyTorch",
    category: "Machine Learning",
    logoType: "text",
    destinationUrl: "https://pytorch.org",
    isActive: true,
  });
  assert.equal(textItem.ok, true);
  assert.equal(textItem.data.name, "PyTorch");
  assert.equal(textItem.data.category, "Machine Learning");
  assert.equal(textItem.data.logoType, "text");
  assert.equal(textItem.data.destinationUrl, "https://pytorch.org");

  // SVG logo
  const svgItem = parseMarqueeItem({
    name: "FastAPI",
    category: "Backend Frameworks",
    logoType: "svg",
    svgContent: '<svg viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>',
    isActive: true,
  });
  assert.equal(svgItem.ok, true);
  assert.equal(svgItem.data.category, "Backend Frameworks");
  assert.match(svgItem.data.svgContent, /<svg.*<\/svg>/);

  // Unsafe SVG rejection
  const unsafeSvg = parseMarqueeItem({
    name: "Malicious",
    logoType: "svg",
    svgContent: '<svg><script>alert(1)</script></svg>',
  });
  assert.equal(unsafeSvg.ok, false);
  assert.ok(unsafeSvg.fields.svgContent);

  // Image URL logo
  const urlItem = parseMarqueeItem({
    name: "FastAPI",
    logoType: "url",
    logoUrl: "https://fastapi.tiangolo.com/img/logo-margin/logo-teal.png",
    isActive: true,
  });
  assert.equal(urlItem.ok, true);
  assert.equal(urlItem.data.logoUrl, "https://fastapi.tiangolo.com/img/logo-margin/logo-teal.png");
});
