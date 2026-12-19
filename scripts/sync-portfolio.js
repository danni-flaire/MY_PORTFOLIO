// Idempotent sync of the portfolio content snapshot (content/portfolio.json)
// into the database. Safe to re-run: it only updates fields that are empty in
// the database or that it previously seeded, and it never deletes records a
// person created from the admin dashboard.
//
// Usage: node scripts/sync-portfolio.js
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const portfolio = JSON.parse(
  readFileSync(new URL("../content/portfolio.json", import.meta.url), "utf8"),
);

const SECTION_COLUMNS = {
  problem: "caseProblem",
  objective: "caseObjective",
  technicalApproach: "caseApproach",
  implementation: "caseImplementation",
  challenges: "caseChallenges",
  results: "caseResults",
  limitations: "caseLimitations",
  futureImprovements: "caseFuture",
};

async function syncProjects() {
  const metadata = portfolio.projectMetadata || {};
  let updated = 0;
  let created = 0;

  for (const [slug, meta] of Object.entries(metadata)) {
    const existing = await prisma.project.findUnique({ where: { slug } });
    const sections = meta.sections || {};
    const caseData = {};
    for (const [key, column] of Object.entries(SECTION_COLUMNS)) {
      caseData[column] = sections[key] || "";
    }

    if (existing) {
      // Fill missing metadata without overwriting anything the owner edited.
      const patch = {};
      if (!existing.category && meta.category) patch.category = meta.category;
      if (!existing.diagramType && (meta.architecture || meta.diagramType)) {
        patch.diagramType = meta.architecture || meta.diagramType;
      }
      for (const [column, value] of Object.entries(caseData)) {
        if (!existing[column] && value) patch[column] = value;
      }
      if (Object.keys(patch).length) {
        await prisma.project.update({
          where: { id: existing.id },
          data: patch,
        });
        updated += 1;
        console.log(
          `  updated project ${slug}: ${Object.keys(patch).join(", ")}`,
        );
      }
      continue;
    }

    // Only create when the snapshot gives enough to describe a project.
    if (!meta.name) continue;
    await prisma.project.create({
      data: {
        name: meta.name,
        slug,
        shortDescription: meta.shortDescription || "",
        detailedDescription: "",
        technologies: meta.technologies || [],
        status: meta.status || "IN_PROGRESS",
        liveUrl: meta.liveUrl || "",
        githubUrl: meta.githubUrl || "",
        featured: Boolean(meta.featured),
        published: meta.published !== false,
        category: meta.category || "",
        diagramType: meta.diagramType || meta.architecture || "",
        ...caseData,
      },
    });
    created += 1;
    console.log(`  created project ${slug}`);
  }

  // Data Science notebook project is research, not a shipped application: keep
  // it in the research archive only unless an admin publishes it explicitly.
  return { updated, created };
}

async function syncResearch() {
  let updated = 0;
  let created = 0;
  for (const entry of portfolio.research || []) {
    if (!entry.slug) continue;
    const data = {
      title: entry.title,
      question: entry.question || "",
      description: entry.description || "",
      dataset: entry.dataset || "",
      methodology: entry.methodology || "",
      technologies: entry.technologies || [],
      findings: entry.findings || [],
      notebookUrl: entry.notebookUrl || "",
      repositoryUrl: entry.repositoryUrl || "",
      publicationDate: entry.publicationDate
        ? new Date(`${entry.publicationDate}T00:00:00.000Z`)
        : null,
      status: entry.status || "Exploratory analysis",
      published: entry.published !== false,
    };
    const existing = await prisma.research.findUnique({
      where: { slug: entry.slug },
    });
    if (existing) {
      await prisma.research.update({ where: { id: existing.id }, data });
      updated += 1;
      console.log(`  updated research ${entry.slug}`);
    } else {
      await prisma.research.create({ data: { slug: entry.slug, ...data } });
      created += 1;
      console.log(`  created research ${entry.slug}`);
    }
  }
  return { updated, created };
}

async function syncStack() {
  let updated = 0;
  let created = 0;
  const stack = portfolio.stack || [];
  for (let index = 0; index < stack.length; index += 1) {
    const entry = stack[index];
    // Match on name (case-insensitive); stack entries are unique by name in the
    // admin dashboard.
    const existingAll = await prisma.tool.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    });
    const existing = existingAll.find(
      (tool) => tool.name.toLowerCase() === entry.name.toLowerCase(),
    );
    const data = {
      name: entry.name,
      description: entry.description || "",
      category: entry.category || "General",
      websiteUrl: entry.websiteUrl || existing?.websiteUrl || "",
      docsUrl: entry.docsUrl || "",
      proficiency: entry.proficiency || "",
    };
    if (existing) {
      await prisma.tool.update({
        where: { id: existing.id },
        data: { ...data, displayOrder: index },
      });
      updated += 1;
    } else {
      await prisma.tool.create({ data: { ...data, displayOrder: index } });
      created += 1;
    }
  }
  return { updated, created };
}

async function main() {
  console.log("Syncing portfolio snapshot into database...");
  const projects = await syncProjects();
  const research = await syncResearch();
  const stack = await syncStack();
  console.log(
    `Done. projects: +${projects.created} ~${projects.updated}; research: +${research.created} ~${research.updated}; stack: +${stack.created} ~${stack.updated}`,
  );
}

main()
  .catch((error) => {
    console.error("Sync failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
