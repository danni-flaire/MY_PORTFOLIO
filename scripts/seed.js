import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Admin user
  const email = (
    process.env.ADMIN_EMAIL || "danniflaire2009@gmail.com"
  ).toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "DanniFlaire2026!SecureKey";
  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.admin.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash },
  });
  console.log(`Admin account ready: ${admin.email}`);

  // 2. Profile
  const profile = await prisma.profile.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      displayName: "Danni Flaire",
      professionalTitle: "Software Engineer · AI/ML Engineer",
      shortBio:
        "Software Engineer and AI/ML Engineer focused on high-throughput distributed systems, modern interface architecture, and applied machine learning models.",
      about:
        "I am Danni Flaire, a software engineer and AI/ML practitioner working at the intersection of robust backend infrastructure, intelligent systems, and ultra-refined user interfaces.\n\nMy engineering philosophy is rooted in restraint, performance, and deterministic behavior. I build systems where every abstraction is justified, every query is predictable, and every millisecond counts—from distributed training pipelines and low-latency inference endpoints to minimal, server-rendered web applications.\n\nI treat software development as an exact craft: zero visual noise, clean monochromatic design, resilient database models, and meticulous attention to accessibility, technical SEO, and developer ergonomics.",
      currentCompany: "Applied AI Lab",
      currentCompanyRole: "AI Systems & LLM Engineer",
      currentCompanyUrl: "https://github.com/danniflaire",
      githubUrl: "https://github.com/danniflaire",
      linkedinUrl: "https://linkedin.com/in/danniflaire",
      email: "danniflaire2009@gmail.com",
      available: true,
      availabilityLabel: "Available for engineering roles & select contracts",
    },
  });
  console.log(`Profile ready: ${profile.displayName}`);

  // 3. Experiences
  const expCount = await prisma.experience.count();
  if (expCount === 0) {
    await prisma.experience.createMany({
      data: [
        {
          company: "Applied AI Lab",
          role: "AI Systems & LLM Engineer",
          period: "2024 — Present",
          location: "Remote",
          description:
            "Architecting high-throughput inference pipelines, structured output validation with Pydantic, and autonomous agent orchestration. Implementing domain-adapted retrieval-augmented generation (RAG) and low-latency API layers with Python and FastAPI.",
          technologies: ["Python", "FastAPI", "PyTorch", "LangChain", "PostgreSQL", "Docker", "Redis"],
          current: true,
          websiteUrl: "https://github.com/danniflaire",
          displayOrder: 1,
        },
        {
          company: "Open Source Collective",
          role: "Software Engineering Fellow",
          period: "2023 — 2024",
          location: "Remote",
          description:
            "Contributed to distributed backend services, asynchronous worker queues, and strict PostgreSQL schema migrations. Engineered full-stack web applications with server-side rendering, strict accessibility compliance, and sub-100ms response targets.",
          technologies: ["Node.js", "Vue.js", "PostgreSQL", "Prisma", "Docker"],
          current: false,
          websiteUrl: "https://github.com/danniflaire",
          displayOrder: 2,
        },
      ],
    });
    console.log("Seeded baseline experiences.");
  }

  // 3. SEO Settings
  const seo = await prisma.seoSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      homeTitle: "Danni Flaire — Software Engineer & AI/ML Engineer",
      homeDescription:
        "Personal developer portfolio of Danni Flaire. Software Engineer and AI/ML Engineer building high-performance distributed systems, machine learning applications, and minimal digital products.",
      ogTitle: "Danni Flaire — Software Engineer & AI/ML Engineer",
      ogDescription:
        "Personal developer portfolio of Danni Flaire. Software Engineer and AI/ML Engineer building high-performance distributed systems, machine learning applications, and minimal digital products.",
      canonicalUrl: "https://danni-flaire.vercel.app",
      indexable: true,
      googleVerification: "a6ec85b552cbf948",
      bingVerification: "",
    },
  });
  console.log(`SEO settings ready: ${seo.canonicalUrl}`);
  console.log("Database seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
