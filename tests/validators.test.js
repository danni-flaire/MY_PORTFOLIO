import test from "node:test";
import assert from "node:assert/strict";
import { parseExperience, parseProfile, parseProject } from "../server/utils/validators.js";

test("parseExperience validates required fields correctly", () => {
  const invalid = parseExperience({});
  assert.equal(invalid.ok, false);
  assert.ok(invalid.fields.company);
  assert.ok(invalid.fields.role);
  assert.ok(invalid.fields.period);
  assert.ok(invalid.fields.description);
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
    email: "test@example.com",
    available: true,
    availabilityLabel: "Available",
  });

  assert.equal(result.ok, true);
  assert.equal(result.data.currentCompany, "Google DeepMind");
  assert.equal(result.data.currentCompanyRole, "AI Engineer");
  assert.equal(result.data.currentCompanyUrl, "https://deepmind.google");
});
